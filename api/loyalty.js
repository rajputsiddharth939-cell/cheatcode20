import { sendMail, welcomeMail } from "./_mail.js";
import { sendOg } from "./_og.js";
import { normalizePhone, findMemberByPhone, findMemberByCode, createMember, saveMember, syncStampsFromOrders, cardFor, historyFor } from "./_club.js";
// Cheaters Club, website only. Join -> instant personal card with name.
// Revisit with mobile + member code. Paid orders tick the card automatically.
function respond(res,status,data){res.statusCode=status;res.setHeader?.("Content-Type","application/json");res.setHeader?.("Cache-Control","no-store");res.end(JSON.stringify(data));}
async function getBody(req){if(req.body&&typeof req.body==="object"&&!Buffer.isBuffer(req.body))return req.body;if(typeof req.json==="function")return await req.json().catch(()=>({}));return new Promise(r=>{let raw="";req.on("data",c=>raw+=c);req.on("end",()=>{try{r(JSON.parse(raw||"{}"))}catch{r({})}});req.on("error",()=>r({}));});}
export { normalizePhone };
const attempts=new Map();
function rateLimited(req,phone){const ip=String(req.headers?.["x-forwarded-for"]||"").split(",")[0].trim()||"unknown";const key=ip+":"+phone;const now=Date.now();const r=attempts.get(key)||{n:0,reset:now+15*60*1000};if(now>r.reset){r.n=0;r.reset=now+15*60*1000}r.n++;attempts.set(key,r);return r.n>12;}
export default async function handler(req,res){
 if(req.method==="GET"&&req.query?.og)return sendOg(req,res);
 if(req.method!=="POST")return respond(res,405,{error:"Method not allowed"});
 try{
  const body=await getBody(req);if(body.website)return respond(res,400,{error:"Could not join. Try again."});const phone=normalizePhone(body.phone);if(phone&&rateLimited(req,phone))return respond(res,429,{error:"Too many attempts. Please wait 15 minutes."});
  if(!phone&&body.action!=="resendCode")return respond(res,400,{error:"Enter a valid 10 digit mobile number."});
  if(body.action==="resendCode"){
   const code=String(body.memberCode||"").trim().toUpperCase();const email=String(body.email||"").trim().slice(0,120);
   if(!/^CC-OG-[A-Z0-9]{6}$/.test(code)||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return respond(res,400,{error:"Enter your member code and a valid email."});
   let member=await findMemberByCode(code);
   if(!member)return respond(res,404,{error:"No Cheaters Club card found for this member code."});
   if(member.email&&member.email.toLowerCase()!==email.toLowerCase())return respond(res,403,{error:"This email does not match the card."});
   if(!member.email){member.email=email;member=await saveMember(member);}
   const w=welcomeMail(member);const mail=await sendMail({to:email,subject:w.subject,text:w.text,html:w.html,tag:w.tag}).catch(e=>({sent:false,error:String(e?.message||e)}));
   return respond(res,200,{emailSent:!!mail.sent,emailQueued:!!mail.queued});
  }
  if(body.action==="join"){
   const name=String(body.name||"").trim().slice(0,60);const email=String(body.email||"").trim().slice(0,120);
   if(name.length<2)return respond(res,400,{error:"Enter your name."});
   if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return respond(res,400,{error:"Enter a valid email. Your member code lands there."});
   const existing=await findMemberByPhone(phone);
   if(existing){
     // One card per mobile. Whoever joins again gets the member code mail
     // again, always to the email on file, never to a new address typed
     // here, so nobody can pull someone else's code to their inbox.
     let member=existing;
     if(!member.email){member.email=email.toLowerCase();member=await saveMember(member);}
     const emailMatch=member.email.toLowerCase()===email.toLowerCase();
     const w=welcomeMail(member);
     const mail=await sendMail({to:member.email,subject:w.subject,text:w.text,html:w.html,tag:w.tag}).catch(e=>({sent:false,error:String(e?.message||e)}));
     if(!mail.sent)console.error("welcome mail resend not sent",member.memberCode,mail);
     if(emailMatch){
       const synced=(await syncStampsFromOrders(member)).member;
       const card=cardFor(synced);card.history=await historyFor(synced).catch(()=>[]);
       return respond(res,200,{exists:true,welcomeBack:true,card,emailSent:!!mail.sent,emailQueued:!!mail.queued});
     }
     return respond(res,200,{exists:true,welcomeBack:true,emailMatch:false,emailSent:!!mail.sent,emailQueued:!!mail.queued});
   }
   const refCode=String(body.ref||'').trim().toUpperCase();let referrer=null;
   if(refCode&&/^CC-OG-[A-Z0-9]{6}$/.test(refCode))referrer=await findMemberByCode(refCode).catch(()=>null);
   let member=await createMember({name,phone,email:email.toLowerCase(),referredBy:referrer?referrer.memberCode:'',referredByName:referrer?referrer.name:''});
   const w=welcomeMail(member);const mailPromise=sendMail({to:email,subject:w.subject,text:w.text,html:w.html,tag:w.tag}).catch(e=>({sent:false,error:String(e?.message||e)}));
   member=(await syncStampsFromOrders(member)).member;
   const card=cardFor(member);card.history=await historyFor(member).catch(()=>[]);
   const mail=await mailPromise;
   if(!mail.sent)console.error("welcome mail not sent",member.memberCode,mail);
   return respond(res,201,{exists:false,card,emailSent:!!mail.sent,emailQueued:!!mail.queued});
  }
  if(body.action==="lookup"){
   const code=String(body.memberCode||"").trim().toUpperCase();
   if(!code)return respond(res,400,{error:"Enter your member code."});
   const member=await findMemberByPhone(phone);
   if(!member||member.memberCode!==code)return respond(res,404,{error:"No Cheaters Club card found for this mobile and member code."});
   const synced=(await syncStampsFromOrders(member)).member;
   const card=cardFor(synced);card.history=await historyFor(synced).catch(()=>[]);return respond(res,200,{card});
  }
  return respond(res,400,{error:"Unknown action."});
 }catch(e){console.error("loyalty",e?.message||e);return respond(res,500,{error:"Something went wrong. Please try again."});}
}
