# Asset provenance audit

Status: **open — maintainer evidence required before a public release**.

This inventory is based on the tracked file tree in the readiness branch. A filename or an existing repository licence is not proof that an image, font, logo or other third-party asset may be redistributed.

## Raster images with no provenance record found

The following files are tracked under `src/assets/images/` and currently have no adjacent source/author/licence metadata in the repository:

- `blog1.jpg`
- `blog1.png`
- `blog2.png`
- `blog3.png`
- `dashboard.jpg`
- `feature1.jpg` through `feature6.jpg`
- `featuresdiagonal.jpg`
- `testimonial1.png`
- `testimonial2.png`
- `testimonial3.png`

**Release gate:** identify the original source, copyright holder and redistribution terms for each image. If that cannot be evidenced, replace it with an original asset or remove it before the first Community release. Do not assume that a template download or a public URL grants redistribution rights.

## Brand logo components

The repository contains Astro logo components for Amazon, Dropbox, Netflix, Slack, Spotify and Stripe under `src/assets/logos/`.

These are third-party brand assets. Review their source and applicable brand/trademark guidelines, retain required attribution/notices, and avoid implying endorsement. The root MIT licence does not grant rights to third-party trademarks or logos.

## Fonts

- `public/fonts/OpenMono-OFL.txt`
- `space/assets/fonts/OFL.txt`

Both files contain SIL Open Font License 1.1 text and identify the font copyright holders. The tracked tree currently shows the licence texts but no obvious `.woff`, `.woff2`, `.ttf` or `.otf` font binaries. Verify whether the font files are fetched externally or generated elsewhere; retain the OFL notice with any redistributed font binaries and respect Reserved Font Names.

## Source-authored icons and code

The following components are present and should still receive a provenance review:
- `src/assets/icons/*.astro`
- `src/assets/logos/TailcastLogo.astro`

Check whether they are original VIGILA code or copied from a template/library. If derived, add the upstream source and compatible licence notice.

## Evidence required

For every non-original asset, record:
1. Path and asset description.
2. Original source URL or supplier.
3. Copyright holder/author.
4. Exact licence or written permission.
5. Attribution and trademark conditions.
6. Decision: keep, replace or remove.

No first Community release should be tagged while unresolved raster-image provenance or incompatible logo rights remain.
