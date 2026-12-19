import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
import { rateLimit } from "express-rate-limit";
import { storage } from "./storage.js";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { createHash } from "node:crypto";

dotenv.config({ path: fileURLToPath(new URL(".env", import.meta.url)) });
const validEmail = s => typeof s === "string" && s.length <= 254 &&
  /^[a-z0-9_+.'%-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(s) && !s.includes("..");

export function mailer(env, request = fetch) {
  if (env.RESEND_API_KEY) return async (mail, key) => {
    const { replyTo, ...body } = mail;
    const response = await request("https://api.resend.com/emails", {
      method: "POST", signal: AbortSignal.timeout(10000),
      headers: { Authorization: "Bearer " + env.RESEND_API_KEY,
        "Content-Type": "application/json", "Idempotency-Key": key },
      body: JSON.stringify({ ...body, reply_to: replyTo, from: env.EMAIL_FROM })
    });
    if (!response.ok || !(await response.json()).id) throw Error("Resend " + response.status);
  };
  const smtp = nodemailer.createTransport({
    service: "gmail", auth: { user: env.EMAIL_USER, pass: env.EMAIL_PASS },
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 12000
  });
  return async mail => {
    const info = await smtp.sendMail({ ...mail, from: env.EMAIL_USER });
    if (!info.accepted.length) throw Error("Rejected");
  };
}

export function createApp(env = process.env, send = mailer(env), request = fetch, client) {
  const app = express();
  const production = env.NODE_ENV === "production" || !!env.RENDER;
  const origins = (env.ALLOWED_ORIGINS || (production ? "" :
    "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173"))
    .split(",").map(s => s.trim()).filter(Boolean);
  const configured = Boolean(validEmail(env.CONTACT_TO) && origins.length &&
    (!production || ((env.DATABASE_URL || env.DB_PATH) && env.TURNSTILE_SECRET && env.RESEND_API_KEY)) &&
    (env.RESEND_API_KEY ? validEmail(env.EMAIL_FROM) : validEmail(env.EMAIL_USER) && env.EMAIL_PASS));
  const store = storage(env,client);
  app.locals.db = store.db;
  let healthy = configured;
  app.disable("x-powered-by");
  if (env.RENDER) app.set("trust proxy", 1);
  app.use((req,res,next) => {
    const origin = req.get("origin");
    if (origin && !origins.includes(origin)) return res.sendStatus(403);
    next();
  }, cors({ origin: origins, methods: ["GET","POST"] }));
  app.get("/api/health", (_,res) => res.json({ ok:true }));
  app.get("/api/ready", async (_,res) => {
    await store.check();
    res.status(healthy ? 200 : 503).json({ configured, ok: healthy });
  });
  app.post("/api/contact", rateLimit({ windowMs: 600000, limit: 5, standardHeaders:true, legacyHeaders:false }),
    express.json({ limit:"24kb" }), async (req,res) => {
    const body = req.body || {};
    const [name,email,message] = ["name","email","message"].map(k =>
      typeof body[k] === "string" ? body[k].trim() : "");
    if (body.website || !name || name.length > 80 || /[\x00-\x1f]/.test(name) ||
        !validEmail(email) || !message || message.length > 4000) return res.sendStatus(400);
    if (!configured) return res.sendStatus(503);
    if (env.TURNSTILE_SECRET) {
      if (!body.token || typeof body.token !== "string") return res.sendStatus(403);
      const check = await request("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method:"POST", signal:AbortSignal.timeout(6000),
        body:new URLSearchParams({ secret:env.TURNSTILE_SECRET, response:body.token })
      });
      if (!check.ok || !(await check.json()).success) return res.sendStatus(403);
    }
    const id = createHash("sha256").update(JSON.stringify([name,email,message])).digest("hex");
    const result = await store.claim(id,name,email,message);
    if (result === "busy") return res.sendStatus(409);
    if (result === "accepted") return res.json({success:true});
    try {
      await send({ to:env.CONTACT_TO, replyTo:email, subject:"Portfolio contact from " + name,
        text:`Name: ${name}\nEmail: ${email}\n\n${message}` }, id);
    } catch (err) {
      healthy = false;
      await store.update("failed","off",id);
      console.error("Owner notification failed",err.code || err.message?.match(/^Resend \d+/)?.[0] || "provider error");
      return res.sendStatus(502);
    }
    healthy = true;
    const receipt = env.SEND_ACK === "true" && !!env.TURNSTILE_SECRET;
    await store.update("accepted",receipt ? "pending" : "off",id);
    res.json({success:true});
    if (receipt) {
      try {
        await send({to:email, replyTo:env.CONTACT_TO, subject:"Thanks for contacting Shamir",
          text:"I received your portfolio enquiry. Thanks for getting in touch!\n\nShamir Bukhari"}, "ack-"+id);
        await store.update("accepted","accepted",id);
      } catch {
        await store.update("accepted","failed",id);
        console.error("Receipt failed");
      }
    }
  });
  app.use((err,req,res,next) => {
    if (err.status === 400 || err.status === 413) return res.sendStatus(err.status);
    console.error("Contact service error",err.name);
    if (res.headersSent) return;
    res.sendStatus(503);
  });
  return app;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = process.env.PORT || 5000;
  createApp().listen(port, () => console.log("Portfolio API running on port",port));
}

