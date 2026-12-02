// Build script: renders data/itinerary.json into static HTML + JSON-LD.
// One data source feeds the visible itinerary, the route map, the FAQ and the
// structured data, so content and schema can never diverge. In HubSpot the same
// role is played by the module template (HubL) reading repeatable fields.
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const data = JSON.parse(readFileSync(join(root, 'data', 'itinerary.json'), 'utf8'));
const { site, page, trip, days, faqs, map } = data;
// Production URL: explicit SITE_URL wins, then Vercel's own production URL, then the JSON default.
site.baseUrl = (process.env.SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL && 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL)
  || site.baseUrl).replace(/\/$/, '');
const dist = join(root, 'dist');
// Cache-busting: short content hash of the static assets, appended as ?v= so browsers never keep a stale stylesheet.
const ver = createHash('sha256').update(readFileSync(join(root, 'src', 'styles.css'))).update(readFileSync(join(root, 'src', 'app.js'))).digest('hex').slice(0, 8);

const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = (p) => site.baseUrl + p;
const pageUrl = abs('/' + page.slug + '/');
const money = (n, c) => new Intl.NumberFormat('en-US', { style: 'currency', currency: c, maximumFractionDigits: 0 }).format(n);
const pad = (n) => String(n).padStart(2, '0');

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
        geo: { '@type': 'GeoCoordinates', latitude: d.sites[d.markerSite || 0].lat, longitude: d.sites[d.markerSite || 0].lon },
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

// ---------- Route map (inline SVG generated from the day coordinates) ----------
const W = 640, H = 540;
const { lonMin, lonMax, latMin, latMax } = map.bounds;
const px = (lon) => ((lon - lonMin) / (lonMax - lonMin)) * W;
const py = (lat) => ((latMax - lat) / (latMax - latMin)) * H;
const pt = (lon, lat) => `${px(lon).toFixed(1)},${py(lat).toFixed(1)}`;
const labelled = new Set(['Isabela', 'Fernandina', 'Santiago', 'Santa Cruz', 'San Cristóbal', 'Floreana', 'Española', 'Genovesa']);
const centroid = (pts) => pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]);
// Closed Catmull-Rom spline -> cubic Bézier path, so hand-placed vertices read as coastline.
const smoothPath = (pts) => {
  const P = pts.map(([lo, la]) => [px(lo), py(la)]);
  const n = P.length; let d = `M ${P[0][0].toFixed(1)},${P[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + ' Z';
};
const islandsSvg = map.islands.map((is) => {
  const [cx, cy] = centroid(is.points);
  const poly = `<path d="${smoothPath(is.points)}" />`;
  const [lx, ly] = is.labelAt ? [px(is.labelAt[0]), py(is.labelAt[1])] : [px(cx), py(cy)];
  const label = labelled.has(is.name) ? `<text class="map__label" x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}">${esc(is.name)}</text>` : '';
  return poly + label;
}).join('\n      ');
const routePts = days.flatMap((d) => d.sites.map((s) => [s.lon, s.lat]));
const routePath = 'M ' + routePts.map(([lo, la]) => pt(lo, la)).join(' L ');
const markersSvg = days.map((d) => {
  const s = d.sites[d.markerSite || 0];
  return `<g class="map__marker"><circle cx="${px(s.lon).toFixed(1)}" cy="${py(s.lat).toFixed(1)}" r="11" /><text x="${px(s.lon).toFixed(1)}" y="${(py(s.lat) + 3.5).toFixed(1)}">${d.day}</text></g>`;
}).join('\n      ');
const mapSvg = `<svg class="map" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="map-title map-desc" xmlns="http://www.w3.org/2000/svg">
      <title id="map-title">Route map of the 8-day western and central islands itinerary</title>
      <desc id="map-desc">Simplified map of the Galapagos archipelago. The route starts at Baltra, crosses to Isabela and Fernandina in the west, returns along Santiago, Rábida and Bartolomé, and ends at Santa Cruz and North Seymour. Numbered markers show where each day begins.</desc>
      <line class="map__equator" x1="0" y1="${py(0).toFixed(1)}" x2="${W}" y2="${py(0).toFixed(1)}" />
      <text class="map__equator-label" x="${W - 8}" y="${(py(0) - 6).toFixed(1)}">Equator 0°</text>
      <g class="map__islands">
      ${islandsSvg}
      </g>
      <path class="map__route" d="${routePath}" />
      ${markersSvg}
    </svg>`;

// ---------- HTML partials ----------
const img = (im, opts = {}) => `<img src="${esc(im.src)}" alt="${esc(im.alt)}" width="${im.width}" height="${im.height}"${opts.eager ? ' fetchpriority="high" decoding="async"' : ' loading="lazy" decoding="async"'}>`;

