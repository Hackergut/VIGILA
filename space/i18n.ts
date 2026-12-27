/* VIGILA language system — English / Deutsch.
 *
 * The whole site is translatable: core copy (nav, hero, CTAs, pricing,
 * forms, footer) ships in the dictionary below and switches instantly;
 * every other visible string — section copy, docs, blog, scan results,
 * chat, legal modals — is translated once by the translateTexts server
 * action, cached in the database and in localStorage, then applied to
 * the live DOM (text nodes + placeholder/aria-label/title/alt).
 * Switching back to English restores the original nodes exactly.
 * Commands, code, ASCII art, domains and prices are never touched.
 */
import { api } from "./api";

export type Lang = "en" | "de";

export function initialLang(): Lang {
  try {
    const q = new URLSearchParams(window.location.search).get("lang");
    if (q === "de" || q === "en") return q;
    const saved = localStorage.getItem("vigila-lang");
    if (saved === "de" || saved === "en") return saved;
    if (navigator.language?.toLowerCase().startsWith("de")) return "de";
  } catch { /* ignore */ }
  return "en";
}

export function persistLang(lang: Lang) {
  try {
    localStorage.setItem("vigila-lang", lang);
    const url = new URL(window.location.href);
    url.searchParams.set("lang", lang);
    window.history.replaceState(null, "", url);
  } catch { /* ignore */ }
  document.documentElement.lang = lang === "de" ? "de" : "en";
  document.title = lang === "de"
    ? "VIGILA — Cybersicherheit & DSGVO: kostenloser Website-Scan, Fixes vom Senior-Team"
    : "VIGILA — Cybersecurity & GDPR: free website scan, senior fixes";
  const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (meta) {
    meta.content = lang === "de"
      ? "Kostenloser passiver Sicherheits-Scan mit 45 Prüfungen für Ihre Website: echtes Ergebnis, DSGVO-Bußgeldrisiko und Fixes vom Senior-Team — Audit & Fix ab 2.490 €, Guard 990 €/Monat zzgl. MwSt."
      : "Free passive security scan with 45 checks for your website: a real score, GDPR fine exposure and senior fixes — Audit & Fix from €2,490, Guard €990/month excl. VAT.";
  }
  const setMeta = (selector: string, de: string, en: string) => {
    const el = document.querySelector<HTMLMetaElement>(selector);
    if (el) el.content = lang === "de" ? de : en;
  };
  setMeta('meta[property="og:title"]',
    "VIGILA — Cybersicherheit & DSGVO-Audit für KI-gebaute Websites",
    "VIGILA — Cybersecurity & GDPR Audit for AI-Built Websites");
  setMeta('meta[property="og:description"]',
    "Kostenloser passiver Scan: 45 Prüfungen zu Cybersicherheit und DSGVO in ~30 Sekunden. Installieren Sie den VIGILA Agent auf Ihrer autorisierten Domain und fangen Sie jede Schwachstelle ab.",
    "Free passive scan: 45 cybersecurity and GDPR checks in ~30 seconds. Install the VIGILA Agent on your authorized domain to intercept every flaw.");
  setMeta('meta[property="og:locale"]', "de_DE", "en_GB");
  setMeta('meta[property="og:image:alt"]',
    "VIGILA-Logo: orangefarbenes geometrisches V auf schwarzem Hintergrund",
    "VIGILA logo: orange geometric V on a black background");
  setMeta('meta[name="twitter:title"]',
    "VIGILA — Cybersicherheit & DSGVO-Audit für KI-gebaute Websites",
    "VIGILA — Cybersecurity & GDPR Audit for AI-Built Websites");
  setMeta('meta[name="twitter:description"]',
    "Kostenloser passiver Sicherheits-Scan für KI-gebaute Websites. Senior-Spezialisten beheben die Schwachstellen und DSGVO-Risiken für Sie.",
    "Free passive security scan for AI-built sites. Senior specialists fix the flaws and GDPR exposure for you.");
  setMeta('meta[name="twitter:image:alt"]',
    "VIGILA-Logo: orangefarbenes geometrisches V auf schwarzem Hintergrund",
    "VIGILA logo: orange geometric V on a black background");
}

/* Core German copy — exact English source string -> German.
 * GDPR is DSGVO in German; prices use German formatting in prose. */
