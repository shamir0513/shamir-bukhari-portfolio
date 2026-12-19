import test from "node:test";
import assert from "node:assert/strict";
import {createApp,mailer} from "./server.js";
const env={NODE_ENV:"production",DB_PATH:":memory:",ALLOWED_ORIGINS:"https://site.test",
  CONTACT_TO:"owner@example.org",EMAIL_FROM:"mail@example.org",RESEND_API_KEY:"fake",
  TURNSTILE_SECRET:"fake",SEND_ACK:"true"};
const data={name:"Visitor",email:"visitor@example.org",message:"Hello",token:"token"};
function setup(t,send,settings=env){
  const app=createApp(settings,send,async(url,opts)=>Response.json({success:opts.body.get("response")==="token"}));
  const server=app.listen(0);
  t.after(()=>{server.close();app.locals.db.close()});
  const base="http://localhost:"+server.address().port+"/api/";
  return {db:app.locals.db,ready:()=>fetch(base+"ready"),post:(patch={},origin=env.ALLOWED_ORIGINS)=>
    fetch(base+"contact",{method:"POST",headers:{"Content-Type":"application/json",origin},
      body:JSON.stringify({...data,...patch})})};
}
test("save before send, recover from failure, deduplicate and acknowledge",async t=>{
  const sent=[];
  const {db,ready,post}=setup(t,async mail=>{
    sent.push(mail);
    if(sent.length===1)throw Error("offline");
  });
  assert.equal((await post()).status,502);
  assert.equal((await ready()).status,503);
  assert.equal(db.prepare("SELECT message FROM contacts WHERE status='failed'").get().message,data.message);
  assert.equal((await post()).status,200);
  assert.equal((await post()).status,200);
  assert.equal((await ready()).status,200);
  assert.deepEqual(sent.map(m=>m.to),[env.CONTACT_TO,env.CONTACT_TO,data.email]);
  assert.equal(sent[1].replyTo,data.email);
  assert.equal(db.prepare("SELECT receipt FROM contacts").get().receipt,"accepted");
});
test("reject foreign origins, spam, invalid input, captcha and excessive requests",async t=>{
  const {post}=setup(t,async()=>{throw Error()});
  assert.equal((await post({},"https://other.test")).status,403);
  for(const patch of [{website:"bot"},{name:" "},{email:"bad"},{message:"x".repeat(4001)}])
    assert.equal((await post(patch)).status,400);
  assert.equal((await post({token:"bad"})).status,403);
  assert.equal((await post()).status,429);
});
test("missing provider configuration fails closed",async t=>{
  const {ready,post}=setup(t,undefined,{...env,RESEND_API_KEY:""});
  assert.equal((await ready()).status,503);
  assert.equal((await post()).status,503);
});
test("HTTPS provider contract and rejection",async()=>{
  const mail={to:env.CONTACT_TO,replyTo:data.email,text:data.message,subject:"Test"};
  await mailer(env,async(url,opts)=>{
    assert.equal(url,"https://api.resend.com/emails");
    assert.equal(JSON.parse(opts.body).reply_to,data.email);
    assert.equal(opts.headers["Idempotency-Key"],"test");
    return Response.json({id:"123"});
  })(mail,"test");
  await assert.rejects(mailer(env,async()=>new Response("",{status:401}))(mail,"test"));
});
test("PostgreSQL stores and deduplicates simultaneous submissions, including receipt failure",async t=>{
  const {PGlite}=await import("@electric-sql/pglite");
  const pg=new PGlite();
  let count=0;
  const app=createApp({...env,DB_PATH:"",DATABASE_URL:"test"},async mail=>{
    if(mail.to===data.email)throw Error("receipt failure");
    count++;
  },async()=>Response.json({success:true}),pg);
  const server=app.listen(0);
  t.after(async()=>{server.close();await pg.close()});
  const base="http://localhost:"+server.address().port+"/api/";
  assert.equal((await fetch(base+"ready")).status,200);
  const submit=()=>fetch(base+"contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
  const results=await Promise.all([submit(),submit()]);
  assert.ok(results.some(r=>r.status===200));
  assert.ok(results.every(r=>[200,409].includes(r.status)));
  assert.equal(count,1);
  assert.deepEqual((await pg.query("SELECT status,receipt FROM contacts")).rows,[{status:"accepted",receipt:"failed"}]);
});
