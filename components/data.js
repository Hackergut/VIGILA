/* ---------------- data ---------------- */
export const AI_PROBLEMS = [
  ["Trackers before consent", "Pixels fire before consent.", "Gated behind a real choice.", "GDPR ART. 5 & 7"],
  ["Missing security headers", "No CSP. No HSTS. No frame protection.", "Strict headers, re-scan proof.", "GDPR ART. 32"],
  ["Secrets exposed", "Client keys are public.", "Moved. Rotated.", "GDPR ART. 32"],
  ["No legal pages", "Missing or copied legal pages.", "Pages that match reality.", "GDPR ART. 13–14"],
  ["Insecure cookies", "Missing Secure / HttpOnly / SameSite.", "Right flags, every cookie.", "GDPR ART. 32"],
  ["Invented claims", "Invented certs, clients, numbers.", "Removed or evidenced.", "CONSUMER LAW"],
];
export const STEPS = [
  ["01", "Scan", "33 passive checks.", "Report kept."],
  ["02", "Findings", "Score free. Findings on call.", "Ranked report."],
  ["03", "Fix", "Approval, then fixes.", "Before/after proof."],
  ["04", "Monitoring", "Drift triggers callback.", "Monthly review."],
];
export const SCENARIOS = {
  "SSH brute force": { meter: "LOGIN ATTEMPTS · 1,240", verdict: "[BLOCKED]", lines: ["you@laptop:~$ ssh vigila@shield","Connected to shield — encrypted session (simulated, no real server)","vigila@shield:~$ tail -f /var/log/auth.log","Failed password for admin from rotating sources — 180/min","Same accounts, thousands of passwords — credential stuffing","vigila@shield:~$ fail2ban-client status sshd","Rate-limit + lockout engaged — hostile sources banned","vigila@shield:~$ vigila shield verify --mfa","[BLOCKED] 1,240 attempts rejected · MFA forced · 0 accounts compromised"], fix: "[BLOCKED] Fix: rate-limiting, lockout, MFA, hardened cookies." },
  "XSS injection": { meter: "FOREIGN SCRIPTS · 14 → 0", verdict: "[BLOCKED]", lines: ["you@laptop:~$ ssh vigila@shield","Connected to shield — encrypted session (simulated, no real server)","vigila@shield:~$ vigila watch --csp-reports","Foreign script appears in page — unknown origin","Script tries to read session data — denied","vigila@shield:~$ grep -i content-security-policy /etc/vigila/headers.conf","CSP active, script not allow-listed — browser refuses execution","[BLOCKED] injected code executed 0 times · page renders clean"], fix: "[BLOCKED] Fix: strict CSP with nonces, no unsafe-inline." },
  "Tracker exfiltration": { meter: "TRACKERS FIRING EARLY · 9 → 0", verdict: "[BLOCKED]", lines: ["you@laptop:~$ ssh vigila@shield","Connected to shield — encrypted session (simulated, no real server)","vigila@shield:~$ vigila watch --consent","Page loads, banner still unanswered …","Analytics + ad pixels fire anyway — 9 trackers, data leaving","Visitor data sent before consent — GDPR Art. 5 & 7 risk","vigila@shield:~$ vigila consent-gate --enforce","[BLOCKED] trackers held · 0 bytes before consent · start only after Accept"], fix: "[BLOCKED] Fix: consent gate — trackers held until Accept." },
  "Ransomware behaviour": { meter: "FAKE FILES RENAMED · 312", verdict: "[CONTAINED]", lines: ["you@laptop:~$ ssh vigila@shield","Connected to shield — encrypted session (simulated, no real server)","vigila@shield:~$ vigila watch --files","Fake files renamed in bulk — invoice-01.locked, invoice-02.locked …","Mass-change behaviour detected — 312 files","vigila@shield:~$ vigila isolate --process && vigila backup --verify","Process isolated from network · clean snapshot verified","[CONTAINED] restore rehearsed · real files touched: 0 (simulation)"], fix: "[CONTAINED] Fix: least privilege, isolated backups, rehearsed restore." },
  "Cryptominer": { meter: "VISITOR CPU · 96% → 4%", verdict: "[REMOVED]", lines: ["you@laptop:~$ ssh vigila@shield","Connected to shield — encrypted session (simulated, no real server)","vigila@shield:~$ vigila watch --scripts","Third-party script loads unpinned — visitor CPU spikes to 96%","vigila@shield:~$ vigila sri --check","Integrity check (SRI): hash mismatch — script does not match","[BLOCKED] script refused by CSP · CPU back to 4% · mining stopped"], fix: "[REMOVED] Fix: CSP + SRI on every third-party script." },
};
export const DEFENCE_LOG = [
  ["[SCAN]","headers re-checked, CSP present"],["[WARN]","new third-party script detected"],
  ["[BLOCKED]","tracker held before consent"],["[SCAN]","cookies Secure + HttpOnly + SameSite"],
  ["[WARN]","login attempts above baseline"],["[BLOCKED]","foreign script refused by CSP"],
  ["[SCAN]","privacy policy reachable, current"],["[BLOCKED]","unpinned script removed (SRI)"],
];
export const CODE_TABS = {
  Scan: ["$ vigila scan yoursite.com","> resolving host .............. OK","> https / tls encryption ...... OK","> headers: CSP, HSTS .......... MISSING","> trackers before consent ..... FOUND","> cookies: Secure, HttpOnly ... PARTIAL","> score: 52/100 · grade D · 8 problems","$ vigila report --format pdf","> report ready: vigila-report.pdf"],
  Headers: ["$ vigila headers yoursite.com","> content-security-policy ..... MISSING","> strict-transport-security ... MISSING","> x-frame-options ............. SAMEORIGIN","> referrer-policy ............. strict-origin","> permissions-policy .......... NOT SET","> grade: D · 3 headers to fix","> fix plan ready — applied by the senior team"],
  DNS: ["$ vigila dns yoursite.com","> A / AAAA records ............ OK","> MX records .................. OK","> SPF ......................... FOUND","> DKIM ........................ MISSING","> DMARC ....................... p=none","> CAA ......................... NOT SET","> email spoofing risk: HIGH"],
  Sandbox: ["$ vigila sandbox --scenario ransomware","> isolated sandbox armed — no real malware","> fake files created .......... 120","[BLOCKED] mass rename refused","[BLOCKED] outbound connection refused","> verdict: contained in 1.8s","> your live site: untouched"],
};
export const TEAM = [
  ["Security Architect", "Owns audit.", "Ranked plan.", "No missed criticals"],
  ["Offensive Specialist", "Attacker mindset.", "Re-tests fixes.", "Art. 33/34 risk down"],
  ["GDPR Counsel", "Maps articles.", "Truthful consent.", "Fines up to €20M / 4%"],
  ["Infrastructure Engineer", "Headers. TLS. Secrets.", "Leaks closed.", "No session theft"],
  ["2027 Analyst", "AI Act. CRA.", "Ready early.", "Fines up to €15M / 3%"],
  ["Incident Lead", "Watches drift.", "Alerts call you.", "No silent regressions"],
];
export const PLANS = [
  { name: "Full Audit & Fix", tag: "ONE-TIME", price: "from €2,490", per: "one-time, excl. VAT", feats: ["Deep audit", "All flaws fixed", "Full fix scope", "Re-scan proof", "Senior-led"], most: false },
  { name: "Shield", tag: "MONITORING", price: "€490", per: "/month, excl. VAT", feats: ["1 site", "Monthly report", "Alerts", "Guidance"], most: false },
  { name: "Guard", tag: "MOST CHOSEN", price: "€990", per: "/month, excl. VAT", feats: ["Up to 3 sites", "Fixes included", "GDPR + 2027", "Priority call", "Senior review"], most: true },
  { name: "Sentinel", tag: "DEDICATED", price: "€1,990", per: "/month, excl. VAT", feats: ["Up to 10 sites", "Dedicated team", "Incident priority", "Quarterly audit", "Board report"], most: false },
];
export const FAQS = [
  ["What is VIGILA?", "Free scan. Senior fixes."],
  ["Is the free scan intrusive?", "Passive. Own sites only."],
  ["What do you fix?", "Trackers to legal pages."],
  ["Why high-ticket pricing?", "From €2,490. Cover €490/month."],
  ["What data do you keep?", "Report + contacts. Never sold."],
  ["Who does the work?", "Six senior roles."],
  ["How long does Audit & Fix take?", "Agreed on call."],
  ["Do you guarantee no fines or breaches?", "No. Risk down, proven."],
  ["What changes in 2027?", "GDPR now. 2027 next."],
];
export const STACKS = [["WordPress","CMS"],["Shopify","Commerce"],["Webflow","No-code"],["Framer","No-code"],["Next.js","Framework"],["Wix","AI builder"],["Squarespace","AI builder"],["Lovable","AI builder"],["v0","AI builder"],["Bolt","AI builder"],["Custom code","Custom"],["Revolut","Technology"],["Microsoft","Technology"],["Salesforce","Technology"],["GitHub","Technology"],["GitLab","Technology"],["Cisco","Technology"],["ByteDance","Technology"],["Red Hat","Technology"]];
export const SURFACE = {
  Overview: ["EXAMPLE", "8 findings · 3 critical", "Every entry point, ranked.", "Scan. Map. Fix.", "GDPR Art. 32"],
  Headers: ["HEADERS", "CSP + HSTS missing", "Scripts run freely.", "Strict headers. Proof.", "GDPR Art. 32"],
  Cookies: ["COOKIES", "1 cookie missing flags", "Session can leak.", "Flag every cookie.", "GDPR Art. 32"],
  Trackers: ["TRACKERS", "2 trackers before consent", "Tags fire first.", "Consent gate.", "GDPR Art. 6/7 · ePrivacy"],
  Forms: ["FORMS", "1 form to verify", "Data enters here.", "Validate. Protect.", "GDPR Art. 32"],
  Legal: ["LEGAL", "No privacy page linked", "Data use unexplained.", "Publish real pages.", "GDPR Art. 13/14"],
  Monitoring: ["MONITORING", "Regressions watched weekly", "Sites drift silently.", "Weekly re-scans.", "GDPR Art. 32"],
  Reports: ["REPORTS", "Board-ready, plain English", "Severity. Article. Status.", "Senior review you can forward to a board or auditor.", "GDPR Art. 5(2) accountability"],
  Internet: ["ENTRY", "Public internet", "Visible to all.", "Expose less.", "GDPR Art. 32"],
  "yoursite.com": ["SITE", "3 critical findings", "Header, tracker, legal flaws.", "Audit. Fix. Proof.", "GDPR Art. 32"],
  API: ["API", "1 exposed endpoint to review", "Auth may be missing.", "Auth. Rate-limit.", "GDPR Art. 32"],
  "Your data": ["DATA", "What attackers want", "Records. Sessions. Keys.", "Encrypt. Back up.", "GDPR Art. 32/33"],
};
export const NODES = [
  ["Internet", "8%", "50%", ""], ["yoursite.com", "30%", "50%", "3 critical"],
  ["Forms", "55%", "18%", "1 finding"], ["Trackers", "55%", "42%", "2 findings"],
  ["Cookies", "55%", "66%", "1 finding"], ["API", "55%", "88%", "1 to review"],
  ["Your data", "84%", "50%", ""],
];
export const RISK = [["Trackers before consent", 29.7, "ART. 6/7"], ["Missing CSP", 24.8, "ART. 32"], ["Insecure cookies", 19.8, "ART. 32"], ["No privacy page", 13.9, "ART. 13/14"], ["Unsafe forms", 7.9, "ART. 32"], ["Other checks", 3.9, "MIXED"]];