const DICT: Record<string, string> = {
  // Nav / pages
  "Docs": "Doku", "Agent": "Agent", "Services": "Leistungen",
  "Pricing": "Preise", "Blog": "Blog", "About": "Über uns",
  "Contact": "Kontakt", "Directory": "Übersicht", "FAQ": "FAQ",
  "Quickstart, install, the 45 checks, severity, GDPR checklist.":
    "Schnellstart, Installation, die 45 Prüfungen, Schweregrade, DSGVO-Checkliste.",
  "Install the VIGILA Agent on your authorized domain.":
    "Installieren Sie den VIGILA Agent auf Ihrer autorisierten Domain.",
  "Surfaces, coverage, findings and monitoring.":
    "Angriffsflächen, Abdeckung, Befunde und Monitoring.",
  "Audit & Fix, Shield, Guard and Sentinel — excl. VAT.":
    "Audit & Fix, Shield, Guard und Sentinel — zzgl. MwSt.",
  "Hacker, crypto and cybersecurity news, from real sources.":
    "Hacker-, Krypto- und Cybersicherheits-News aus echten Quellen.",
  "Senior team, trust and documented outcomes.":
    "Senior-Team, Vertrauen und dokumentierte Ergebnisse.",
  "Request fixes or a free callback from a specialist.":
    "Fixes anfragen oder kostenlosen Rückruf vom Spezialisten sichern.",
  "Every VIGILA sector, on its own page.":
    "Jeder VIGILA-Bereich auf seiner eigenen Seite.",
  "Pages": "Seiten", "Open menu": "Menü öffnen", "Close menu": "Menü schließen",
  "VIGILA, back to top": "VIGILA, zurück nach oben",
  // Hero / scan
  "CYBERSECURITY FOR AI-BUILT WEBSITES": "CYBERSICHERHEIT FÜR KI-GEBAUTE WEBSITES",
  "Free scan. Real score. Senior fixes from €490/month.":
    "Kostenloser Scan. Echtes Ergebnis. Senior-Fixes ab 490 €/Monat.",
  "Free scan": "Kostenloser Scan", "Free callback": "Kostenloser Rückruf",
  "Check my site free": "Meine Website kostenlos prüfen",
  "Checking…": "Wird geprüft…", "yourcompany.com": "ihrefirma.de",
  "// your website domain": "// Ihre Website-Domain",
  "45 passive checks": "45 passive Prüfungen",
  "Nothing installed": "Nichts wird installiert",
  "Score in ~30 seconds": "Ergebnis in ~30 Sekunden",
  "passive checks": "passive Prüfungen", "to your score": "bis zum Ergebnis",
  "installed": "installiert",
  "ENTER A DOMAIN — YOUR REAL SCORE LANDS HERE":
    "DOMAIN EINGEBEN — IHR ECHTES ERGEBNIS ERSCHEINT HIER",
  "● WAITING FOR DOMAIN": "● WARTE AUF DOMAIN",
  "● SCANNING…": "● SCAN LÄUFT…", "OPEN": "OFFEN",
  "vigila — security score": "vigila — Sicherheits-Score",
  "Enter your website domain, for example yourcompany.com":
    "Geben Sie Ihre Website-Domain ein, zum Beispiel ihrefirma.de",
  "The check failed. Please try again in a few seconds.":
    "Die Prüfung ist fehlgeschlagen. Bitte versuchen Sie es in wenigen Sekunden erneut.",
  "Fix these for me": "Das für mich beheben",
  "DOWNLOAD SUMMARY": "ZUSAMMENFASSUNG HERUNTERLADEN",
  "No problems found in the passive checks. Strong work.":
    "Keine Probleme in den passiven Prüfungen gefunden. Starke Arbeit.",
  "problems": "Probleme", "problem": "Problem", "checks": "Prüfungen",
  "critical": "kritisch", "high": "hoch", "medium": "mittel",
  "low": "niedrig", "passing": "bestanden", "locked": "gesperrt",
  "example finding": "Beispiel-Befund", "Locked finding": "Gesperrter Befund",
  "Cookies": "Cookies", "Trackers": "Tracker", "Third parties": "Drittanbieter",
  "domains": "Domains", "yes": "ja", "no": "nein",
  "A specialist explains each one on a free call — or we fix them all, with before/after proof.":
    "Ein Spezialist erklärt jeden Befund in einem kostenlosen Gespräch — oder wir beheben alle, mit Vorher/Nachher-Nachweis.",
  // Common actions / forms
  "Close": "Schließen", "Cancel": "Abbrechen", "Send": "Senden",
  "Sending…": "Wird gesendet…", "Copy": "Kopieren", "Copied": "Kopiert",
  "Download": "Herunterladen", "Back": "Zurück", "Next": "Weiter",
  "Name": "Name", "Email": "E-Mail", "Phone": "Telefon",
  "Website": "Website", "Message": "Nachricht", "Plan": "Paket",
  "Your name": "Ihr Name", "Your email": "Ihre E-Mail",
  "Your phone": "Ihre Telefonnummer", "Your website": "Ihre Website",
  "Talk to a specialist": "Mit einem Spezialisten sprechen",
  "Talk to a specialist.": "Sprechen Sie mit einem Spezialisten.",
  "Free callback, or chat now. A human replies.":
    "Kostenloser Rückruf oder jetzt chatten. Ein Mensch antwortet.",
  "Open support chat": "Support-Chat öffnen",
  "security for builders": "Sicherheit für Builder",
  "Ask about VIGILA on": "Fragen Sie nach VIGILA auf",
  "“What does VIGILA do?”": "„Was macht VIGILA?“",
  "Cybersecurity and GDPR, in plain English. Free scan first.":
    "Cybersicherheit und DSGVO, in klarer Sprache. Zuerst der kostenlose Scan.",
  "Scan": "Scan", "Service": "Leistung", "Company": "Unternehmen",
  "Legal": "Rechtliches", "SSH terminal": "SSH-Terminal",
  "GDPR fines": "DSGVO-Bußgelder", "Fine calculator": "Bußgeld-Rechner",
  "How it works": "So funktioniert es",
  "Privacy Policy": "Datenschutzerklärung",
  "Terms of Service": "Nutzungsbedingungen",
  "Cookie Policy": "Cookie-Richtlinie", "Licenses": "Lizenzen",
  "Legal documents": "Rechtliche Dokumente",
  "Passive checks on public data. Not a penetration test or legal advice.":
    "Passive Prüfungen öffentlicher Daten. Kein Penetrationstest und keine Rechtsberatung.",
  "Passive check on public data: not a penetration test and not legal advice.":
    "Passive Prüfung öffentlicher Daten: kein Penetrationstest und keine Rechtsberatung.",
  // Pricing
  "Audit & Fix": "Audit & Fix", "Shield": "Shield", "Guard": "Guard",
  "Sentinel": "Sentinel", "from €2,490": "ab 2.490 €",
  "€490/mo": "490 €/Monat", "€990/mo": "990 €/Monat",
  "€1,990/mo": "1.990 €/Monat", "excl. VAT": "zzgl. MwSt.",
  "Most popular": "Beliebteste Wahl", "per month": "pro Monat",
  "/month": "/Monat", "one-time": "einmalig",
  // GDPR / fines
  "GDPR": "DSGVO", "GDPR ceiling: €20M or 4% turnover":
    "DSGVO-Obergrenze: 20 Mio. € oder 4 % des Umsatzes",
  "DAYS TO 2 DEC 2027": "TAGE BIS 2. DEZ. 2027",
  // Cookie / consent
  "Accept": "Akzeptieren", "Reject": "Ablehnen",
  "Accept all": "Alle akzeptieren", "Essential only": "Nur essenzielle",
  // Chat
  "Support chat": "Support-Chat", "Type a message…": "Nachricht schreiben…",
  "Ask about the scan, pricing or GDPR…":
    "Fragen zum Scan, zu Preisen oder zur DSGVO…",
  // Misc labels
  "Learn more": "Mehr erfahren", "Read more": "Weiterlesen",
  "Get started": "Loslegen", "Start free scan": "Kostenlosen Scan starten",
  "Request a callback": "Rückruf anfragen",
  "Book a free call": "Kostenloses Gespräch buchen",
  "See pricing": "Preise ansehen", "View all": "Alle ansehen",
  "Source": "Quelle", "Sources": "Quellen", "Updated": "Aktualisiert",
  "Loading…": "Lädt…", "Error": "Fehler", "Done": "Fertig",
  "Required": "Pflichtfeld", "Optional": "Optional",
  "Language": "Sprache", "English": "English", "Deutsch": "Deutsch",
  // Static residual: strings the runtime queue cannot reach on its own
  // (aria-hidden decrypt labels, SVG chart labels, terminal output,
  // composed aria-labels' parts, scan categories) ship in code so DE
  // is complete on first paint, with no inference dependency.
  "01 · VIGILA LIVE DEFENCE": "01 · VIGILA LIVE-ABWEHR",
  "02 · VIGILA GDPR": "02 · VIGILA DSGVO",
  "03 · VIGILA FIX": "03 · VIGILA FIX",
  "06 · VIGILA BLOG · LIVE THREAT NEWS": "06 · VIGILA BLOG · LIVE-BEDROHUNGSNACHRICHTEN",
  "FINE CALCULATOR · ART. 83": "BUSSGELDRECHNER · ART. 83",
  "Exposed or encrypted?": "Exponiert oder verschlüsselt?",
  "Senior cover.": "Senior-Schutz.", "Clear prices.": "Klare Preise.",
  "Specialists,": "Spezialisten,", "not just a scanner.": "nicht nur ein Scanner.",
  "Your attack surface, mapped": "Ihre Angriffsfläche, abgebildet",
  "Console sections": "Bereiche der Konsole",
  "Finding detail": "Details zum Befund",
  "Who VIGILA is for": "Für wen VIGILA gedacht ist",
  "Attack scenarios in the SSH terminal": "Angriffsszenarien im SSH-Terminal",
  "Scanners that follow the malware": "Scanner, die der Malware folgen",
  "Cookies. We use technical cookies only. No trackers before your consent.":
    "Cookies. Wir verwenden nur technische Cookies. Keine Tracker vor Ihrer Einwilligung.",
  "We use technical cookies only. No trackers before your consent.":
    "Wir verwenden nur technische Cookies. Keine Tracker vor Ihrer Einwilligung.",
  "Details": "Details", "Overview": "Übersicht", "Headers": "Header",
  "Forms": "Formulare", "Monitoring": "Monitoring",
  "Reports": "Berichte", "Internet": "Internet", "Your data": "Ihre Daten",
  "every visitor": "jeder Besucher", "headers · TLS": "Header · TLS",
  "login · contact": "Login · Kontakt", "before consent": "vor Einwilligung",
  "session flags": "Session-Flags", "names · emails": "Namen · E-Mails",
  "THE FIX": "DIE LÖSUNG", "EXAMPLE MAP": "BEISPIELKARTE",
  "EXAMPLE OUTPUT": "BEISPIELAUSGABE",
  "EXAMPLE OUTPUT — YOUR SCAN RUNS FREE ABOVE": "BEISPIELAUSGABE — IHR SCAN LÄUFT KOSTENLOS OBEN",
  "EXAMPLE REPORT — YOURSITE.COM": "BEISPIELBERICHT — IHRESITE.DE",
  "EXAMPLE SCAN MAP": "BEISPIEL-SCAN-KARTE",
  "EXAMPLE SCAN · SHARE OF RISK": "BEISPIEL-SCAN · RISIKOANTEIL",
  "EXAMPLE TREND — YOUR REAL SCORE HISTORY STARTS WITH THE FREE SCAN ABOVE":
    "BEISPIEL-TREND — IHR ECHTER SCORE-VERLAUF BEGINNT MIT DEM KOSTENLOSEN SCAN OBEN",
  "EXAMPLE — RUN A SCAN FOR YOURS": "BEISPIEL — STARTEN SIE EINEN SCAN FÜR IHRE WEBSITE",
  "EXPOSED": "EXPONIERT", "SECURED BY VIGILA": "GESICHERT DURCH VIGILA",
  "SIMULATION": "SIMULATION", "AUTO-LOOP": "AUTO-SCHLEIFE",
  "DEFENCE LOG — DEMO": "ABWEHRPROTOKOLL — DEMO",
  "headers re-checked, CSP present": "Header erneut geprüft, CSP vorhanden",
  "new third-party script detected": "neues Drittanbieter-Skript erkannt",
  "tracker held before consent": "Tracker vor der Einwilligung zurückgehalten",
  "foreign script refused by CSP": "fremdes Skript von CSP abgelehnt",
  "login attempts above baseline": "Anmeldeversuche über dem Basiswert",
  "fake files renamed": "gefälschte Dateien umbenannt",
  "PAUSE WALL": "WAND PAUSIEREN", "RESUME WALL": "WAND FORTSETZEN",
  "SAFE LIMIT 60": "SICHERER GRENZWERT 60",
  "Safe limit (60)": "Sicherer Grenzwert (60)",
  "Current risk": "Aktuelles Risiko",
  "Forecast without fixes": "Prognose ohne Korrekturen",
  "Week 1": "Woche 1", "Week 2": "Woche 2", "Week 3": "Woche 3", "Week 4": "Woche 4",
  "Chart legend": "Diagrammlegende",
  "Trackers before consent": "Tracker vor der Einwilligung",
  "Missing CSP": "Fehlende CSP", "Insecure cookies": "Unsichere Cookies",
  "No privacy page": "Keine Datenschutzseite", "Other checks": "Weitere Prüfungen",
  "Mixed": "Gemischt", "EXAMPLE": "BEISPIEL", "· EXAMPLE": "· BEISPIEL",
  "· example": "· Beispiel", "· example finding": "· Beispiel-Befund",
  "· locked": "· gesperrt", "· YOUR SCAN": "· IHR SCAN",
  "· STALE, RETRYING": "· VERALTET, ERNEUTER VERSUCH",
  "· RESULT FROM THE LAST 60 SECONDS": "· ERGEBNIS DER LETZTEN 60 SEKUNDEN",
  "Encryption": "Verschlüsselung", "Delivery": "Auslieferung",
  "Cookies & sessions": "Cookies & Sitzungen", "Exposure": "Exposition",
  "Trackers & consent": "Tracker & Einwilligung",
  "DNS & email": "DNS & E-Mail", "Legal pages": "Rechtliche Seiten",
  "Forms & destinations": "Formulare & Ziele",
  "ok": "ok", "pass": "bestanden", "warn": "Warnung", "fail": "fehlgeschlagen",
  "Score": "Score", "Severity": "Schweregrad", "Category": "Kategorie",
  "Findings": "Befunde", "Example findings:": "Beispiel-Befunde:",
  "Example and locked findings": "Beispiel- und gesperrte Befunde",
  "MORE — LOCKED UNTIL YOUR CALL": "MEHR — GESPERRT BIS ZU IHREM ANRUF",
  "SCAN COMPLETE": "SCAN ABGESCHLOSSEN", "ELAPSED": "VERGANGEN",
  "EST.": "GESCH.", "STEP": "SCHRITT", "SECONDS": "SEKUNDEN",
  "PROBLEMS SURFACED SO FAR": "BISHER AUFGETAUCHTE PROBLEME",
  "Collecting findings…": "Befunde werden gesammelt…",
  "FULL ANALYSIS TAKES AT LEAST 30 SECONDS — SCORE AND COUNTS ARE REAL, DETAILS UNLOCK ON YOUR SPECIALIST CALL":
    "DIE VOLLSTÄNDIGE ANALYSE DAUERT MINDESTENS 30 SEKUNDEN — SCORE UND ZAHLEN SIND ECHT, DETAILS WERDEN IN IHREM SPEZIALISTENGESPRÄCH FREIGESCHALTET",
  "STILL WORKING — REAL SITE, REAL WAIT": "ARBEITET NOCH — ECHTE WEBSITE, ECHTE WARTEZEIT",
  "● LIVE SCAN — 45 CHECKS, STEP BY STEP": "● LIVE-SCAN — 45 PRÜFUNGEN, SCHRITT FÜR SCHRITT",
  "Close scan result": "Scan-Ergebnis schließen",
  "View summary": "Zusammenfassung ansehen",
  "Unlock full findings — specialist call": "Vollständige Ergebnisse freischalten — Gespräch mit einem Spezialisten",
  "Unlock — free call": "Freischalten — kostenloses Gespräch",
  "Book a specialist call — free": "Gespräch mit einem Spezialisten buchen — kostenlos",
  "Book a callback": "Rückruf buchen", "Book callback": "Rückruf vereinbaren",
  "Close callback form": "Rückrufformular schließen",
  "Close chat": "Chat schließen", "Close popup": "Popup schließen",
  "Send message": "Nachricht senden",
  "Write a message to support chat": "Schreiben Sie eine Nachricht an den Support-Chat",
  "Write here…": "Schreiben Sie hier…",
  "VIGILA support": "VIGILA Support", "VIGILA support chat": "VIGILA Support-Chat",
  "Hi — VIGILA support. Scan free first, then senior specialists fix. Ask me anything, or tap Free callback.":
    "Hallo — VIGILA Support. Scannen Sie zuerst kostenlos, dann beheben Senior-Spezialisten die Fehler. Fragen Sie mich alles oder tippen Sie auf „Kostenloser Rückruf“.",
  "Hi! Scan, fixes, prices, 2027 fines — or enter your domain at the top.":
    "Hallo! Scan, Behebungen, Preise, Bußgelder 2027 — oder geben Sie oben Ihre Domain ein.",
  "Scan, fixes, prices, GDPR, 2027 — ask away, or leave your email here.":
    "Scan, Behebungen, Preise, DSGVO, 2027 — fragen Sie einfach, oder hinterlassen Sie hier Ihre E-Mail.",
  "Tap Free callback at the top of this chat. A specialist calls you, at our expense.":
    "Tippen Sie oben in diesem Chat auf „Kostenloser Rückruf“. Ein Spezialist ruft Sie auf unsere Kosten an.",
  "How does it work?": "Wie funktioniert es?",
  "How much does it cost?": "Wie viel kostet es?",
  "Can you fix my site?": "Können Sie meine Website reparieren?",
  "What changes in 2027?": "Was ändert sich 2027?",
  "Full name *": "Vollständiger Name *", "Work email": "Geschäftliche E-Mail",
  "Work email *": "Geschäftliche E-Mail *", "Phone *": "Telefon *",
  "Phone (optional)": "Telefon (optional)", "Email (optional)": "E-Mail (optional)",
  "Message (optional)": "Nachricht (optional)",
  "Domain to protect": "Zu schützende Domain",
  "Enter a valid email address.": "Geben Sie eine gültige E-Mail-Adresse ein.",
  "Enter a valid phone number, including country code.":
    "Geben Sie eine gültige Telefonnummer mit Ländervorwahl ein.",
  "Enter your name so the specialist knows who to ask for.":
    "Geben Sie Ihren Namen ein, damit der Spezialist weiß, nach wem er fragen muss.",
  "We need your consent to call you about this request.":
    "Wir benötigen Ihre Einwilligung, um Sie zu dieser Anfrage anzurufen.",
  "We need your consent to contact you about this request.":
    "Wir benötigen Ihre Einwilligung, um Sie zu dieser Anfrage zu kontaktieren.",
  "Sending failed. Check your details and try again.":
    "Senden fehlgeschlagen. Prüfen Sie Ihre Angaben und versuchen Sie es erneut.",
  "Something went wrong. Try again.": "Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut.",
  "Request received": "Anfrage erhalten", "Callback booked": "Rückruf gebucht",
  "ENROLLMENT QUEUED": "REGISTRIERUNG IN WARTESCHLANGE",
  "Cadence": "Taktung", "Daily": "Täglich", "Weekly": "Wöchentlich",
  "Continuous": "Kontinuierlich", "Scope": "Umfang",
  "Scopes & cadence": "Prüfumfänge & Häufigkeit",
  "Domain vulnerabilities": "Schwachstellen der Domain",
  "GDPR specialist analysis": "Analyse durch DSGVO-Spezialisten",
  "Install the agent": "Agenten installieren",
  "Install the Agent": "Agenten installieren",
  "Install VIGILA Agent": "VIGILA Agent installieren",
  "Install on your domain": "Auf Ihrer Domain installieren",
  "VIGILA Agent": "VIGILA Agent", "VIGILA Agent.": "VIGILA Agent.",
  "VIGILA documentation": "VIGILA Dokumentation",
  "VIGILA plans and prices": "VIGILA Tarife und Preise",
  "Directory of VIGILA pages": "Verzeichnis der VIGILA-Seiten",
  "Filter news by category": "Nachrichten nach Kategorie filtern",
  "All news": "Alle Neuigkeiten", "More headlines": "Weitere Schlagzeilen",
  "Refresh news": "News aktualisieren",
  "Refresh news headlines": "News-Schlagzeilen aktualisieren",
  "Refreshing…": "Wird aktualisiert…",
  "Loading current headlines…": "Aktuelle Schlagzeilen werden geladen…",
  "LOADING HEADLINES…": "SCHLAGZEILEN WERDEN GELADEN…",
  "Headlines unavailable right now.": "Schlagzeilen sind derzeit nicht verfügbar.",
  "Read at source": "An der Quelle lesen", "Read at": "Lesen bei",
  "Official alerts": "Offizielle Warnmeldungen",
  "OFFICIAL ALERT": "OFFIZIELLE WARNMELDUNG",
  "Hacker & security": "Hacker & Sicherheit",
  "Threat brief": "Bedrohungsbericht",
  "Get the weekly threat brief": "Wöchentlichen Bedrohungsbericht erhalten",
  "Subscribe": "Abonnieren", "Subscribing…": "Wird abonniert…",
  "Weekly. No spam. Unsubscribe anytime.":
    "Wöchentlich. Kein Spam. Jederzeit abbestellbar.",
  "No spam. Unsubscribe anytime.": "Kein Spam. Sie können sich jederzeit abmelden.",
  "MOST CHOSEN": "AM HÄUFIGSTEN GEWÄHLT",
  "ONE-TIME": "EINMALIG", "per scan": "pro Scan",
  "one-time, excl. VAT": "einmalig, zzgl. MwSt.",
  "from €2,490 one-time": "ab 2.490 € einmalig",
  "€990/month · up to 3 sites": "990 €/Monat · bis zu 3 Websites",
  "Up to 3 sites, continuous monitoring": "Bis zu 3 Websites, kontinuierliche Überwachung",
  "Up to 10 sites / custom scope": "Bis zu 10 Websites / individueller Umfang",
  "1 site, continuous monitoring": "1 Website, kontinuierliche Überwachung",
  "See plans": "Tarife ansehen", "View pricing →": "Preise ansehen →",
  "Run free scan": "Kostenlosen Scan starten",
  "Run free scan →": "Kostenlosen Scan starten →",
  "Scan free": "Kostenlos scannen", "Free scan →": "Kostenloser Scan →",
  "Check my exposure free": "Mein Risiko kostenlos prüfen",
  "Map my real site — free scan": "Meine echte Website kartieren — kostenloser Scan",
  "45 checks": "45 Prüfungen", "Checks": "Prüfungen",
  "Quickstart": "Schnellstart", "Reference": "Referenz",
  "The 45 checks": "Die 45 Prüfungen",
  "The 45 checks by area": "Die 45 Prüfungen nach Bereich",
  "GDPR checklist": "DSGVO-Checkliste",
  "Severity & fix queue": "Schweregrad & Behebungsreihenfolge",
  "Severity levels and fix order": "Schweregradstufen und Behebungsreihenfolge",
  "Frequently asked questions": "Häufig gestellte Fragen",
  "Questions, answered.": "Fragen, beantwortet.",
  "What is VIGILA?": "Was ist VIGILA?",
  "How much does VIGILA cost?": "Was kostet VIGILA?",
  "What GDPR fines can a website face?": "Welche DSGVO-Bußgelder drohen einer Website?",
  "Report a vulnerability": "Schwachstelle melden",
  "Privacy & legal": "Datenschutz & Rechtliches",
  "Pricing & Contracts": "Preise & Verträge",
  "Wrap lines": "Zeilen umbrechen", "Disable line wrapping": "Zeilenumbruch deaktivieren",
  "Replay": "Erneut abspielen", "Reset": "Zurücksetzen", "Retry": "Erneut versuchen",
  "Retrying…": "Erneuter Versuch…", "Previous": "Zurück",
  "Open page": "Seite öffnen", "Section": "Abschnitt",
  "terminal — example output": "Terminal — Beispielausgabe",
  "terminal — install request": "Terminal — Installationsanfrage",
  "vigila — agent terminal": "vigila — Agenten-Terminal",
  "VIGILA agent terminal output": "Ausgabe des VIGILA-Agenten-Terminals",
  "Quick agent commands": "Schnelle Agentenbefehle",
  "Copy agent install command": "Installationsbefehl für den Agenten kopieren",
  "Copy example report finding": "Beispielbefund aus dem Bericht kopieren",
  "Copied ✓": "Kopiert ✓",
  "scan <domain>      intercept every flaw: score, problems by severity and category":
    "scan <domain>      jede Schwachstelle abfangen: Score, Probleme nach Schweregrad und Kategorie",
  "gdpr <domain>      GDPR specialist view: Art. 13 policy content, consent":
    "gdpr <domain>      DSGVO-Fachansicht: Art. 13 Richtlinieninhalt, Einwilligung",
  "headers <domain>   encryption + security headers view":
    "headers <domain>   Ansicht zu Verschlüsselung + Sicherheitsheadern",
  "dns <domain>       SPF · DMARC · MX · CAA · dangling CNAME view":
    "dns <domain>       Ansicht zu SPF · DMARC · MX · CAA · verwaisten CNAMEs",
  "install <domain>   install the agent on your domain (authorized enrollment)":
    "install <domain>   den Agenten auf Ihrer Domain installieren (autorisierte Registrierung)",
  "report             download the last scan summary as JSON":
    "report             letzte Scan-Zusammenfassung als JSON herunterladen",
  "version · clear · help": "version · clear · help",
  "vigila: no scan yet — run `scan yoursite.com` first.":
    "vigila: noch kein Scan — führen Sie zuerst `scan ihrefirma.de` aus.",
  "vigila: there is no downloadable file — by design.":
    "vigila: Es gibt keine herunterladbare Datei — so ist es vorgesehen.",
  "usage: vigila install <domain>   (example: vigila install yoursite.com)":
    "Verwendung: vigila install <domain>   (Beispiel: vigila install ihrefirma.de)",
  "type `install yoursite.com` to put the agent on this domain · `report` for the summary JSON":
    "Geben Sie `install ihrefirma.de` ein, um den Agenten auf dieser Domain zu installieren · `report` für die Zusammenfassung als JSON",
  "Try: scan yoursite.com — then install yoursite.com":
    "Versuchen Sie: scan ihrefirma.de — dann install ihrefirma.de",
  "VIGILA AGENT 1.0.0 — live preview, real scanner. Type `help`.":
    "VIGILA AGENT 1.0.0 — Live-Vorschau, echter Scanner. Geben Sie `help` ein.",
  "VIGILA AGENT — EXAMPLE OUTPUT": "VIGILA AGENT — BEISPIELAUSGABE",
  "VIGILA AGENT — GDPR SPECIALIST": "VIGILA AGENT — DSGVO-SPEZIALIST",
  "vigila agent — GDPR specialist + domain vulnerability analysis (45 passive checks)":
    "vigila agent — DSGVO-Spezialist + Analyse der Domain-Schwachstellen (45 passive Prüfungen)",
  "vigila-agent 1.0.0 · 45 checks · installed per authorized domain · not a public download":
    "vigila-agent 1.0.0 · 45 Prüfungen · pro autorisierter Domain installiert · kein öffentlicher Download",
  "> resolving host, validating public address …":
    "> Host wird aufgelöst, öffentliche Adresse wird validiert …",
  "scanning…": "Scan läuft…", "scan failed": "Scan fehlgeschlagen",
  "scan failed, try again": "Scan fehlgeschlagen, bitte erneut versuchen",
  "queued for specialist provisioning": "in Warteschlange für die Bereitstellung durch einen Spezialisten",
  "— next steps:": "— nächste Schritte:",
  "— the agent activates after authorization verification, not instantly.":
    "— der Agent wird nach der Autorisierungsprüfung aktiviert, nicht sofort.",
  "✓ CLOSED WITH PROOF": "✓ MIT NACHWEIS GESCHLOSSEN",
  "WITH VIGILA": "MIT VIGILA", "WITHOUT VIGILA": "OHNE VIGILA",
  "With VIGILA": "Mit VIGILA", "Without VIGILA": "Ohne VIGILA",
  "DAY 0": "TAG 0", "DAY 1": "TAG 1", "DAY 2": "TAG 2", "DAY 4": "TAG 4",
  "DAY 9": "TAG 9", "DAY 47": "TAG 47", "DAY 96": "TAG 96", "DAY 212": "TAG 212",
  "DAYS": "TAGE", "HOUR 2": "STUNDE 2", "MIN 0": "MIN 0",
  "Final step": "Letzter Schritt",
  "RED HAT": "RED HAT", "RANSOMWARE": "RANSOMWARE", "PHISHING": "PHISHING",
  "The attacker you never see.": "Der Angreifer, den Sie nie sehen.",
  "Files locked. Clock running.": "Dateien gesperrt. Die Uhr läuft.",
  "One click hands over the keys.": "Ein Klick übergibt die Schlüssel.",
  "Data minimisation": "Datenminimierung",
  "Marketing consent": "Marketing-Einwilligung",
  "Marketing consent kept separate": "Marketing-Einwilligung wird getrennt eingeholt",
  "Marketing consent pre-ticked": "Marketing-Einwilligung vorangekreuzt",
  "Transfers abroad": "Datenübermittlungen ins Ausland",
  "Controller identity": "Identität des Verantwortlichen",
  "Rights contact": "Kontakt für Betroffenenrechte",
  "Cookie inventory": "Cookie-Inventar",
  "Consent quality": "Einwilligungsqualität",
  "€10M or 2%": "10 Mio. € oder 2 %",
  "€20M or 4%": "20 Mio. € oder 4 %",
  "€20M or 4% turnover": "20 Mio. € oder 4 % des Umsatzes",
  "or 2% of worldwide turnover": "oder 2 % des weltweiten Umsatzes",
  "or 4% of worldwide turnover": "oder 4 % des weltweiten Umsatzes",
  "or 4% turnover": "oder 4 % des Umsatzes",
  "the % wins": "der Prozentwert ist maßgeblich",
  "the fixed cap wins": "der Festbetrag ist maßgeblich",
  "fixed ,": "Festbetrag ,",
  "0.1% of ceiling": "0,1 % der Obergrenze",
  "1% of ceiling": "1 % der Obergrenze",
  "10% of ceiling": "10 % der Obergrenze",
  "Under 0.1%": "Unter 0,1 %",
  "Light scenario": "Leichtes Szenario",
  "Serious scenario": "Ernstes Szenario",
  "Severe scenario": "Schwerwiegendes Szenario",
  "Statutory ceiling": "Gesetzliche Obergrenze",
  "Cost of waiting": "Kosten des Wartens",
  "Cost of acting now": "Kosten für sofortiges Handeln",
  "What is wrong today?": "Was läuft heute falsch?",
  "If you wait before fixing": "Wenn Sie mit der Behebung warten",
  "1 WEEK": "1 WOCHE", "1 YEAR UNPROTECTED": "1 JAHR UNGESCHÜTZT",
  "Worldwide annual turnover (€)": "Weltweiter Jahresumsatz (€)",
  "Worldwide turnover slider": "Schieberegler für weltweiten Umsatz",
  "Turnover presets": "Umsatz-Voreinstellungen",
  "Enter the domain to install the agent on, for example yourcompany.com.":
    "Geben Sie die Domain ein, auf der der Agent installiert werden soll, zum Beispiel ihrefirma.de.",
  "Enter a valid public domain you own or are authorized to audit, for example yourcompany.com.":
    "Geben Sie eine gültige öffentliche Domain ein, die Ihnen gehört oder die Sie prüfen dürfen, zum Beispiel ihrefirma.de.",
  "Enter a valid public domain, for example yourcompany.com (no IP addresses or local network names).":
    "Geben Sie eine gültige öffentliche Domain ein, zum Beispiel ihrefirma.de (keine IP-Adressen oder lokalen Netzwerknamen).",
  "Example scan map: internet traffic reaches yoursite.com, then forms, trackers and cookies, then your data. Eight findings, three critical.":
    "Beispiel-Scan-Karte: Internetverkehr erreicht ihrefirma.de, dann Formulare, Tracker und Cookies, dann Ihre Daten. Acht Befunde, drei kritisch.",
  "VIGILA agent command — try: scan yoursite.com, gdpr yoursite.com, install yoursite.com, help":
    "VIGILA-Agentenbefehl — versuchen Sie: scan ihrefirma.de, gdpr ihrefirma.de, install ihrefirma.de, help",
  "yoursite.com — headers & TLS": "ihrefirma.de — Header & TLS",
  "yoursite.com": "ihrefirma.de",
  "How VIGILA works": "So funktioniert VIGILA",
  "Plans": "Tarife",
  "[SCAN] 45 passive checks — headers, cookies, trackers, DNS": "[SCAN] 45 passive Prüfungen — Header, Cookies, Tracker, DNS",
  "tracker loads before consent": "Tracker lädt vor der Einwilligung",
  "score example only · full findings unlock on the call": "Punktzahl nur als Beispiel · vollständige Befunde im Gespräch",
  "# Not a public download. Authorization is verified first,": "# Kein öffentlicher Download. Zuerst wird die Berechtigung geprüft,",
  "# then a specialist provisions the agent for your domain.": "# dann richtet ein Spezialist den Agenten für Ihre Domain ein.",
  "status queued → verifying → installing → active": "Status: wartend → Prüfung → Installation → aktiv",
  "[WARN] tracker loads before consent": "[WARNUNG] Tracker lädt vor der Einwilligung",
  "[WARN] Content-Security-Policy missing": "[WARNUNG] Content-Security-Policy fehlt",
  "score  example only · full findings unlock on the call": "Punktzahl  nur Beispiel · vollständige Befunde im Gespräch",
};