// Accordions follow the Modern Web Guidance "custom accordion" pattern: the trigger
// button lives inside the heading (so headings survive JAWS/TalkBack), the panel
// follows the heading and hides with hidden="until-found" so find-in-page and
// search engines still reach the text. Days start open; FAQs start closed.
const dayHtml = (d) => `
        <article class="day reveal" id="day-${d.day}">
          <p class="day__num" aria-hidden="true">${pad(d.day)}</p>
          <div class="day__card">
            <p class="kicker">${esc(d.island)} <span class="dot" aria-hidden="true">·</span> ${esc(d.theme)}</p>
            <h3 class="day__title"><button type="button" class="acc-trigger" aria-expanded="true" aria-controls="day-${d.day}-panel"><span class="visually-hidden">Day ${d.day}: </span>${esc(d.title)}<span class="acc-icon" aria-hidden="true"></span></button></h3>
            <div class="day__body acc-panel" id="day-${d.day}-panel">
              <figure class="day__figure">${img(d.image)}<figcaption>${esc(d.image.alt)}</figcaption></figure>
              <div class="day__text">
                <p class="day__lead">${esc(d.summary)}</p>
                <h4 class="label">Activities</h4>
                <ul class="day__list">${d.activities.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>
                <h4 class="label">Wildlife to look for</h4>
                <ul class="tags" aria-label="Wildlife on day ${d.day}">${d.wildlife.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>
                <p class="day__sites label">Landing sites: ${d.sites.map((s) => esc(s.name)).join(' · ')}</p>
              </div>
            </div>
          </div>
        </article>`;

const faqHtml = (f, i) => `
        <div class="faq reveal" id="faq-${i + 1}">
          <h3 class="faq__q"><button type="button" class="acc-trigger" aria-expanded="false" aria-controls="faq-${i + 1}-panel"><span class="faq__num" aria-hidden="true">${pad(i + 1)}</span><span class="faq__text">${esc(f.question)}</span><span class="acc-icon" aria-hidden="true"></span></button></h3>
          <div class="faq__a acc-panel" id="faq-${i + 1}-panel" hidden="until-found"><p>${esc(f.answer)}</p></div>
        </div>`;

const breadcrumbHtml = `
      <nav class="crumbs" aria-label="Breadcrumb">
        <ol>${page.breadcrumb.map((b, i, arr) => i === arr.length - 1
          ? `<li aria-current="page">${esc(b.name)}</li>`
          : `<li><a href="${esc(b.path)}">${esc(b.name)}</a></li>`).join('')}</ol>
      </nav>`;

// H1 with the itinerary name in italic for rhythm; the text content is unchanged.
const h1Html = esc(page.h1).replace('Western &amp; Central Islands', '<em>Western &amp; Central Islands</em>');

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
  <meta name="theme-color" content="#101b1e">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preload" as="font" type="font/woff2" href="/fonts/fraunces-latin.woff2" crossorigin>
  <link rel="preload" as="font" type="font/woff2" href="/fonts/instrument-sans-latin.woff2" crossorigin>
  <link rel="preload" as="image" href="${esc(page.heroImage.src)}" fetchpriority="high">
  <link rel="stylesheet" href="/styles.css?v=${ver}">
  <noscript><style>.acc-panel[hidden]{display:block}.acc-icon{display:none}</style></noscript>
  <script type="application/ld+json">
${jsonLdText}
  </script>
