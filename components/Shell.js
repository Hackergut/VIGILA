import { BaseNav, BaseFooter } from "./BaseNav";
// Tailcast logic (matt765/Tailcast, MIT): dark multi-page template —
// sticky navbar, page hero, card grids, CTA band, column footer.
// Adapted to VIGILA black/grey/orange, exact supplied logo.
export function Shell({ eyebrow, title, lead, children }) {
  return (<>
    <BaseNav />
    <main>
      <div className="hero"><div className="wrap hero-in">
        <p className="hero-eyebrow"><span className="hero-eyebrow-dot" aria-hidden="true" />{eyebrow}</p>
        <h1 className="hero-h1">{title}</h1>
        {lead && <p className="hero-lead">{lead}</p>}
      </div></div>
      {children}
      <section style={{ textAlign: "center" }}><div className="wrap">
        <h2>See every flaw first.</h2>
        <p className="lead" style={{ margin: "0 auto 24px" }}>Free passive scan. Real score. Senior fixes.</p>
        <a className="btn" href="/#scanner">Run the free scan</a>{" "}
        <a className="btn ghost" href="/services">Install VIGILA Agent</a>
      </div></section>
    </main>
    <BaseFooter />
  </>);
}
export function Cards({ items }) {
  return <div className="grid g3" style={{ marginTop: 32 }}>{items.map(([t, d]) => (
    <article className="card" key={t}><h3>{t}</h3><p>{d}</p></article>))}</div>;
}