const GERMAN_VALUES = new Set(Object.values(DICT));

/* Composed strings (counts, domains, aria-label templates) that no
 * dictionary key can match exactly. Applied before any server fetch,
 * so they are German on first paint and personal values (the scanned
 * domain) never leave the page. */
const PATTERNS: Array<[
RegExp, (...m: string[]) => string]> = [
  [/^Quickstart — link to this heading$/, () => "Schnellstart — Link zu dieser Überschrift"],
  [/^How VIGILA works — link to this heading$/, () => "So funktioniert VIGILA — Link zu dieser Überschrift"],
  [/^Install the Agent — link to this heading$/, () => "Agent installieren — Link zu dieser Überschrift"],
  [/^Scopes & cadence — link to this heading$/, () => "Umfang & Taktung — Link zu dieser Überschrift"],
  [/^The 45 checks — link to this heading$/, () => "Die 45 Prüfungen — Link zu dieser Überschrift"],
  [/^Severity & fix queue — link to this heading$/, () => "Schweregrad & Fix-Warteschlange — Link zu dieser Überschrift"],
  [/^GDPR checklist — link to this heading$/, () => "DSGVO-Checkliste — Link zu dieser Überschrift"],
  [/^Plans — link to this heading$/, () => "Tarife — Link zu dieser Überschrift"],
  [/^terminal — example output — example$/, () => "Terminal — Beispielausgabe — Beispiel"],
  [/^terminal — install request — example$/, () => "Terminal — Installationsanfrage — Beispiel"],
  [/^Copy terminal — example output$/, () => "Terminal kopieren — Beispielausgabe"],
  [/^Copy terminal — install request$/, () => "Terminal kopieren — Installationsanfrage"],
  [/^Copy (.+) — Beispiel$/, (a) => `${a} kopieren — Beispiel`],
  [/^Copy terminal — (.+)$/, (a) => `Terminal kopieren — ${a}`],
  [/^terminal — example output — (.+)$/, (a) => `Terminal — Beispielausgabe — ${a}`],
  [/^terminal — install request — (.+)$/, (a) => `Terminal — Installationsanfrage — ${a}`],
  [/^(\d+) findings · (\d+) critical$/, (a, b) => `${a} Befunde · ${b} kritisch`],
  [/^(\d+) findings$/, (a) => `${a} Befunde`],
  [/^(\d+) problems?$/, (a) => `${a} ${a === "1" ? "Problem" : "Probleme"}`],
  [/^(\d+) DAYS TO 2 DEC 2027$/, (a) => `${a} TAGE BIS 2. DEZ. 2027`],
  [/^(\d+) days$/, (a) => `${a} Tage`],
  [/^(\d+)s ago$/, (a) => `vor ${a}s`],
  [/^(\d+)m ago$/, (a) => `vor ${a} Min.`],
  [/^(\d+)h ago$/, (a) => `vor ${a} Std.`],
  [/^(\d+)d ago$/, (a) => `vor ${a} ${a === "1" ? "Tag" : "Tagen"}`],
  [/^(\d+)m ago · (.+)$/, (a, b) => `vor ${a} Min. · ${b}`],
  [/^(\d+)h ago · (.+)$/, (a, b) => `vor ${a} Std. · ${b}`],
  [/^(\d+)d ago · (.+)$/, (a, b) => `vor ${a} ${a === "1" ? "Tag" : "Tagen"} · ${b}`],
  [/^(\d+(?:[.,]\d+)?)% · score forming$/, (a) => `${a.replace(".", ",")} % · Bewertung wird erstellt`],
  [/^(.+) node — show finding detail$/, (a) => `${DICT[a] ?? a}-Knoten — Details zum Befund anzeigen`],
  [/^(Docs|Agent|Services|Pricing|Blog|About|Contact|Directory) page$/,
    (a) => `${DICT[a] ?? a}-Seite`],
  [/^Free scan — VIGILA checks (integrations with|sites built with) (.+)$/,
    (a, b) => `Kostenloser Scan — VIGILA prüft ${a === "integrations with" ? "Integrationen mit" : "Websites, erstellt mit"} ${b}`],
  [/^Week (\d+): (.+), risk index (\d+) of 100$/,
    (a, b, c) => `Woche ${a}: ${DICT[b] ?? b}, Risikoindex ${c} von 100`],
  [/^Read original at (.+?): (.+)$/, (a, b) => `Original lesen bei ${a}: ${b}`],
  [/^Open brief: (.+)$/, (a) => `Kurzmeldung öffnen: ${a}`],
  [/^(.+) — read the latest threat news$/, (a) => `${a} — aktuelle Bedrohungsnachrichten lesen`],
  [/^Replay typing of (.+)$/, (a) => `Tippen von ${a} erneut abspielen`],
  [/^(.+) — example output$/, (a) => `${a} — Beispielausgabe`],
  [/^(.+) — example$/, (a) => `${a} — Beispiel`],
  [/^(.+) — link to this heading$/, (a) => `${a} — Link zu dieser Überschrift`],
  [/^Scanning (.+), about (\d+) percent, ([\d.]+) seconds elapsed$/,
    (a, b, c) => `Scan von ${a}, etwa ${b} Prozent, ${c.replace(".", ",")} Sekunden vergangen`],
  [/^(\d+) intensive checks running$/, (a) => `${a} intensive Prüfungen laufen`],
  [/^(\d+) problems surfaced so far$/, (a) => `${a} Probleme bisher aufgetaucht`],
  [/^Security score (\d+) out of 100$/, (a) => `Sicherheits-Score ${a} von 100`],
  [/^Problems by severity: (\d+) critical, (\d+) high, (\d+) medium, (\d+) low, (\d+) passing$/,
    (a, b, c, d, e) => `Probleme nach Schweregrad: ${a} kritisch, ${b} hoch, ${c} mittel, ${d} niedrig, ${e} bestanden`],
  [/^Problems by severity: (\d+) critical, (\d+) high, (\d+) medium, (\d+) low$/,
    (a, b, c, d) => `Probleme nach Schweregrad: ${a} kritisch, ${b} hoch, ${c} mittel, ${d} niedrig`],
  [/^Locked (critical|high|medium|low) finding in (.+)$/,
    (a, b) => `Gesperrter Befund (${DICT[a] ?? a}) in ${DICT[b] ?? b}`],
  [/^Scan result for (.+): score (\d+) out of 100, (\d+) problems$/,
    (a, b, c) => `Scan-Ergebnis für ${a}: Score ${b} von 100, ${c} Probleme`],
  [/^Simulated SSH terminal: (.+)\. Running$/,
    (a) => `Simuliertes SSH-Terminal: ${a}. Läuft`],
  [/^Radar chart, percent of checks passing by area\. (.+)$/,
    (a) => `Radardiagramm, Prozent bestandener Prüfungen nach Bereich. ${a
      .replace(/before (\d+) percent/g, "vorher $1 Prozent")
      .replace(/after-fix example target (\d+) percent/g, "Beispielziel nach Behebung $1 Prozent")}`],
  [/^Example score trend over (\d+) days, rising from (\d+) percent to (\d+) percent after fixes\. Example data, not a real client\.$/,
    (a, b, c) => `Beispiel-Score-Trend über ${a} Tage, steigend von ${b} Prozent auf ${c} Prozent nach Behebungen. Beispieldaten, kein echter Kunde.`],
  [/^Example scan breakdown of 8 findings: trackers before consent ([\d.]+) percent, missing CSP ([\d.]+), insecure cookies ([\d.]+), no privacy page ([\d.]+), forms ([\d.]+), other checks ([\d.]+)\.$/,
    (...m) => `Beispielhafte Scan-Aufschlüsselung von 8 Befunden: Tracker vor Einwilligung ${m[0]} Prozent, fehlende CSP ${m[1]}, unsichere Cookies ${m[2]}, keine Datenschutzseite ${m[3]}, Formulare ${m[4]}, andere Prüfungen ${m[5]}.`],
  [/^Example projection chart: risk index rises from (\d+) in week 1 to (\d+) in week 3, then forecast without fixes reaches (\d+) in week 4, above the safe limit of (\d+)\.$/,
    (a, b, c, d) => `Beispielhaftes Prognosediagramm: Der Risikoindex steigt von ${a} in Woche 1 auf ${b} in Woche 3, dann erreicht die Prognose ohne Behebungen ${c} in Woche 4, über dem sicheren Grenzwert von ${d}.`],
  [/^Ask about VIGILA on (.+)$/, (a) => `Fragen Sie nach VIGILA auf ${a}`],
  [/^Ask about VIGILA on Gemini \(copies the prompt: What does VIGILA do\?\)$/,
    () => "Fragen Sie Gemini zu VIGILA (kopiert den Prompt: Was macht VIGILA?)"],
  [/^Back to: “(.+)”$/, (a) => `Zurück zu: „${a}“`],
  [/^Checked on (.+)$/, (a) => `Geprüft am ${a}`],
  [/^Intensive scan of (.+)$/, (a) => `Intensiver Scan von ${a}`],
  [/^Free callback requested\. Topic: (.+)$/, (a) => `Kostenloser Rückruf angefordert. Thema: ${a}`],
  [/^Registered for (.+)$/, (a) => `Registriert für ${a}`],
  [/^€([\d,]+)\/month$/, (a) => `${a.replace(/,/g, ".")} €/Monat`],
  [/^€([\d,]+)\/year$/, (a) => `${a.replace(/,/g, ".")} €/Jahr`],
  [/^from €([\d,]+)$/, (a) => `ab ${a.replace(/,/g, ".")} €`],
];

