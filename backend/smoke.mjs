import {createApp} from "./server.js";
const email = "shamirsaiyad0875@gmail.com";
if ([process.env.EMAIL_USER,process.env.CONTACT_TO].some(s=>s?.toLowerCase()!==email) ||
  process.env.RESEND_API_KEY || process.env.SEND_ACK === "true") throw Error("Local Gmail self-test only");
const app=createApp({...process.env,DB_PATH:":memory:"});
const server=app.listen(0,"127.0.0.1",async()=>{
  try {
    const result=await fetch("http://127.0.0.1:"+server.address().port+"/api/contact",{
      method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({name:"Portfolio delivery check", email,
        message:"Automated self-test of the local portfolio contact form. No reply needed. "+new Date().toISOString()})
    });
    console.log(result.status,app.locals.db.prepare("SELECT status FROM contacts").get());
    if(!result.ok) process.exitCode=1;
  } finally {server.close(); app.locals.db.close()}
});