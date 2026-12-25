// Tailcast logic (matt765/Tailcast, MIT): dark multi-page template —
// sticky navbar, page hero, card grids, CTA band, column footer.
// Adapted to VIGILA black/grey/orange, exact supplied logo.
export function Shell({ eyebrow, title, lead, children }) {
  return (<>
    <header className="nav"><div className="wrap navin">
      <a className="logo" href="/" aria-label="VIGILA home"><img className="mark" src="/vigila-logo.png" alt="" aria-hidden="true" width="34" height="30" /><span className="glitch" data-text="VIGILA">VIGILA</span></a>
      <nav className="links">
        <a href="/services">Services</a><a href="/about">About</a><a href="/blog">Blog</a><a href="/careers">Careers</a><a href="/contact">Contact</a>
      </nav>
      <div className="nav-cta"><a className="btn small nav-scan" href="/#scanner">Free scan</a></div>
    </div></header>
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
        <a className="btn ghost" href="/#agent">Install VIGILA Agent</a>
      </div></section>
    </main>
    <footer><div className="wrap footer-in"><div className="footer-grid">
      <div className="footer-brand">
        <a className="logo logo-footer" href="/" aria-label="VIGILA home"><img className="mark" src="/vigila-logo.png" alt="" aria-hidden="true" width="42" height="37" /><span className="glitch" data-text="VIGILA">VIGILA</span></a>
        <p>Cybersecurity and GDPR, in plain English. Free scan first.</p>
        <p className="small">© 2026 VIGILA</p>
      </div>
      <nav className="footer-col" aria-label="Product"><h4>Product</h4><a href="/#scanner">Free scan</a><a href="/services">Services</a><a href="/#pricing">Pricing</a><a href="/#agent">Install Agent</a></nav>
      <nav className="footer-col" aria-label="Company"><h4>Company</h4><a href="/about">About</a><a href="/careers">Careers</a><a href="/blog">Blog</a><a href="/contact">Contact</a></nav>
      <nav className="footer-col" aria-label="Legal"><h4>Legal</h4><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/cookies">Cookie</a><a href="/licenses">Licenses</a></nav>
    </div></div></footer>
  </>);
}
export function Cards({ items }) {
  return <div className="grid g3" style={{ marginTop: 32 }}>{items.map(([t, d]) => (
    <article className="card" key={t}><h3>{t}</h3><p>{d}</p></article>))}</div>;
}
