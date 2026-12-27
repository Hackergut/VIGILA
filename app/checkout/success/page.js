import{Shell}from"../../../components/Shell";import{pageMeta}from"../../../lib/metadata";
export const metadata=pageMeta({title:"Checkout received",description:"VIGILA checkout received. Scope confirmed before work starts.",path:"/checkout/success"});
export default function Page(){return <Shell eyebrow="CHECKOUT" title="Received." lead="Payment is verified by webhook. We confirm scope, access and start date before any change to your site."><section><div className="wrap"><a className="btn" href="/contact">Contact VIGILA</a></div></section></Shell>;}
