import { listMembers, saveMember, activeStamps } from "./_club.js";
// Free web push with VAPID. Subscriptions live on the member record.
export function pushConfigured(){return Boolean(process.env.VAPID_PUBLIC_KEY&&process.env.VAPID_PRIVATE_KEY);}
async function sendTo(member,payload){
 if(!pushConfigured()||!member?.push?.length)return{sent:0,configured:pushConfigured()};
 const webpush=(await import("web-push")).default;
 webpush.setVapidDetails(process.env.VAPID_SUBJECT||"mailto:hello@houseofcheatcode.com",process.env.VAPID_PUBLIC_KEY,process.env.VAPID_PRIVATE_KEY);
 let sent=0;const keep=[];
 for(const sub of member.push){
  try{await webpush.sendNotification(sub,JSON.stringify(payload));sent++;keep.push(sub);}
  catch(e){if(e?.statusCode!==404&&e?.statusCode!==410)keep.push(sub);}
 }
 if(keep.length!==member.push.length){member.push=keep;await saveMember(member).catch(()=>{});}
 return{sent,configured:true};
}
export async function sendPushToMember(member,payload){return sendTo(member,payload);}
export async function sendPushToAll(payload){
 if(!pushConfigured())return{sent:0,configured:false};
 const members=await listMembers(500);let sent=0;
 for(const m of members){sent+=(await sendTo(m,payload)).sent;}
 return{sent,configured:true};
}

export async function sendPushToSegment(segment,payload){
 if(!pushConfigured())return{sent:0,configured:false};
 const members=await listMembers(500);let sent=0;
 for(const m of members){const n=activeStamps(m).length;
  if(segment==="near"&&n!==4)continue;
  if(segment==="ready"&&n<5)continue;
  sent+=(await sendTo(m,payload)).sent;}
 return{sent,configured:true};
}
