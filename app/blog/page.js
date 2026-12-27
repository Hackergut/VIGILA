import {BLOG_POSTS} from "../../lib/blog";
import GlyphBackground from "../../components/GlyphBackground";
import Image from "next/image";
import { pageMeta } from "../../lib/metadata";
export const metadata = pageMeta({ title: "Cybersecurity, Hacker & Crypto News", description: "Verified cybersecurity, hacker and crypto security news with sources, dates and practical lessons for website owners.", path: "/blog" });
export default function Blog(){const schema={"@context":"https://schema.org","@type":"Blog",name:"VIGILA Threat Blog",url:"https://vigila-tols-verc.vercel.app/blog",blogPost:BLOG_POSTS.map(p=>({"@type":"BlogPosting",headline:p.title,datePublished:p.date,image:`https://vigila-tols-verc.vercel.app${p.image}`,url:`https://vigila-tols-verc.vercel.app/blog/${p.slug}`}))};
return <main className="blog-page glyph-section"><GlyphBackground /><div className="wrap"><a className="logo" href="/"><img className="mark" src="/vigila-logo.png" alt="" aria-hidden="true" width="34" height="30" decoding="async"/><span>VIGILA</span></a>
<h1>Threat blog.</h1><p className="lead">Hacker. Crypto. Cybersecurity. Verified sources.</p>
<div className="grid g3" style={{marginTop:36}}>{BLOG_POSTS.map(p=><article className="card blog-card" key={p.slug}><a href={`/blog/${p.slug}`}><Image className="blog-img" src={p.image} alt={p.alt} width={1600} height={900} sizes="(max-width:900px) calc(100vw - 48px), 373px" quality={90} loading="lazy"/></a><div className="blog-body"><span className="tag orange">{p.category}</span><p className="grey mono">{p.date} · {p.source}</p><h2><a href={`/blog/${p.slug}`}>{p.title}</a></h2><p>{p.excerpt}</p><a href={`/blog/${p.slug}`}>Read →</a></div></article>)}</div>
<p style={{marginTop:36}}><a className="btn" href="/#scanner">Free scan</a></p></div>
<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/></main>;}
