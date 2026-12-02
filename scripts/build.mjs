// Build script: renders data/itinerary.json into static HTML + JSON-LD.
// One data source feeds the visible itinerary, the FAQ and the structured data,
// so content and schema can never diverge. In HubSpot the same role is played by
// the module template (HubL) reading the module's repeatable fields.
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const data = JSON.parse(readFileSync(join(root, 'data', 'itinerary.json'), 'utf8'));
const { site, page, trip, days, faqs } = data;
// Production URL: explicit SITE_URL wins, then Vercel's own production URL, then the JSON default.
site.baseUrl = (process.env.SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL && 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL)
  || site.baseUrl).replace(/\/$/, '');
const dist = join(root, 'dist');

const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = (p) => site.baseUrl + p;
const pageUrl = abs('/' + page.slug + '/');
const money = (n, c) => new Intl.NumberFormat('en-US', { style: 'currency', currency: c, maximumFractionDigits: 0 }).format(n);

// ---------- JSON-LD (generated from the same data as the HTML) ----------
const breadcrumb = {
  '@type': 'BreadcrumbList',
  '@id': pageUrl + '#breadcrumb',
  itemListElement: page.breadcrumb.map((b, i) => ({
    '@type': 'ListItem', position: i + 1, name: b.name, item: abs(b.path),
  })),
};

const touristTrip = {
  '@type': 'TouristTrip',
  '@id': pageUrl + '#trip',
  name: trip.name,
  description: page.metaDescription,
  url: pageUrl,
  image: abs(page.heroImage.src),
  touristType: trip.touristType,
  provider: { '@type': 'Organization', name: site.brand, url: site.baseUrl },
  itinerary: {
    '@type': 'ItemList',
    numberOfItems: days.length,
    itemListElement: days.map((d) => ({
      '@type': 'ListItem',
      position: d.day,
      item: {
        '@type': 'TouristAttraction',
        name: `Day ${d.day}: ${d.title}`,
        description: d.summary,
        image: abs(d.image.src),
        containedInPlace: { '@type': 'Place', name: d.island },
      },
    })),
  },
  subTrip: days.map((d) => ({
    '@type': 'TouristTrip',
    name: `Day ${d.day}: ${d.title}`,
    description: d.activities.join(' '),
  })),
  offers: { '@id': pageUrl + '#offer' },
};

const product = {
  '@type': 'Product',
  '@id': pageUrl + '#product',
  name: trip.name + ' aboard the ' + trip.shipName,
  description: page.metaDescription,
  image: [abs(page.heroImage.src), ...days.slice(0, 3).map((d) => abs(d.image.src))],
  brand: { '@type': 'Brand', name: site.brand },
  sku: 'GG-W8',
  category: 'Galapagos cruises',
  url: pageUrl,
  offers: {
    '@type': 'Offer',
    '@id': pageUrl + '#offer',
    url: pageUrl,
    price: String(trip.priceFrom),
    priceCurrency: trip.priceCurrency,
    priceValidUntil: trip.priceValidUntil,
    availability: 'https://schema.org/InStock',
    itemCondition: 'https://schema.org/NewCondition',
    seller: { '@type': 'Organization', name: site.brand },
  },
};

const faqPage = {
  '@type': 'FAQPage',
  '@id': pageUrl + '#faq',
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.question,
    acceptedAnswer: { '@type': 'Answer', text: f.answer },
  })),
};

const webPage = {
  '@type': 'WebPage',
  '@id': pageUrl,
  url: pageUrl,
  name: page.title,
  description: page.metaDescription,
  inLanguage: 'en-US',
  breadcrumb: { '@id': pageUrl + '#breadcrumb' },
  mainEntity: { '@id': pageUrl + '#trip' },
  primaryImageOfPage: { '@type': 'ImageObject', url: abs(page.heroImage.src), width: page.heroImage.width, height: page.heroImage.height },
};

const jsonLd = { '@context': 'https://schema.org', '@graph': [webPage, breadcrumb, touristTrip, product, faqPage] };
// JSON-LD inside <script>: escape "<" so a "</script>" in content can never break out.
const jsonLdText = JSON.stringify(jsonLd, null, 2).replace(/</g, '\\u003c');

// ---------- HTML partials ----------
const img = (im, opts = {}) => `<img src="${esc(im.src)}" alt="${esc(im.alt)}" width="${im.width}" height="${im.height}"${opts.eager ? ' fetchpriority="high" decoding="async"' : ' loading="lazy" decoding="async"'}>`;

