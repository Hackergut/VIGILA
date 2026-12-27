# VIGILA — Launch Film 15s · 1080×1350 · 60fps

## Scelta: GSAP (non HyperFrames, non Remotion)

**GSAP** perché: un solo HTML, timeline seekabile frame-exact (`seek(t)` = quel frame, sempre identico), zero build, screen reali come immagini, capture deterministico a 60fps. HyperFrames aggiunge un layer di authoring che qui non serve; Remotion richiede React + build + render farm per lo stesso risultato. GSAP è vendorizzato in `assets/gsap.min.js` (niente CDN, funziona offline).

## File

- `index.html` — composizione (stage 1080×1350, scala a viewport)
- `assets/` — screen reali VIGILA (homepage, scan 45, GDPR), logo due ali esatto, GSAP
- `render.mjs` — capture frame-exact: `seek(f/60)` → screenshot → ffmpeg 60fps
- `vigila-launch-film-15s.mp4` — master renderizzato
- `stills/` — 5 still di look

## API

```js
window.seek(seconds)  // pausa + render esatto di quel frame
window.play()         // play da 0
window.DURATION       // 15
window.FPS            // 60
// oppure apri index.html?t=7.2 per quel frame fermo
```

Render: `node render.mjs` (900 frame). Numeri (45 check, score 66, anello) sono funzione pura del tempo: stesso `t`, stesso frame, in qualsiasi ordine di seek.

## Tabella secondo / vede / capisce

| Secondo | Vede | Capisce |
|---|---|---|
| 0.0–1.9 | Logo due ali che sbatte, VIGILA, "SEE EVERY FLAW." | Brand + promessa in 2 secondi |
| 1.9–5.0 | Homepage reale in 3D tilt, camera close sulla UI, cursore curvo, tap sulla CTA | È un prodotto vero, si usa così |
| 5.0–8.5 | Screen scan reale, beam che scansiona, contatore 0→45, chip, terminale | 45 controlli passivi, live |
| 8.5–11.3 | Anello score 0→66/100 Grade C, 18 problemi, 16 locked, 8 GDPR | Risultato misurato, non opinione |
| 11.3–13.0 | Screen GDPR reale, ATTACKER. REGULATOR. FIXED. | Rischio doppio, soluzione senior |
| 13.0–15.0 | Logo reveal cinematico, CTA "Check my site free", tap finale | Cosa fare adesso + dove |

## Motion rules applicate

- **Cursore**: mai linea retta — arco in due segmenti (sine.inOut → power2.out), rotazione che segue la curva, arrivo con decelerazione.
- **Tap**: squash del cursore (0.78) + ripple arancio + punch della UI/CTA, in quest'ordine, 90ms.
- **Camera close**: scale + translate con `transformOrigin` sul punto di interesse della UI reale (CTA 80%/60%, scan 30%/45%), tilt 3D che si raddrizza durante il push-in.
- **Kinetic type**: parole che salgono con overshoot `back.out`, mai fade piatto; slam GDPR con scala 1.14→1.
- **Hold leggibili**: ogni numero/parola chiave resta fermo ≥0.6s prima del taglio.
- **Phone readable**: a 1080 di larghezza, headline ≥96px (≈33px su telefono 375px), body ≥27px, numeri 238–250px. Niente testo piccolo da desktop: gli screen reali sono sfondo/prova, le parole che contano sono grandi sopra.
- Parole reali dal sito: "See every flaw before an attacker — or a regulator — does", 45 passive checks, 66/100 Grade C, GDPR fines plainly, Check my site free. Nessun numero inventato.
