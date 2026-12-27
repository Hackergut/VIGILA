import "./globals.css";
import "performative-ui/styles.css";
import Decryptor from "../components/Decryptor";
import I18n from "../components/I18n";
import { FAQS } from "../components/data";
const SITE = "https://vigila-tols-verc.vercel.app";
export const metadata = {
  metadataBase: new URL(SITE),
  title: { default: "VIGILA — Cybersecurity & GDPR: free website scan, senior fixes", template: "%s | VIGILA" },
  description: "Free passive security scan with 45 checks for your website: a real score, GDPR fine exposure and senior fixes — Audit & Fix from €2,490, Guard €990/month excl. VAT.",
  keywords: ["website security scan","free website security check","GDPR website compliance","AI-built website security","security headers check","cookie consent audit","CSP HSTS check","cybersecurity service","website vulnerability scan"],
  alternates: { canonical: "/" },
  category: "cybersecurity",
  openGraph: { title: "VIGILA — Cybersecurity & GDPR Audit for AI-Built Websites", description: "Free passive scan: 45 cybersecurity and GDPR checks in ~30 seconds. Install the VIGILA Agent on your authorized domain to intercept every flaw.", url: "/", siteName: "VIGILA", locale: "en_GB", type: "website", images: [{ url: "/vigila-og.jpg", width: 1200, height: 630, alt: "VIGILA logo: orange geometric V on a black background" }] },
  twitter: { card: "summary_large_image", title: "VIGILA — Cybersecurity & GDPR Audit for AI-Built Websites", description: "Free passive security scan for AI-built sites. Senior specialists fix the flaws and GDPR exposure for you.", images: [{ url: "/vigila-og.jpg", alt: "VIGILA logo: orange geometric V on a black background" }] },
  icons: { icon: [{ url: "/vigila-icon.png", sizes: "512x512", type: "image/png" }], apple: [{ url: "/vigila-icon.png", sizes: "512x512", type: "image/png" }] },
  manifest: "/manifest.webmanifest",
  applicationName: "VIGILA",
  authors: [{ name: "VIGILA" }],
  creator: "VIGILA",
  publisher: "VIGILA",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  other: { "geo.region": "EU", "content-language": "en" },
};
export const viewport = { themeColor: "#000000", width: "device-width", initialScale: 1 };
const schema = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": SITE + "/#org", name: "VIGILA", url: SITE + "/", logo: SITE + "/vigila-logo.png", description: "Done-for-you website cybersecurity: free passive scan, senior fixes, monitoring." },
    { "@type": "WebSite", "@id": SITE + "/#site", url: SITE + "/", name: "VIGILA", publisher: { "@id": SITE + "/#org" }, inLanguage: "en" },
    { "@type": "Service", "@id": SITE + "/#service", name: "Website security scan and done-for-you fixes", provider: { "@id": SITE + "/#org" }, areaServed: "EU", serviceType: "Cybersecurity", description: "Free passive 45-check website security scan with GDPR-mapped findings, senior done-for-you fixes and monitoring.", offers: [
      { "@type": "Offer", name: "Free passive scan", price: "0", priceCurrency: "EUR" },
      { "@type": "Offer", name: "Full Audit & Fix", price: "2490", priceCurrency: "EUR", description: "One-time, from, excl. VAT" },
      { "@type": "Offer", name: "Shield monitoring", price: "490", priceCurrency: "EUR", description: "Per month, excl. VAT" },
      { "@type": "Offer", name: "Guard monitoring and fixes", price: "990", priceCurrency: "EUR", description: "Per month, excl. VAT" },
      { "@type": "Offer", name: "Sentinel dedicated team", price: "1990", priceCurrency: "EUR", description: "Per month, excl. VAT" },
    ] },
    { "@type": "FAQPage", "@id": SITE + "/#faq", mainEntity: FAQS.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ],
};
export default function RootLayout({children}){ return <html lang="en"><head><link rel="preload" href="/fonts/OpenMono-Regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} /></head><body><I18n/><Decryptor/>{children}</body></html>; }