const dayHtml = (d) => `
        <details class="day" id="day-${d.day}"${d.day === 1 ? ' open' : ''}>
          <summary class="day__summary">
            <span class="day__number" aria-hidden="true">Day ${d.day}</span>
            <h3 class="day__title"><span class="visually-hidden">Day ${d.day}: </span>${esc(d.title)}</h3>
            <span class="day__island">${esc(d.island)}</span>
            <span class="day__chevron" aria-hidden="true"></span>
          </summary>
          <div class="day__body">
            <figure class="day__figure">${img(d.image)}<figcaption>${esc(d.image.alt)}</figcaption></figure>
            <div class="day__text">
              <p class="day__lead">${esc(d.summary)}</p>
              <h4 class="day__h4">Activities</h4>
              <ul class="day__list">${d.activities.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>
              <h4 class="day__h4">Wildlife to look for</h4>
              <ul class="day__tags" aria-label="Wildlife on day ${d.day}">${d.wildlife.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>
            </div>
          </div>
        </details>`;

const faqHtml = (f, i) => `
        <details class="faq" id="faq-${i + 1}">
          <summary class="faq__summary"><h3 class="faq__q">${esc(f.question)}</h3><span class="day__chevron" aria-hidden="true"></span></summary>
          <div class="faq__a"><p>${esc(f.answer)}</p></div>
        </details>`;

const breadcrumbHtml = `
      <nav class="crumbs" aria-label="Breadcrumb">
        <ol>${page.breadcrumb.map((b, i, arr) => i === arr.length - 1
          ? `<li aria-current="page">${esc(b.name)}</li>`
          : `<li><a href="${esc(b.path)}">${esc(b.name)}</a></li>`).join('')}</ol>
      </nav>`;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(page.title)}</title>
  <meta name="description" content="${esc(page.metaDescription)}">
  <link rel="canonical" href="${pageUrl}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(site.name)}">
  <meta property="og:title" content="${esc(page.title)}">
  <meta property="og:description" content="${esc(page.metaDescription)}">
  <meta property="og:url" content="${pageUrl}">
  <meta property="og:image" content="${abs(page.heroImage.src)}">
  <meta property="og:image:width" content="${page.heroImage.width}">
  <meta property="og:image:height" content="${page.heroImage.height}">
  <meta property="og:image:alt" content="${esc(page.heroImage.alt)}">
  <meta property="og:locale" content="en_US">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(page.title)}">
  <meta name="twitter:description" content="${esc(page.metaDescription)}">
  <meta name="twitter:image" content="${abs(page.heroImage.src)}">
  <meta name="theme-color" content="#0b3b4a">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preload" as="image" href="${esc(page.heroImage.src)}" fetchpriority="high">
  <link rel="stylesheet" href="/styles.css">
  <script type="application/ld+json">
${jsonLdText}
  </script>