function patternTranslate(s: string): string | null {
  for (const [re, fn] of PATTERNS) {
    const m = s.match(re);
    if (m) return fn(...m.slice(1));
  }
  return null;
}

function loadCache(): Map<string, string> {
  const map = new Map<string, string>();
  try {
    const raw = localStorage.getItem("vigila-de-cache-v2");
    if (raw) {
      const obj = JSON.parse(raw) as Record<string, string>;
      for (const [k, v] of Object.entries(obj)) {
        if (typeof v === "string" && v) map.set(k, v);
      }
    }
  } catch { /* ignore */ }
  // Shipped dictionary always wins over anything learned at runtime.
  for (const [k, v] of Object.entries(DICT)) map.set(k, v);
  return map;
}

function saveCache(map: Map<string, string>) {
  try {
    const obj: Record<string, string> = {};
    let n = 0;
    for (const [k, v] of map) {
      if (DICT[k] === v) continue;
      obj[k] = v;
      if (++n >= 4000) break;
    }
    localStorage.setItem("vigila-de-cache-v2", JSON.stringify(obj));
  } catch { /* ignore */ }
}

/** Strings that must never be sent for translation: commands, code,
 * ASCII art, domains, emails, glyph scrambles, already-German text.
 * Exact dictionary/pattern hits are applied before this check. */
