import "./globals.css";
import "performative-ui/styles.css";
import Decryptor from "../components/Decryptor";
import { FAQS } from "../components/data";
const SITE = "https://vigila-tols-verc.vercel.app";
export const metadata = {
  metadataBase: new URL(SITE),
  title: { default: "VIGILA — Free Website Security Scan, Senior Fixes", template: "%s | VIGILA" },
  description: "Free passive website security scan: 33 checks, real score, GDPR-mapped findings. Senior specialists fix headers, cookies, trackers and legal pages. Cover from €490/month.",
  keywords: ["website security scan","free website security check","GDPR website compliance","AI-built website security","security headers check","cookie consent audit","CSP HSTS check","cybersecurity service","website vulnerability scan"],
  alternates: { canonical: "/" },
  category: "cybersecurity",
  openGraph: { title: "VIGILA — Free scan. Senior fixes.", description: "33 passive checks. Real score. GDPR-mapped findings. Done-for-you fixes from €490/month.", url: "/", siteName: "VIGILA", locale: "en_GB", type: "website", images: [{ url: "/vigila-og.jpg", width: 1200, height: 630, alt: "VIGILA orange V logo" }] },
  twitter: { card: "summary_large_image", title: "VIGILA — Free Website Security Scan", description: "33 checks. Real score. Senior fixes.", images: ["/vigila-og.jpg"] },
  icons: { icon: "/vigila-icon.png", apple: "/vigila-icon.png" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  other: { "geo.region": "EU", "content-language": "en" },
};
export const viewport = { themeColor: "#000000", width: "device-width", initialScale: 1 };
const schema = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": SITE + "/#org", name: "VIGILA", url: SITE + "/", logo: SITE + "/vigila-logo.png", description: "Done-for-you website cybersecurity: free passive scan, senior fixes, monitoring." },
    { "@type": "WebSite", "@id": SITE + "/#site", url: SITE + "/", name: "VIGILA", publisher: { "@id": SITE + "/#org" }, inLanguage: "en" },
    { "@type": "Service", "@id": SITE + "/#service", name: "Website security scan and done-for-you fixes", provider: { "@id": SITE + "/#org" }, areaServed: "EU", serviceType: "Cybersecurity", description: "Free passive 33-check website security scan with GDPR-mapped findings, senior done-for-you fixes and monitoring.", offers: [
      { "@type": "Offer", name: "Free passive scan", price: "0", priceCurrency: "EUR" },
      { "@type": "Offer", name: "Full Audit & Fix", price: "2490", priceCurrency: "EUR", description: "One-time, from, excl. VAT" },
      { "@type": "Offer", name: "Shield monitoring", price: "490", priceCurrency: "EUR", description: "Per month, excl. VAT" },
      { "@type": "Offer", name: "Guard monitoring and fixes", price: "990", priceCurrency: "EUR", description: "Per month, excl. VAT" },
      { "@type": "Offer", name: "Sentinel dedicated team", price: "1990", priceCurrency: "EUR", description: "Per month, excl. VAT" },
    ] },
    { "@type": "FAQPage", "@id": SITE + "/#faq", mainEntity: FAQS.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ],
};
export default function RootLayout({children}){ return <html lang="en"><head><link rel="preload" href="/fonts/OpenMono-Regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} /></head><body><Decryptor/>{children}</body></html>; }