</head>
<body>
  <a class="skip" href="#itinerary">Skip to itinerary</a>
  <header class="site-header">
    <div class="wrap site-header__inner">
      <a class="logo" href="/" aria-label="${esc(site.name)} home">${esc(site.name)}</a>
      <nav class="site-nav" aria-label="Main">
        <ul>
          <li><a href="/the-ship/">The Ship</a></li>
          <li><a href="/itineraries/" aria-current="true">Itineraries</a></li>
          <li><a href="/blog/">Blog</a></li>
          <li><a class="btn btn--small" href="#request-quote">Request a quote</a></li>
        </ul>
      </nav>
    </div>
  </header>

  <main id="main">
    <section class="hero" aria-labelledby="page-title">
      <div class="hero__media">${img(page.heroImage, { eager: true })}</div>
      <div class="wrap hero__content">${breadcrumbHtml}
        <h1 id="page-title">${esc(page.h1)}</h1>
        <p class="hero__intro">${esc(page.intro)}</p>
        <dl class="facts">
          <div><dt>Duration</dt><dd>${trip.durationDays} days / ${trip.durationDays - 1} nights</dd></div>
          <div><dt>Ship</dt><dd>${esc(trip.shipType)}, ${trip.capacity} guests</dd></div>
          <div><dt>Guiding</dt><dd>${esc(trip.guideRatio)}</dd></div>
          <div><dt>From</dt><dd>${money(trip.priceFrom, trip.priceCurrency)} per person</dd></div>
        </dl>
        <div class="hero__cta">
          <a class="btn" href="#request-quote">Request a quote</a>
          <a class="btn btn--ghost" href="#itinerary">See the day-by-day itinerary</a>
        </div>
      </div>
    </section>

    <section class="wrap section" aria-labelledby="highlights-title">
      <h2 id="highlights-title">Why the western islands</h2>
      <ul class="highlights">${trip.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
    </section>

    <section class="wrap section" id="itinerary" aria-labelledby="itinerary-title">
      <div class="section__head">
        <h2 id="itinerary-title">Day-by-day itinerary</h2>
        <p class="section__meta">Embark and disembark at ${esc(trip.embarkation)}. Two guided excursions a day; sites may change at the discretion of the Galapagos National Park.</p>
        <button class="btn btn--ghost btn--small" type="button" data-toggle-all aria-expanded="false" aria-controls="days">Expand all days</button>
      </div>
      <div class="days" id="days">${days.map(dayHtml).join('')}
      </div>
    </section>

    <section class="wrap section section--split" aria-labelledby="inclusions-title">
      <div>
        <h2 id="inclusions-title">What is included</h2>
        <ul class="checks">${trip.inclusions.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      </div>
      <div>
        <h2>Not included</h2>
        <ul class="checks checks--no">${trip.exclusions.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      </div>
    </section>

    <section class="wrap section" id="faqs" aria-labelledby="faq-title">
      <h2 id="faq-title">Frequently asked questions</h2>
      <div class="faqs">${faqs.map(faqHtml).join('')}
      </div>
    </section>

    <section class="cta" id="request-quote" aria-labelledby="cta-title">
      <div class="wrap">
        <h2 id="cta-title">Plan your 8-day Galapagos cruise</h2>
        <p>Tell us your travel dates and cabin preference. A Galapagos specialist will reply within one business day with availability, pricing and flight options.</p>
        <form class="quote" action="#request-quote" method="get" onsubmit="return false">
          <label>Name <input type="text" name="name" autocomplete="name" required></label>
          <label>Email <input type="email" name="email" autocomplete="email" required></label>
          <label>Preferred month <input type="month" name="month"></label>
          <button class="btn" type="submit">Request a quote</button>
          <p class="quote__note">Prototype form: it does not send data. In production this is a HubSpot form connected to the CRM.</p>
        </form>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="wrap">
      <nav aria-label="Footer">
        <ul>
          <li><a href="/">Home</a></li>
          <li><a href="/the-ship/">The Ship</a></li>
          <li><a href="/itineraries/">Itineraries</a></li>
          <li><a href="/blog/">Blog</a></li>
        </ul>
      </nav>
      <p class="disclaimer">${esc(site.disclaimer)}</p>
    </div>
  </footer>
  <script src="/app.js" defer></script>
</body>
</html>
`;

// Minimal placeholder pages so breadcrumb and nav links never 404. Marked noindex:
// only the itinerary page is part of the prototype's indexable surface.
const placeholder = (title, body, path) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | ${esc(site.name)}</title><meta name="robots" content="noindex, follow">
<link rel="canonical" href="${abs(path)}"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/styles.css"></head>
<body><header class="site-header"><div class="wrap site-header__inner"><a class="logo" href="/">${esc(site.name)}</a></div></header>
<main class="wrap section"><h1>${esc(title)}</h1>${body}
<p class="disclaimer">${esc(site.disclaimer)}</p></main></body></html>`;

// ---------- write dist ----------
rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, page.slug), { recursive: true });
writeFileSync(join(dist, page.slug, 'index.html'), html);
writeFileSync(join(dist, 'index.html'), placeholder('M/V Galapagos George', `<p>Placeholder home page for the prototype. The indexable page is the <a href="/${page.slug}/">${esc(trip.name)}</a>.</p>`, '/'));
mkdirSync(join(dist, 'itineraries'), { recursive: true });
writeFileSync(join(dist, 'itineraries', 'index.html'), placeholder('Itineraries', `<ul><li><a href="/${page.slug}/">${esc(trip.name)}</a></li></ul>`, '/itineraries/'));
for (const p of ['the-ship', 'blog']) {
  mkdirSync(join(dist, p), { recursive: true });
  writeFileSync(join(dist, p, 'index.html'), placeholder(p === 'blog' ? 'Blog' : 'The Ship', `<p>Placeholder page, not part of the prototype scope. Back to the <a href="/${page.slug}/">itinerary</a>.</p>`, `/${p}/`));
}
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${abs('/sitemap.xml')}\n`);
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${pageUrl}</loc>
    <lastmod>${new Date().toISOString().slice(0, 10)}</lastmod>
    <image:image><image:loc>${abs(page.heroImage.src)}</image:loc></image:image>
  </url>
</urlset>
`);
writeFileSync(join(dist, 'schema.json'), JSON.stringify(jsonLd, null, 2));
cpSync(join(root, 'src'), dist, { recursive: true });
if (existsSync(join(root, 'public'))) cpSync(join(root, 'public'), dist, { recursive: true });
console.log(`Built ${pageUrl} -> dist/${page.slug}/index.html (${(html.length / 1024).toFixed(1)} kB)`);