function translatable(raw: string): string | null {
  const s = raw.trim();
  if (s.length < 2) return null;
  if (!/[A-Za-z]/.test(s)) return null;
  if (/[█▙▟▝▘▗▖▄▀▌▐]/.test(s)) return null;
  if (GERMAN_VALUES.has(s)) return null;
  if (/[äöüßÄÖÜ]/.test(s) && !DICT[s]) return null;
  if (s.includes("@")) return null; // emails / personal text never leave the page
  if (/\b[\w-]+\.(com|de|net|org|io|eu|it|co|app|dev|online|fun|info|biz|me|at|ch|fr|es|nl|be|pl|uk)\b/i.test(s)) return null;
  if (/^\$/.test(s) || s.includes(":~$") || s.includes("vigila@")) return null;
  if (/^(ssh|grep|curl|wget|npm|bun|npx|sudo|cd|ls|cat)\s/.test(s)) return null;
  if (s.includes(" --") || s.includes("/etc/")) return null;
  if (!/\s/.test(s) && /^[\w.-]+\.[a-z]{2,}(\/\S*)?$/i.test(s)) return null;
  if (/^[\d\s.,€$%+\-/:~()]+$/.test(s)) return null;
  const letters = (s.match(/[A-Za-z]/g) ?? []).length;
  if (letters / s.length < 0.45) return null;
  return s;
}

