import{NextResponse}from"next/server";import{addEvent}from"@/lib/leads";import{cleanAttribution}from"@/lib/funnel";
export const runtime="nodejs";
export async function POST(req){try{const b=await req.json();const type=["pageview","scan_start","scan_done","form_start","lead","checkout_start"].includes(b.type)?b.type:null;if(!type)return NextResponse.json({error:"Unknown event."},{status:400});
const row=await addEvent({type,eventId:String(b.eventId||"").slice(0,80),path:String(b.path||"").slice(0,200),domain:String(b.domain||"").slice(0,200),score:Number.isFinite(b.score)?b.score:null,plan:String(b.plan||"").slice(0,80),attribution:cleanAttribution(b.attribution)});return NextResponse.json({ok:true,deduped:Boolean(row?.deduped)});}catch{return NextResponse.json({ok:false},{status:200});}}
