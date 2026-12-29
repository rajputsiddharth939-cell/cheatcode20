import { listMembers, saveMember, activeStamps } from "./_club.js";
import { getVapidKeys } from "./_config.js";
// Free web push with VAPID. Keys auto-provision into private server config
// on first use (env vars override if set). Subscriptions live on the member.
export async function pushPublicKey(){
  try{ const k=await getVapidKeys(); return k?.publicKey||null; }catch{ return null; }
}
async function sendTo(member,payload){
 if(!member?.push?.length)return{sent:0,configured:true};
 let keys; try{ keys=await getVapidKeys(); }catch{ return{sent:0,configured:false}; }
 if(!keys?.publicKey||!keys?.privateKey)return{sent:0,configured:false};
 const webpush=(await import("web-push")).default;
 webpush.setVapidDetails(process.env.VAPID_SUBJECT||"mailto:hello@houseofcheatcode.com",keys.publicKey,keys.privateKey);
 const body=JSON.stringify({icon:"/favicon-512.png?v=20261229-buffuicon",badge:"/favicon-192.png?v=20261229-buffuicon",...payload});
 let sent=0;const keep=[];
 for(const sub of member.push){
  try{await webpush.sendNotification(sub,body);sent++;keep.push(sub);}
  catch(e){if(e?.statusCode!==404&&e?.statusCode!==410)keep.push(sub);}
 }
 if(keep.length!==member.push.length){member.push=keep;await saveMember(member).catch(()=>{});}
 return{sent,configured:true};
}
export async function sendPushToMember(member,payload){return sendTo(member,payload);}
export async function sendPushToAll(payload){
 const members=await listMembers(500);let sent=0;
 for(const m of members){sent+=(await sendTo(m,payload)).sent;}
 return{sent,configured:true};
}
export async function sendPushToSegment(segment,payload){
 const members=await listMembers(500);let sent=0;
 for(const m of members){const n=activeStamps(m).length;
  if(segment==="near"&&n!==4)continue;
  if(segment==="ready"&&n<5)continue;
  sent+=(await sendTo(m,payload)).sent;}
 return{sent,configured:true};
}