function splitLong(s: string): string[] {
  if (s.length <= 900) return [s];
  const parts: string[] = [];
  let cur = "";
  for (const sentence of s.split(/(?<=[.!?])\s+/)) {
    if (cur && cur.length + sentence.length > 850) { parts.push(cur); cur = sentence; }
    else cur = cur ? `${cur} ${sentence}` : sentence;
  }
  if (cur) parts.push(cur);
  return parts;
}

const ATTRS = ["placeholder", "aria-label", "title", "alt"] as const;

export function startGermanTranslator(onBusy: (busy: boolean) => void): () => void {
  const cache = loadCache();
  const failed = new Set<string>();
  const pending = new Set<string>();
  const textRecs = new WeakMap<Text, { orig: string; de: string }>();
  const attrRecs = new WeakMap<Element, Map<string, { orig: string; de: string }>>();
  const trackedTexts = new Set<WeakRef<Text>>();
  const trackedEls = new Set<WeakRef<Element>>();
  let applying = false;
  let fetching = false;
  let stopped = false;
  let scanTimer: number | null = null;

  const attempts = new Map<string, number>();

  /* Zones: "skip" never touched (scripts, user chat text, language
   * switcher); "exact" only dictionary/pattern hits, never sent to
   * the server (terminal output, code, SVG chart labels, aria-hidden
   * decrypt labels — commands and scrambles stay untouched because
   * they have no dictionary entry); "full" everything else. */
  const zoneOf = (node: Node): "skip" | "exact" | "full" => {
    let el: Element | null = node instanceof Element ? node : node.parentElement;
    let exact = false;
    while (el) {
      const tag = el.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "TEXTAREA" || tag === "CANVAS") return "skip";
      if (el.hasAttribute("data-no-translate")) return "skip";
      if (tag === "CODE" || tag === "PRE" || tag === "SVG" ||
          el.getAttribute("aria-hidden") === "true" ||
          el.classList?.contains("ssh-screen")) exact = true;
      el = el.parentElement;
    }
    return exact ? "exact" : "full";
  };

  const resolve = (raw: string, zone: "exact" | "full"): string | null => {
    const core = raw.trim();
    if (core.length < 2) return null;
    const hit = cache.get(core) ?? patternTranslate(core);
    if (hit) return hit === core ? null : hit;
    // Code/terminal blocks are one text node with newline-joined
    // lines: translate line by line from the dictionary only, so
    // commands stay untouched and authored output lines turn German.
    if (zone === "exact" && core.includes("\n")) {
      let changed = false;
      const lines = core.split("\n").map((line) => {
        const t = line.trim();
        const lh = cache.get(t) ?? patternTranslate(t);
        if (lh && lh !== t) { changed = true; return line.replace(t, lh); }
        return line;
      });
      if (changed) return lines.join("\n");
    }
    if (zone === "full" && translatable(core) && !failed.has(core)) pending.add(core);
    return null;
  };

  const scan = () => {
    if (stopped) return;
    applying = true;
    try {
      for (const attr of ATTRS) {
        document.querySelectorAll(`[${attr}]`).forEach((el) => {
          const zone = zoneOf(el);
          if (zone === "skip") return;
          const value = el.getAttribute(attr) ?? "";
          let recs = attrRecs.get(el);
          const rec = recs?.get(attr);
          if (rec && value === rec.de) return;
          const de = resolve(value, zone);
          if (de) {
            if (!recs) { recs = new Map(); attrRecs.set(el, recs); }
            recs.set(attr, { orig: value, de });
            trackedEls.add(new WeakRef(el));
            el.setAttribute(attr, de);
          }
        });
      }
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode() as Text | null;
      while (node) {
        const rec = textRecs.get(node);
        if (!rec || node.data !== rec.de) {
          const zone = zoneOf(node);
          if (zone !== "skip") {
            const de = resolve(node.data, zone);
            if (de) {
              const lead = node.data.match(/^\s*/)?.[0] ?? "";
              const trail = node.data.match(/\s*$/)?.[0] ?? "";
              const full = `${lead}${de}${trail}`;
              textRecs.set(node, { orig: node.data, de: full });
              trackedTexts.add(new WeakRef(node));
              node.data = full;
            }
          }
        }
        node = walker.nextNode() as Text | null;
      }
    } finally {
      applying = false;
    }
    void fetchPending();
  };

  const fetchBatch = async (batch: string[]): Promise<void> => {
    const units: string[] = [];
    const owners: Array<{ whole: string; parts: number }> = [];
    for (const s of batch) {
      const parts = splitLong(s);
      owners.push({ whole: s, parts: parts.length });
      units.push(...parts);
    }
    const translations: string[] = [];
    for (let i = 0; i < units.length; i += 30) {
      const chunk = units.slice(i, i + 30);
      const res = await api.translateTexts({ texts: chunk });
      translations.push(...res.translations);
    }
    let idx = 0;
    let learned = false;
    for (const owner of owners) {
      const parts = translations.slice(idx, idx + owner.parts);
      idx += owner.parts;
      const joined = parts.join(" ").trim();
      if (joined && joined !== owner.whole) {
        cache.set(owner.whole, joined);
        learned = true;
      } else {
        // Inference miss: retry once in a later round, then give up
        // for this session (English stays, page stays usable).
        const n = (attempts.get(owner.whole) ?? 0) + 1;
        attempts.set(owner.whole, n);
        if (n < 2) pending.add(owner.whole);
        else failed.add(owner.whole);
      }
    }
    if (learned) saveCache(cache);
  };

  const fetchPending = async () => {
    if (fetching || stopped || pending.size === 0) return;
    fetching = true;
    onBusy(true);
    try {
      while (pending.size > 0 && !stopped) {
        const batches: string[][] = [];
        while (pending.size > 0 && batches.length < 3) {
          const batch = [...pending].slice(0, 30);
          batch.forEach((s) => pending.delete(s));
          batches.push(batch);
        }
        const results = await Promise.allSettled(batches.map(fetchBatch));
        results.forEach((r, i) => {
          if (r.status === "rejected") {
            // Whole batch failed (network/server): requeue once.
            for (const s of batches[i] ?? []) {
              const n = (attempts.get(s) ?? 0) + 1;
              attempts.set(s, n);
              if (n < 2) pending.add(s);
              else failed.add(s);
            }
          }
        });
        scan();
      }
    } finally {
      fetching = false;
      onBusy(false);
    }
  };

  const schedule = () => {
    if (scanTimer !== null) return;
    scanTimer = window.setTimeout(() => { scanTimer = null; scan(); }, 250);
  };

  const observer = new MutationObserver(() => { if (!applying) schedule(); });
  observer.observe(document.body, {
    childList: true, subtree: true, characterData: true,
    attributes: true, attributeFilter: [...ATTRS],
  });
  scan();

  return () => {
    stopped = true;
    observer.disconnect();
    if (scanTimer !== null) window.clearTimeout(scanTimer);
    applying = true;
    for (const ref of trackedTexts) {
      const node = ref.deref();
      if (!node) continue;
      const rec = textRecs.get(node);
      if (rec && node.data === rec.de) node.data = rec.orig;
    }
    for (const ref of trackedEls) {
      const el = ref.deref();
      if (!el) continue;
      const recs = attrRecs.get(el);
      recs?.forEach((rec, attr) => {
        if (el.getAttribute(attr) === rec.de) el.setAttribute(attr, rec.orig);
      });
    }
    applying = false;
    onBusy(false);
  };
}

