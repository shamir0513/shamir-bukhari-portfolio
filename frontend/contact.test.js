import {test} from "node:test";
import assert from "node:assert/strict";
import {JSDOM} from "jsdom";
import {readFileSync,readdirSync} from "node:fs";
import {createApp} from "../backend/server.js";
import {setTimeout as wait} from "node:timers/promises";

test("built React form through Express and SQLite, failure then retry", async t=>{
  const {window}=new JSDOM(readFileSync("dist/index.html","utf8"),{url:"http://localhost:4173"});
  assert.ok(window.document.querySelector("#root form"));
  assert.equal(window.document.querySelector("link[rel=canonical]").href,"https://shamirbukhari.vercel.app/");
  assert.equal(JSON.parse(window.document.querySelector('script[type="application/ld+json"]').textContent).mainEntity.name,"Shamir Bukhari");
  const nativeFetch=global.fetch;
  const app=createApp({DB_PATH:":memory:",EMAIL_USER:"me@example.org",EMAIL_PASS:"test",
    CONTACT_TO:"me@example.org"},async()=>{ if(fail)throw Error("offline") });
  let fail=true;
  const server=app.listen(0);
  t.after(()=>{server.close();app.locals.db.close();window.close()});
  Object.assign(globalThis,{window,document:window.document,FormData:window.FormData,
    MutationObserver:window.MutationObserver,fetch:(url,opts)=>{
      assert.ok(url.endsWith("/api/contact"));
      return nativeFetch("http://localhost:"+server.address().port+"/api/contact",opts);
    }});
  await import("./dist/assets/"+readdirSync("./dist/assets").find(f=>f.endsWith(".js")));
  async function until(fn){for(let i=0;i<100;i++){if(fn())return;await wait(20)}assert.fail(document.querySelector("form")?.textContent)}
  await until(()=>document.querySelector("form"));
  const form=document.querySelector("form");
  const field=k=>form.elements.namedItem(k);
  field("name").value="Test";
  field("email").value="test@example.org";
  field("message").value="Remember me";
  form.requestSubmit();
  await until(()=>form.textContent.includes("Try again"));
  assert.equal(field("message").value,"Remember me");
  fail=false;
  form.requestSubmit();
  await until(()=>form.textContent.includes("accepted for delivery"));
  assert.equal(field("message").value,"");
  assert.equal(app.locals.db.prepare("SELECT status FROM contacts").get().status,"accepted");
});