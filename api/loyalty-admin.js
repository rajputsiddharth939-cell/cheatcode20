import { supabaseRequest } from "./_supabase.js";
import { normalizePhone, findMemberByPhone, findMemberByCode, listMembers, activeStamps, awardStamp, syncStampsFromOrders, saveMember } from "./_club.js";
import { sendPushToAll, sendPushToMember } from "./_push.js";
// Team side: member list with details, stamp, redeem. Same admin key as orders.
function respond(res,status,data){res.statusCode=status;res.setHeader?.("Content-Type","application/json");res.setHeader?.("Cache-Control","no-store");res.end(JSON.stringify(data));}
async function getBody(req){if(req.body&&typeof req.body==="object"&&!Buffer.isBuffer(req.body))return req.body;if(typeof req.json==="function")return await req.json().catch(()=>({}));return new Promise(r=>{let raw="";req.on("data",c=>raw+=c);req.on("end",()=>{try{r(JSON.parse(raw||"{}"))}catch{r({})}});req.on("error",()=>r({}));});}
function summary(m){const a=activeStamps(m);return{name:m.name,phone:m.phone,email:m.email,memberCode:m.memberCode,activeStamps:a.length,rewardReady:a.length>=5,joinedAt:m.createdAt,stamps:m.stamps};}
async function find(body){const code=String(body.memberCode||"").trim().toUpperCase();if(code)return findMemberByCode(code);const phone=normalizePhone(body.phone);return phone?findMemberByPhone(phone):null;}
export default async function handler(req,res){
 if(req.method!=="POST")return respond(res,405,{error:"Method not allowed"});
 const key=process.env.ORDERS_ADMIN_KEY;const given=req.headers?.["x-admin-key"]||req.headers?.get?.("x-admin-key");
 if(!key||given!==key)return respond(res,401,{error:"Unauthorized"});
 try{
  const body=await getBody(req);
  if(body.action==="list"){const members=await listMembers(300);return respond(res,200,{members:members.map(summary)});}
  if(body.action==="push"){
   const title=String(body.title||"").trim().slice(0,80);const text=String(body.body||"").trim().slice(0,180);
   if(!title||!text)return respond(res,400,{error:"Enter a push title and message."});
   const target=await find(body);const payload={title,body:text,url:"/cheaters-club"};
   return respond(res,200,target?await sendPushToMember(target,payload):await sendPushToAll(payload));
  }
  let member=await find(body);
  if(!member)return respond(res,404,{error:"Member not found. Check the mobile or member code."});
  if(body.action==="lookup"){member=(await syncStampsFromOrders(member)).member;return respond(res,200,{member:summary(member)});}
  if(body.action==="stamp"){
   const orderNumber=String(body.orderNumber||"").trim().toUpperCase();
   if(!orderNumber)return respond(res,400,{error:"Enter the order number."});
   const orders=await supabaseRequest(`orders?order_number=eq.${encodeURIComponent(orderNumber)}&select=order_number,phone,payment_status`);
   const order=Array.isArray(orders)&&orders.length?orders[0]:null;
   if(!order)return respond(res,404,{error:"Order not found."});
   if(order.payment_status!=="paid")return respond(res,400,{error:"This order is not marked paid, so no stamp yet."});
   if(normalizePhone(order.phone)!==member.phone)return respond(res,400,{error:"Order mobile does not match this member."});
   const result=await awardStamp(member,orderNumber);
   if(!result.added)return respond(res,409,{error:"This order already earned its stamp.",member:summary(result.member)});
   member=result.member;const a=activeStamps(member);
   await sendPushToMember(member,{title:a.length>=5?"Your free tub is unlocked":"Stamp earned",body:a.length>=5?"Five stamps done. Your free tub is ready on your Cheaters Club card.":`You now have ${a.length} of 5 Cheaters Club stamps.`,url:"/cheaters-club"}).catch(()=>{});
   return respond(res,201,{member:summary(member)});
  }
  if(body.action==="redeem"){
   const a=activeStamps(member);
   if(a.length<5)return respond(res,400,{error:`Only ${a.length} of 5 stamps. Reward is not ready yet.`});
   let left=5;member.stamps=member.stamps.map(s=>{if(left>0&&s.status!=="redeemed"){left--;return{...s,status:"redeemed",redeemed_at:new Date().toISOString()};}return s;});
   member=await saveMember(member);
   return respond(res,200,{redeemed:true,member:summary(member)});
  }
  return respond(res,400,{error:"Unknown action."});
 }catch(e){console.error("loyalty-admin",e?.message||e);return respond(res,500,{error:"Something went wrong. Please try again."});}
}
