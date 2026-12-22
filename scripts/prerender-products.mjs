import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PRODUCTS } from "../src/data/products.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");

const SITE_URL = (
  process.env.SITE_URL || "https://jp-packaging-website.patelrutvik7954.workers.dev"
).replace(/\/+$/, "");

const COMPANY = {
  name: "J P Packaging",
  tagline: "Wrapping the Future",
  phone: "+91 9429318206",
  phoneHref: "tel:+919429318206",
  email: "jppackaging21@gmail.com",
  gstNumber: "24AAVFJ6207F1Z9",
  address:
    "19/A, Shah Industrial Park-2, Lamdapura Road, Manjusar, Savali, Vadodara.",
  ogImage: `${SITE_URL}/og-preview.jpg`,
};

function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const SHARED_STYLES = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
    background: #171a14;
    color: #f4efe4;
    line-height: 1.65;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }
  a { color: inherit; text-decoration: none; }
  .site-header {
    border-bottom: 1px solid rgba(213, 164, 106, 0.22);
    background: rgba(16, 20, 15, 0.94);
    padding: 18px 6%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 16px;
  }
  .brand {
    display: inline-flex;
    align-items: center;
    gap: 12px;
  }
  .brand img { width: 40px; height: 40px; display: block; }
  .brand strong { display: block; font-size: 16px; letter-spacing: 1.2px; color: #f4efe4; }
  .brand span { display: block; font-size: 9.5px; font-weight: 700; letter-spacing: 2px; color: #d5a46a; }
  .header-nav { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; font-size: 13px; color: #c8c6bc; }
  .header-nav a:hover { color: #d5a46a; }
  .header-cta {
    background: #d5a46a;
    color: #171a14;
    font-weight: 800;
    padding: 9px 16px;
    border-radius: 5px;
    font-size: 12.5px;
  }
  .page-main {
    width: min(1160px, calc(100% - 32px));
    margin: 40px auto 64px;
    flex: 1;
  }
  .surface {
    background: #f5f2eb;
    color: #171a14;
    border-radius: 10px;
    padding: clamp(26px, 4vw, 52px);
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.38);
  }
  .breadcrumb {
    font-size: 12px;
    color: #6b675c;
    margin-bottom: 20px;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }
  .breadcrumb a { color: #0b2742; font-weight: 700; }
  .eyebrow {
    display: inline-block;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 2.2px;
    color: #7d5627;
    margin-bottom: 10px;
  }
  h1 {
    font-size: clamp(28px, 4.4vw, 46px);
    line-height: 1.1;
    color: #0b2742;
    letter-spacing: -0.8px;
    margin-bottom: 18px;
  }
  .lead {
    font-size: 16px;
    line-height: 1.78;
    color: #4a4c45;
    max-width: 720px;
    margin-bottom: 28px;
  }
  .hero-banner {
    width: 100%;
    max-height: 360px;
    object-fit: cover;
    border-radius: 8px;
    border: 1px solid #dfd8ca;
    margin-bottom: 28px;
    display: block;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 36px;
  }
  .btn-primary {
    background: #d5a46a;
    color: #171a14;
    font-weight: 800;
    padding: 13px 22px;
    border-radius: 5px;
    font-size: 13.5px;
  }
  .btn-secondary {
    background: #0b2742;
    color: #f4efe4;
    font-weight: 700;
    padding: 13px 22px;
    border-radius: 5px;
    font-size: 13.5px;
  }
  .spec-strip {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 16px;
    padding-top: 28px;
    border-top: 1px solid #dfd8ca;
    margin-bottom: 36px;
  }
  .spec-item strong { display: block; font-size: 10px; letter-spacing: 2px; color: #7d5627; margin-bottom: 6px; }
  .spec-item span { font-size: 14px; color: #0b2742; font-weight: 600; }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: 18px;
    margin-top: 20px;
  }
  .card {
    background: #ffffff;
    border: 1px solid #dfd8ca;
    border-top: 3px solid #0b2742;
    border-radius: 6px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .card-meta { font-size: 10px; font-weight: 800; letter-spacing: 1.8px; color: #7d5627; }
  .card h2, .card h3 { font-size: 18px; color: #0b2742; line-height: 1.3; }
  .card p { font-size: 13.5px; color: #595b53; flex: 1; }
  .card a.card-link { color: #7d5627; font-weight: 800; font-size: 12.5px; margin-top: 6px; }
  .site-footer {
    background: #0d161d;
    border-top: 1px solid rgba(213, 164, 106, 0.16);
    padding: 26px 6%;
    color: #9ea398;
    font-size: 12px;
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
  }
  .site-footer a { color: #d5a46a; }
`;

function renderLayout({ title, description, canonicalPath, ogType, imageAlt, jsonLd, body }) {
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  return `<!DOCTYPE html>
<html lang="en-IN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#171a14" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <meta name="geo.region" content="IN-GJ" />
    <meta name="geo.placename" content="Vadodara, Gujarat" />
    <link rel="canonical" href="${esc(canonicalUrl)}" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="apple-touch-icon" href="/og-preview.jpg" />
    <link rel="manifest" href="/site.webmanifest" />

    <meta property="og:type" content="${esc(ogType)}" />
    <meta property="og:locale" content="en_IN" />
    <meta property="og:site_name" content="${esc(COMPANY.name)}" />
    <meta property="og:url" content="${esc(canonicalUrl)}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:image" content="${esc(COMPANY.ogImage)}" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${esc(imageAlt || `${COMPANY.name} — Corrugated Packaging Solutions`)}" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(description)}" />
    <meta name="twitter:image" content="${esc(COMPANY.ogImage)}" />

    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
    <style>${SHARED_STYLES}</style>
  </head>
  <body>
    <header class="site-header">
      <a class="brand" href="/">
        <img src="/favicon.svg" alt="${esc(COMPANY.name)} emblem" />
        <div>
          <strong>J P PACKAGING</strong>
          <span>WRAPPING THE FUTURE</span>
        </div>
      </a>
      <nav class="header-nav" aria-label="Primary navigation">
        <a href="/">3D Showcase</a>
        <a href="/products/">All Products</a>
        <a href="/#contact" class="header-cta">Request Quote</a>
      </nav>
    </header>

    <main class="page-main">
      ${body}
    </main>

    <footer class="site-footer">
      <span>${new Date().getFullYear()} ${esc(COMPANY.name)}. ${esc(COMPANY.tagline)}. GSTIN: ${esc(COMPANY.gstNumber)}</span>
      <span><a href="${esc(COMPANY.phoneHref)}">${esc(COMPANY.phone)}</a> &middot; <a href="mailto:${esc(COMPANY.email)}">${esc(COMPANY.email)}</a></span>
    </footer>
  </body>
</html>
`;
}

const FACILITIES = [
  '52" Heavy-Duty Corrugation Machine',
  '55" Precision Paper Cutting Machine',
  "Pasting Machine for Efficient Assembly",
  "RS4 Type Combined Slotting & Rotary Machine",
  "Single Colour-Printing Machine",
  "Stitching Machines for Secure Fastening",
];

const STRUCTURED_ADDRESS = {
  "@type": "PostalAddress",
  streetAddress: "19/A, Shah Industrial Park-2, Lamdapura Road, Manjusar, Savali",
  addressLocality: "Vadodara",
  addressRegion: "Gujarat",
  addressCountry: "IN",
};

const FAQ_ITEMS = [
  {
    q: "Where is J P Packaging located?",
    a: "J P Packaging is located at 19/A, Shah Industrial Park-2, Lamdapura Road, Manjusar, Savali, Vadodara, Gujarat, India.",
  },
  {
    q: "What corrugated packaging products does J P Packaging manufacture?",
    a: "We manufacture Corrugated Rolls, 3-Ply & 5-Ply Corrugated Boxes, Die Cut Corrugated Boxes, Corrugated Boxes With Partitions, Corrugated Sheets, and Brown-White Corrugated Boxes.",
  },
  {
    q: "What machinery is used at J P Packaging?",
    a: 'Our plant operates a 52" heavy-duty corrugation machine, 55" paper cutting machine, pasting machine, RS4 combined slotting and rotary machine, single colour-printing machine, and stitching machines.',
  },
  {
    q: "How can I request a packaging quote?",
    a: "Submit your requirement via the enquiry form on our website, call +91 9429318206, or email jppackaging21@gmail.com (Mon - Sat, 9:00 AM - 6:30 PM).",
  },
];

// 1. Prerender /products/ index page
const productsIndexDir = path.join(distDir, "products");
fs.mkdirSync(productsIndexDir, { recursive: true });

const indexHtml = renderLayout({
  title: `Corrugated Packaging Products in Vadodara | ${COMPANY.name}`,
  description:
    "Explore six corrugated packaging formats from J P Packaging, Vadodara: rolls, RSC boxes, die-cut mailers, partition cartons, sheets & brown-white boxes.",
  canonicalPath: "/products/",
  ogType: "website",
  imageAlt: "J P Packaging corrugated boxes, rolls, die-cut mailers, and partition dividers",
  jsonLd: {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `Corrugated Packaging Products | ${COMPANY.name}`,
        url: `${SITE_URL}/products/`,
        inLanguage: "en-IN",
        description:
          "Complete range of corrugated packaging products manufactured by J P Packaging in Vadodara, Gujarat.",
        hasPart: PRODUCTS.map((p) => ({
          "@type": "Product",
          name: p.title,
          description: p.description,
          url: `${SITE_URL}/products/${p.slug}/`,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Products", item: `${SITE_URL}/products/` },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
    ],
  },
  body: `
    <div class="surface">
      <div class="breadcrumb">
        <a href="/">Home</a> <span>/</span> <span>Products</span>
      </div>
      <span class="eyebrow">OUR PRODUCT LINE</span>
      <h1>Corrugated Packaging Products in Vadodara</h1>
      <p class="lead">
        JP Packaging offers a diverse range of packaging solutions designed to meet various industry needs. Browse individual product specifications below or return to our interactive 3D showcase.
      </p>
      <img class="hero-banner" src="/og-preview.jpg" width="1200" height="630" fetchpriority="high" alt="J P Packaging corrugated packaging product range" />
      <div class="grid">
        ${PRODUCTS.map(
          (p) => `
          <article class="card">
            <span class="card-meta">${esc(p.number)} / ${esc(p.spec)}</span>
            <h2><a href="/products/${esc(p.slug)}/">${esc(p.title)}</a></h2>
            <p>${esc(p.description)}</p>
            <a class="card-link" href="/products/${esc(p.slug)}/">View Product Page &rarr;</a>
          </article>
        `
        ).join("")}
      </div>
      <div class="spec-strip" style="margin-top:36px;margin-bottom:36px;">
        ${FACILITIES.map(
          (f, i) => `
          <div class="spec-item">
            <strong>CAPABILITY ${String(i + 1).padStart(2, "0")}</strong>
            <span>${esc(f)}</span>
          </div>
        `
        ).join("")}
      </div>
      <span class="eyebrow">FREQUENTLY ASKED QUESTIONS</span>
      <div class="grid">
        ${FAQ_ITEMS.map(
          (item) => `
          <article class="card">
            <h3>${esc(item.q)}</h3>
            <p>${esc(item.a)}</p>
          </article>
        `
        ).join("")}
      </div>
    </div>
  `,
});

fs.writeFileSync(path.join(productsIndexDir, "index.html"), indexHtml, "utf8");

// 2. Prerender each individual product page (/products/<slug>/index.html)
for (const product of PRODUCTS) {
  const productDir = path.join(productsIndexDir, product.slug);
  fs.mkdirSync(productDir, { recursive: true });

  const related = PRODUCTS.filter((p) => p.slug !== product.slug);
  const pageTitle =
    product.title.length > 26
      ? `${product.title} | ${COMPANY.name}`
      : `${product.title} Manufacturer in Vadodara | ${COMPANY.name}`;
  const rawDesc =
    product.description.length > 130
      ? product.description
      : `${product.description} — ${COMPANY.name}, Vadodara.`;
  const pageDesc =
    rawDesc.length > 159
      ? `${rawDesc.slice(0, 156).replace(/\s+\S*$/, "").replace(/[,;:\s]+$/, "")}.`
      : rawDesc;

  const pageHtml = renderLayout({
    title: pageTitle,
    description: pageDesc,
    canonicalPath: `/products/${product.slug}/`,
    ogType: "product",
    imageAlt: `${product.title} (${product.spec}) — ${COMPANY.name}`,
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Product",
          name: product.title,
          description: product.description,
          category: product.spec,
          sku: `JP-${product.number}`,
          url: `${SITE_URL}/products/${product.slug}/`,
          image: COMPANY.ogImage,
          brand: {
            "@type": "Brand",
            name: COMPANY.name,
          },
          manufacturer: {
            "@type": "Organization",
            name: COMPANY.name,
            address: STRUCTURED_ADDRESS,
            telephone: "+919429318206",
            email: COMPANY.email,
          },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: "Products", item: `${SITE_URL}/products/` },
            {
              "@type": "ListItem",
              position: 3,
              name: product.title,
              item: `${SITE_URL}/products/${product.slug}/`,
            },
          ],
        },
      ],
    },
    body: `
      <div class="surface">
        <div class="breadcrumb">
          <a href="/">Home</a> <span>/</span>
          <a href="/products/">Products</a> <span>/</span>
          <span>${esc(product.title)}</span>
        </div>
        <span class="eyebrow">${esc(product.number)} / ${esc(product.spec)}</span>
        <h1>${esc(product.title)}</h1>
        <p class="lead">${esc(product.description)}</p>

        <img class="hero-banner" src="/og-preview.jpg" width="1200" height="630" fetchpriority="high" alt="${esc(product.title)} — ${esc(COMPANY.name)}" />

        <div class="actions">
          <a class="btn-primary" href="/#contact">Request a Quote</a>
          <a class="btn-secondary" href="/">Inspect in Interactive 3D</a>
        </div>

        <div class="spec-strip">
          <div class="spec-item">
            <strong>SPECIFICATION</strong>
            <span>${esc(product.spec)}</span>
          </div>
          <div class="spec-item">
            <strong>MANUFACTURER</strong>
            <span>${esc(COMPANY.name)} — Vadodara, Gujarat</span>
          </div>
          <div class="spec-item">
            <strong>DIRECT ENQUIRY</strong>
            <span><a href="${esc(COMPANY.phoneHref)}">${esc(COMPANY.phone)}</a></span>
          </div>
        </div>

        <span class="eyebrow">OTHER PACKAGING FORMATS</span>
        <div class="grid">
          ${related
            .map(
              (r) => `
            <article class="card">
              <span class="card-meta">${esc(r.number)} / ${esc(r.spec)}</span>
              <h2><a href="/products/${esc(r.slug)}/">${esc(r.title)}</a></h2>
              <p>${esc(r.description)}</p>
              <a class="card-link" href="/products/${esc(r.slug)}/">View Details &rarr;</a>
            </article>
          `
            )
            .join("")}
        </div>
      </div>
    `,
  });

  fs.writeFileSync(path.join(productDir, "index.html"), pageHtml, "utf8");
}

// 3. Generate sitemap.xml covering root, /products/, and all 6 product pages
const today = new Date().toISOString().split("T")[0];
const urls = [
  { loc: `${SITE_URL}/`, priority: "1.0" },
  { loc: `${SITE_URL}/products/`, priority: "0.9" },
  ...PRODUCTS.map((p) => ({
    loc: `${SITE_URL}/products/${p.slug}/`,
    priority: "0.8",
  })),
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
>
${urls
  .map(
    (u) => `  <url>
    <loc>${esc(u.loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${u.priority}</priority>
    <image:image>
      <image:loc>${esc(COMPANY.ogImage)}</image:loc>
      <image:title>${esc(COMPANY.name)} — Corrugated Packaging</image:title>
    </image:image>
  </url>`
  )
  .join("\n")}
</urlset>
`;

fs.writeFileSync(path.join(distDir, "sitemap.xml"), sitemapXml, "utf8");
console.log(
  `Prerendered ${PRODUCTS.length + 1} static product pages + sitemap.xml in dist/`
);
