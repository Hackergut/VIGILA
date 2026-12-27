const OG_IMAGE = { url: "/vigila-og.jpg", width: 1200, height: 630, alt: "VIGILA — Free website security scan, senior fixes. Orange two-wing V logo on black." };
export function pageMeta({ title, description, path, image, imageAlt, type = "website" }) {
  const img = image ? { url: image, width: 1000, height: 562, alt: imageAlt || title } : OG_IMAGE;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: `${title} | VIGILA`, description, url: path, siteName: "VIGILA", locale: "en_GB", type, images: [img] },
    twitter: { card: "summary_large_image", title: `${title} | VIGILA`, description, images: [{ url: img.url, alt: img.alt }] },
  };
}
export { OG_IMAGE };
