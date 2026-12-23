import { normalizePhone, findMemberByPhone, listMembers, saveMember } from "./_club.js";
import { pushConfigured } from "./_push.js";
function respond(res,status,data){res.statusCode=status;res.setHeader?.("Content-Type","application/json");res.setHeader?.("Cache-Control","no-store");res.end(JSON.stringify(data));}
async function getBody(req){if(req.body&&typeof req.body==="object"&&!Buffer.isBuffer(req.body))return req.body;if(typeof req.json==="function")return await req.json().catch(()=>({}));return new Promise(r=>{let raw="";req.on("data",c=>raw+=c);req.on("end",()=>{try{r(JSON.parse(raw||"{}"))}catch{r({})}});req.on("error",()=>r({}));});}
export default async function handler(req,res){
 if(req.method==="GET")return respond(res,pushConfigured()?200:503,pushConfigured()?{publicKey:process.env.VAPID_PUBLIC_KEY}:{configured:false});
 if(req.method!=="POST")return respond(res,405,{error:"Method not allowed"});
 try{
  const body=await getBody(req);
  if(body.action==="unsubscribe"){
   const members=await listMembers(500);
   for(const m of members){const before=m.push.length;m.push=m.push.filter(s=>s.endpoint!==body.endpoint);if(m.push.length!==before)await saveMember(m);}
   return respond(res,200,{ok:true});
  }
  if(body.action==="subscribe"){
   if(!pushConfigured())return respond(res,503,{configured:false,error:"Notifications are not switched on yet."});
   const phone=normalizePhone(body.phone);const code=String(body.memberCode||"").trim().toUpperCase();
   const member=phone?await findMemberByPhone(phone):null;
   if(!member||member.memberCode!==code)return respond(res,404,{error:"Join Cheaters Club first, then turn notifications on."});
   const sub=body.subscription;
   if(!sub?.endpoint||!sub?.keys?.p256dh||!sub?.keys?.auth)return respond(res,400,{error:"Invalid notification subscription."});
   member.push=[...member.push.filter(s=>s.endpoint!==sub.endpoint),sub];
   await saveMember(member);
   return respond(res,200,{ok:true});
  }
  return respond(res,400,{error:"Unknown action."});
 }catch(e){console.error("push",e?.message||e);return respond(res,500,{error:"Something went wrong. Please try again."});}
}
