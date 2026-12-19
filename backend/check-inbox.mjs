import "./server.js";
import tls from "node:tls";
const user=process.env.EMAIL_USER;
if(user?.toLowerCase()!=="shamirsaiyad0875@gmail.com") throw Error("Portfolio mailbox only");
const socket=tls.connect(993,"imap.gmail.com");
socket.setTimeout(15000,()=>socket.destroy(Error("timeout")));
socket.on("error",err=>{console.error(err.code || "IMAP unavailable");process.exitCode=1});
let buffer="", count=0;
socket.on("data",chunk=>{
  buffer+=chunk;
  while(buffer.includes("\r\n")){
    const i=buffer.indexOf("\r\n"), line=buffer.slice(0,i);
    buffer=buffer.slice(i+2);
    if(line.startsWith("* OK Gimap ready") || line.startsWith("* OK Gimap ready for requests")) {
      socket.write("a LOGIN "+JSON.stringify(user)+" "+JSON.stringify(process.env.EMAIL_PASS.replace(/ /g,""))+"\r\n");
    } else if(line.startsWith("a OK")) socket.write("b EXAMINE INBOX\r\n");
    else if(line.startsWith("b OK")) socket.write('c UID SEARCH FROM "'+user+'" SUBJECT "Portfolio contact from Portfolio delivery check" SINCE '+new Date().toUTCString().slice(5,16).replaceAll(" ","-")+'\r\n');
    else if(line.startsWith("* SEARCH")) count=line.trim().split(" ").length-2;
    else if(line.startsWith("c OK")){
      console.log("Matching self-test messages in INBOX today:",count);
      socket.end("d LOGOUT\r\n");
    } else if(/^[abc] (NO|BAD)/.test(line)) socket.destroy(Error("IMAP unavailable"));
  }
});