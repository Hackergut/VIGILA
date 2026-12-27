import{NextResponse}from"next/server";import{checkoutStatus,createCheckout}from"@/lib/dodo";import{cleanAttribution}from"@/lib/funnel";import{addEvent}from"@/lib/leads";
export const runtime="nodejs";
export async function GET(){return NextResponse.json(checkoutStatus());}
export async function POST(req){try{const b=await req.json();const attribution=cleanAttribution(b.attribution);const out=await createCheckout({plan:String(b.plan||""),email:String(b.email||"").slice(0,200),name:String(b.name||"").slice(0,120),leadRef:String(b.leadRef||"").slice(0,40),domain:String(b.domain||"").slice(0,200),score:b.score,attribution});
await addEvent({type:"checkout_start",eventId:String(b.eventId||""),plan:String(b.plan||""),domain:String(b.domain||""),attribution}).catch(()=>null);
return NextResponse.json({ok:true,...out});}catch(e){return NextResponse.json({error:e.message,code:e.code||"CHECKOUT_FAILED"},{status:e.status||400});}}