</head>
<body>
  <a class="skip" href="#itinerary">Skip to itinerary</a>
  <header class="site-header">
    <div class="wrap site-header__inner">
      <a class="logo" href="/" aria-label="${esc(site.name)} home"><span class="logo__mv">M/V</span> Galapagos George</a>
      <nav class="site-nav" aria-label="Main">
        <ul>
          <li><a href="/the-ship/">The Ship</a></li>
          <li><a href="/itineraries/" aria-current="true">Itineraries</a></li>
          <li><a href="/blog/">Journal</a></li>
          <li><a class="btn btn--line" href="#request-quote">Request a quote</a></li>
        </ul>
      </nav>
    </div>
  </header>

  <main id="main">
    <section class="hero" aria-labelledby="page-title">
      <div class="wrap hero__grid">
        <div class="hero__text">${breadcrumbHtml}
          <p class="eyebrow">Expedition itinerary <span class="dot" aria-hidden="true">·</span> ${esc(trip.shipType)}</p>
          <h1 id="page-title">${h1Html}</h1>
          <p class="hero__intro">${esc(page.intro)}</p>
          <div class="hero__cta">
            <a class="btn btn--lava" href="#request-quote">Request a quote</a>
            <a class="link-arrow" href="#itinerary">See the day-by-day itinerary</a>
          </div>
        </div>
        <div class="hero__media">
          ${img(page.heroImage, { eager: true })}
          <p class="hero__numeral" aria-hidden="true"><span>${pad(trip.durationDays)}</span><small>days<br>${trip.durationDays - 1} nights</small></p>
        </div>
      </div>
      <div class="wrap">
        <dl class="facts">
          <div><dt>Embark</dt><dd>${esc(trip.embarkation)}</dd></div>
          <div><dt>Ship</dt><dd>${trip.capacity} guests <span class="dot" aria-hidden="true">·</span> ${esc(trip.shipType.toLowerCase())}</dd></div>
          <div><dt>Guiding</dt><dd>${esc(trip.guideRatio)}</dd></div>
          <div><dt>From</dt><dd><strong>${money(trip.priceFrom, trip.priceCurrency)}</strong> per person</dd></div>
        </dl>
      </div>
    </section>

    <section class="section route" aria-labelledby="route-title">
      <div class="wrap route__grid">
        <div class="route__map reveal">${mapSvg}
          <p class="map__note">Illustrative map. Landing sites are subject to the Galapagos National Park.</p>
        </div>
        <div class="route__text">
          <p class="eyebrow">The route</p>
          <h2 id="route-title">Why the <em>western</em> islands</h2>
          <ol class="highlights">${trip.highlights.map((h, i) => `<li class="reveal"><span class="highlights__num" aria-hidden="true">${pad(i + 1)}</span><p>${esc(h)}</p></li>`).join('')}</ol>
        </div>
      </div>
    </section>

    <section class="section itinerary" id="itinerary" aria-labelledby="itinerary-title">
      <div class="wrap">
        <div class="section__head">
          <div>
            <p class="eyebrow">Day by day</p>
            <h2 id="itinerary-title">Eight days, <em>one</em> voyage</h2>
          </div>
          <p class="section__meta">Embark and disembark at ${esc(trip.embarkation)}. Two guided excursions a day; sites may change at the discretion of the Galapagos National Park.</p>
          <button class="btn btn--line btn--small" type="button" data-toggle-all aria-expanded="true" aria-controls="days"><span class="expand">Expand all days</span><span class="collapse">Collapse all days</span></button>
        </div>
        <div class="days" id="days">${days.map(dayHtml).join('')}
        </div>
      </div>
    </section>

    <section class="section inclusions" aria-labelledby="inclusions-title">
      <div class="wrap inclusions__grid">
        <div class="reveal">
          <p class="eyebrow">Included</p>
          <h2 id="inclusions-title">What your fare covers</h2>
          <ul class="checks">${trip.inclusions.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        </div>
        <div class="reveal">
          <p class="eyebrow">Not included</p>
          <h2>Plan for these separately</h2>
          <ul class="checks checks--no">${trip.exclusions.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        </div>
      </div>
    </section>

    <section class="section faqs" id="faqs" aria-labelledby="faq-title">
      <div class="wrap faqs__grid">
        <div class="faqs__intro">
          <p class="eyebrow">Before you book</p>
          <h2 id="faq-title">Questions, <em>answered</em></h2>
          <p class="section__meta">Still unsure? Our Galapagos specialists answer within one business day.</p>
        </div>
        <div class="faqs__list" id="faq-list">${faqs.map(faqHtml).join('')}
        </div>
      </div>
    </section>

    <section class="cta" id="request-quote" aria-labelledby="cta-title">
      <div class="wrap cta__grid">
        <div>
          <p class="eyebrow">Request a quote</p>
          <h2 id="cta-title">Plan your <em>8-day</em> Galapagos cruise</h2>
          <p>Tell us your travel dates and cabin preference. A Galapagos specialist will reply within one business day with availability, pricing and flight options.</p>
        </div>
        <form class="quote" action="#request-quote" method="get" onsubmit="return false">
          <label>Name <input type="text" name="name" autocomplete="name" required></label>
          <label>Email <input type="email" name="email" autocomplete="email" required></label>
          <label>Preferred month <input type="month" name="month"></label>
          <button class="btn btn--lava" type="submit">Send request</button>
          <p class="quote__note">Prototype form: it does not send data. In production this is a HubSpot form connected to the CRM.</p>
        </form>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="wrap site-footer__inner">
      <p class="logo"><span class="logo__mv">M/V</span> Galapagos George</p>
      <nav aria-label="Footer">
        <ul>
          <li><a href="/">Home</a></li>
          <li><a href="/the-ship/">The Ship</a></li>
          <li><a href="/itineraries/">Itineraries</a></li>
          <li><a href="/blog/">Journal</a></li>
        </ul>
      </nav>
      <p class="disclaimer">${esc(site.disclaimer)}</p>
    </div>
  </footer>
  <script src="/app.js?v=${ver}" defer></script>
</body>
</html>
`;

// Minimal placeholder pages so breadcrumb and nav links never 404. Marked noindex:
// only the itinerary page is part of the prototype's indexable surface.
const placeholder = (title, body, path) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | ${esc(site.name)}</title><meta name="robots" content="noindex, follow">
<link rel="canonical" href="${abs(path)}"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/styles.css?v=${ver}"></head>
<body><header class="site-header"><div class="wrap site-header__inner"><a class="logo" href="/"><span class="logo__mv">M/V</span> Galapagos George</a></div></header>
<main class="wrap section"><p class="eyebrow">Prototype</p><h1>${esc(title)}</h1>${body}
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
  writeFileSync(join(dist, p, 'index.html'), placeholder(p === 'blog' ? 'Journal' : 'The Ship', `<p>Placeholder page, not part of the prototype scope. Back to the <a href="/${page.slug}/">itinerary</a>.</p>`, `/${p}/`));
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