/* German push-ad asset pack (DSGVO-Bußgelder + Scan), downloadable
 * from the footer. Honest claims only: 45 passive checks, DSGVO
 * ceiling 20 Mio. € / 4 % Umsatz, Audit & Fix ab 2.490 €,
 * Guard 990 €/Monat zzgl. MwSt. Landing opens in German. */
export const GERMAN_AD_PACK = `VIGILA — DEUTSCHE ANZEIGEN-TEXTE (Push / Display)
Landing: https://vigila-tols-verc.vercel.app/?lang=de
Stil: ASCII-Terminal, Schwarz #000000, Orange #ff6b00, OpenMono
============================================================

A1 · DSGVO-BUSSGELDER (Hauptvariante)
Titel:       DSGVO-Bußgeld: bis 20 Mio. € oder 4 % Umsatz
Text:        Ihre Website hat Schwachstellen, die Sie nicht sehen.
             45 passive Prüfungen. Kostenloser Scan, echtes Ergebnis.
CTA:         Kostenlos scannen
Bild:        Terminal, orange V-Flügel, "vigila@shield",
             Zeile: DSGVO-Obergrenze: 20 Mio. € oder 4 % Umsatz

A2 · DSGVO-BUSSGELDER (Behörden-Winkel)
Titel:       Sehen Sie jede Schwachstelle — bevor es die Behörde tut
Text:        Tracker, Cookies, fehlende Header: Wir finden sie,
             erklären sie und beheben sie. Scan zuerst kostenlos.
CTA:         Meine Website prüfen
Bild:        ASCII-Scan, [BLOCKED] / [WARN] Zeilen, Score /100

B1 · SCAN / SCORE
Titel:       Wie sicher ist Ihre Website? Score in ~30 Sekunden
Text:        45 passive Prüfungen, nichts wird installiert.
             Echter Score, echte Befunde — dann Fixes vom Senior-Team.
CTA:         Kostenloser Scan
Bild:        Terminal: $ vigila scan ihrefirma.de -> Score-Karte

B2 · KI-GEBAUTE WEBSITES
Titel:       Mit KI gebaut. Von Angreifern gefunden.
Text:        KI-Websites lassen oft Header, Cookies und Tracker offen.
             VIGILA prüft, erklärt und schließt die Lücken.
CTA:         Lücken finden
Bild:        Code-Fenster mit orange markierten Schwachstellen

C1 · FIXES / PREIS
Titel:       Audit & Fix ab 2.490 € — mit Vorher/Nachher-Nachweis
Text:        Wir beheben, was der Scan findet, und beweisen es.
             Guard-Monitoring 990 €/Monat zzgl. MwSt.
CTA:         Kostenlosen Rückruf sichern
Bild:        Vorher/Nachher-Score, Senior-Team, orange Akzente

------------------------------------------------------------
Regeln: keine erfundenen Kunden, Zahlen oder Garantien.
Passiver Scan öffentlicher Daten — kein Penetrationstest,
keine Rechtsberatung. Alle Preise zzgl. MwSt.
`;
