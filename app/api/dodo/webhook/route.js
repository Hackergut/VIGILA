import{NextResponse}from"next/server";import{verifyDodoWebhook}from"@/lib/dodo";import{addRevenue,updateLead}from"@/lib/leads";import{firePushHousePostback}from"@/lib/funnel";
export const runtime="nodejs";
export async function POST(req){const raw=await req.text();const v=verifyDodoWebhook(raw,req.headers);if(!v.ok)return NextResponse.json({error:"Invalid webhook."},{status:v.reason==="webhook_secret_missing"?503:401});
let body;try{body=JSON.parse(raw);}catch{return NextResponse.json({error:"Bad JSON."},{status:400});}
const data=body.data||{};const meta=data.metadata||{};
const row=await addRevenue({webhookId:v.id,type:body.type||"",paymentId:data.payment_id||data.id||"",subscriptionId:data.subscription_id||"",status:data.status||"",amount:data.total_amount??data.amount??null,currency:data.currency||"",plan:meta.plan||"",leadRef:meta.lead_ref||"",domain:meta.domain||"",clickId:meta.click_id||""});
if(meta.lead_ref&&(body.type==="payment.succeeded"||body.type==="subscription.active")){await updateLead(meta.lead_ref,{status:"customer",revenueType:body.type}).catch(()=>null);
if(meta.click_id)await firePushHousePostback({utm_source:"pushhouse",click_id:meta.click_id},"approve").catch(()=>null);}
return NextResponse.json({ok:true,deduped:Boolean(row?.deduped)});}
