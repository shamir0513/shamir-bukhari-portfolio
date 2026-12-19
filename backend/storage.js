import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import pg from "pg";

export function storage(env, client) {
  const postgres = client || (env.DATABASE_URL && new pg.Pool({
    connectionString:env.DATABASE_URL, max:4, connectionTimeoutMillis:8000
  }));
  if (postgres instanceof pg.Pool) postgres.on("error",()=>console.error("Database connection lost"));
  const db = postgres || new DatabaseSync(env.DB_PATH || fileURLToPath(new URL("contacts.sqlite",import.meta.url)));
  async function query(sql,...args) {
    if (postgres) {
      let index=0;
      return (await db.query(sql.replace(/\?/g,()=>"$"+(++index)),args)).rows;
    }
    return db.prepare(sql).all(...args);
  }
  let init;
  async function ready() {
    init ??= query(`CREATE TABLE IF NOT EXISTS contacts (
      id TEXT PRIMARY KEY,name TEXT,email TEXT,message TEXT,
      created BIGINT,status TEXT,receipt TEXT)`).catch(err=>{init=null;throw err});
    await init;
  }
  return {
    db,
    async check() {
      await ready();
      await query("SELECT 1 FROM contacts LIMIT 1");
    },
    async claim(id,name,email,message) {
      await ready();
      const now=Date.now();
      await query("DELETE FROM contacts WHERE created < ?",now-30*86400000);
      const rows=await query(`INSERT INTO contacts (id,name,email,message,created,status,receipt)
        VALUES(?,?,?,?,?,'sending','off')
        ON CONFLICT(id) DO UPDATE SET created=excluded.created,status='sending',receipt='off'
        WHERE contacts.status IN ('failed','unknown')
          OR (contacts.status='sending' AND contacts.created < ?)
          OR contacts.created < ?
        RETURNING id`,id,name,email,message,now,now-120000,now-86400000);
      if (rows.length) return "claimed";
      const [old]=await query("SELECT status FROM contacts WHERE id=?",id);
      return old?.status==="accepted" ? "accepted" : "busy";
    },
    update:(status,receipt,id)=>query("UPDATE contacts SET status=?,receipt=? WHERE id=?",status,receipt,id)
  };
}
