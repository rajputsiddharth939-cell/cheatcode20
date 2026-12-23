import { normalizePhone, findMemberByPhone, findMemberByCode, createMember, syncStampsFromOrders, cardFor } from "./_club.js";
// Cheaters Club, website only. Join -> instant personal card with name.
// Revisit with mobile + member code. Paid orders tick the card automatically.
function respond(res,status,data){res.statusCode=status;res.setHeader?.("Content-Type","application/json");res.setHeader?.("Cache-Control","no-store");res.end(JSON.stringify(data));}
async function getBody(req){if(req.body&&typeof req.body==="object"&&!Buffer.isBuffer(req.body))return req.body;if(typeof req.json==="function")return await req.json().catch(()=>({}));return new Promise(r=>{let raw="";req.on("data",c=>raw+=c);req.on("end",()=>{try{r(JSON.parse(raw||"{}"))}catch{r({})}});req.on("error",()=>r({}));});}
export { normalizePhone };
export default async function handler(req,res){
 if(req.method!=="POST")return respond(res,405,{error:"Method not allowed"});
 try{
  const body=await getBody(req);const phone=normalizePhone(body.phone);
  if(!phone)return respond(res,400,{error:"Enter a valid 10 digit mobile number."});
  if(body.action==="join"){
   const name=String(body.name||"").trim().slice(0,60);const email=String(body.email||"").trim().slice(0,120);
   if(name.length<2)return respond(res,400,{error:"Enter your name."});
   if(email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return respond(res,400,{error:"Enter a valid email, or leave it blank."});
   if(await findMemberByPhone(phone))return respond(res,200,{exists:true});
   const refCode=String(body.ref||'').trim().toUpperCase();let referrer=null;
   if(refCode&&/^CC-OG-[A-Z0-9]{6}$/.test(refCode))referrer=await findMemberByCode(refCode).catch(()=>null);
   let member=await createMember({name,phone,email,referredBy:referrer?referrer.memberCode:'',referredByName:referrer?referrer.name:''});
   member=(await syncStampsFromOrders(member)).member;
   return respond(res,201,{exists:false,card:cardFor(member)});
  }
  if(body.action==="lookup"){
   const code=String(body.memberCode||"").trim().toUpperCase();
   if(!code)return respond(res,400,{error:"Enter your member code."});
   const member=await findMemberByPhone(phone);
   if(!member||member.memberCode!==code)return respond(res,404,{error:"No Cheaters Club card found for this mobile and member code."});
   const synced=(await syncStampsFromOrders(member)).member;
   return respond(res,200,{card:cardFor(synced)});
  }
  return respond(res,400,{error:"Unknown action."});
 }catch(e){console.error("loyalty",e?.message||e);return respond(res,500,{error:"Something went wrong. Please try again."});}
}
