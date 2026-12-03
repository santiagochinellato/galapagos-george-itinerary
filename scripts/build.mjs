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
const { site, page, trip, days, faqs, map, ship, wildlife } = data;
page.heroImage = { ...days[1].image };
// Coordinates as a log writes them: 0°16′S 91°26′W
const dms = (lat, lon) => { const f = (v, pos, neg) => { const a = Math.abs(v); const d = Math.floor(a); const m = Math.round((a - d) * 60); return `${d}°${String(m).padStart(2, '0')}′${v >= 0 ? pos : neg}`; }; return `${f(lat, 'N', 'S')} ${f(lon, 'E', 'W')}`; };
const dataline = (d) => { const s = d.sites[d.markerSite || 0]; return `Day ${pad(d.day)} <span class="sep" aria-hidden="true">·</span> ${esc(dms(s.lat, s.lon))} <span class="sep" aria-hidden="true">·</span> ${esc(d.landingTime)} <span class="sep" aria-hidden="true">·</span> ${esc(s.name)}`; };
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
const W = 640, H = 500;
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
// One route segment per day (from the previous day's last site through this day's sites) so the
// voyage can be highlighted progressively as the reader scrolls through the itinerary.
let prev = null;
const segmentsSvg = days.map((d) => {
  const pts = [...(prev ? [prev] : []), ...d.sites.map((s) => [s.lon, s.lat])];
  prev = pts[pts.length - 1];
  return `<path class="map__seg" data-day="${d.day}" d="M ${pts.map(([lo, la]) => pt(lo, la)).join(' L ')}" />`;
}).join('\n      ');
const markersSvg = days.map((d) => {
  const s = d.sites[d.markerSite || 0];
  const x = px(s.lon).toFixed(1), y = py(s.lat).toFixed(1);
  return `<a class="map__marker" data-day="${d.day}" href="#day-${d.day}" aria-label="Day ${d.day}: ${esc(d.title)}"><circle class="map__halo" cx="${x}" cy="${y}" r="18" /><circle cx="${x}" cy="${y}" r="11" /><text x="${x}" y="${(+y + 3.8).toFixed(1)}">${d.day}</text></a>`;
}).join('\n      ');
const mapSvg = `<svg class="map" viewBox="0 0 ${W} ${H}" role="group" aria-labelledby="map-title map-desc" xmlns="http://www.w3.org/2000/svg">
      <title id="map-title">Interactive route map of the 8-day western and central islands itinerary</title>
      <desc id="map-desc">Simplified map of the Galapagos archipelago. The route starts at Baltra, crosses to Isabela and Fernandina in the west, returns along Santiago, Rábida and Bartolomé, and ends at Santa Cruz and North Seymour. Each numbered marker is a link to that day of the itinerary.</desc>
      <line class="map__equator" x1="0" y1="${py(0).toFixed(1)}" x2="${W}" y2="${py(0).toFixed(1)}" />
      <text class="map__equator-label" x="${W - 8}" y="${(py(0) - 6).toFixed(1)}">Equator 0°</text>
      <g class="map__islands">
      ${islandsSvg}
      </g>
      <g class="map__route">
      ${segmentsSvg}
      </g>
      <g class="map__markers">
      ${markersSvg}
      </g>
    </svg>`;

// ---------- HTML partials ----------
// Responsive image: srcset from the pre-rendered widths, explicit dimensions to avoid layout shift.
const img = (im, { eager = false, sizes = '100vw', cls = '' } = {}) => {
  // eager: fetchpriority high + no lazy; 'soon': no lazy but normal priority.
  const widths = im.widths || [];
  const base = im.src.replace(/-\d+\.webp$/, '');
  const srcset = widths.length > 1 ? ` srcset="${widths.map((w) => `${base}-${w}.webp ${w}w`).join(', ')}" sizes="${sizes}"` : '';
  return `<img src="${esc(im.src)}"${srcset} alt="${esc(im.alt)}" width="${im.width}" height="${im.height}"${cls ? ` class="${cls}"` : ''}${eager === true ? ' fetchpriority="high" decoding="async"' : eager === 'soon' ? ' decoding="async"' : ' loading="lazy" decoding="async"'}>`;
};

const dayHtml = (d) => `
        <article class="entry${d.peak ? ' entry--peak' : d.compact ? ' entry--compact' : ''}" id="day-${d.day}" data-day="${d.day}">
          <header class="entry__head">
            <p class="dataline">${dataline(d)}</p>
            <h3 class="entry__title"><span class="visually-hidden">Day ${d.day}: </span>${esc(d.title)}</h3>
            <p class="entry__note">${esc(d.island)} <span class="sep" aria-hidden="true">·</span> ${esc(d.logNote)}</p>
          </header>
          <figure class="entry__plate">
            ${img(d.image, { sizes: d.peak ? '(min-width: 64rem) 58vw, 100vw' : '(min-width: 64rem) 34vw, 100vw' })}
            <figcaption class="dataline dataline--plate">${esc(d.sighting)} <span class="sep" aria-hidden="true">·</span> ${esc(d.sites[d.markerSite || 0].name)}</figcaption>
          </figure>
          <div class="entry__body">
            <p class="entry__lead">${esc(d.summary)}</p>
            <h4 class="label">Programme</h4>
            <ol class="entry__list">${d.activities.map((a) => `<li>${esc(a)}</li>`).join('')}</ol>
            <h4 class="label">Sightings to expect</h4>
            <ul class="sightings" aria-label="Wildlife on day ${d.day}">${d.wildlife.map((w) => `<li><span class="dot-mark" aria-hidden="true"></span>${esc(w)}</li>`).join('')}</ul>
            <p class="entry__sites">Landing sites: ${d.sites.map((s) => esc(s.name)).join(' · ')}</p>
          </div>
        </article>`;

const faqHtml = (f, i) => `
        <div class="faq" id="faq-${i + 1}">
          <h3 class="faq__q"><button type="button" class="acc-trigger" aria-expanded="false" aria-controls="faq-${i + 1}-panel"><span class="faq__num" aria-hidden="true">${pad(i + 1)}</span><span class="faq__text">${esc(f.question)}</span><span class="acc-icon" aria-hidden="true"></span></button></h3>
          <div class="faq__a acc-panel" id="faq-${i + 1}-panel" hidden="until-found"><p>${esc(f.answer)}</p></div>
        </div>`;

const breadcrumbHtml = `
      <nav class="crumbs" aria-label="Breadcrumb">
        <ol>${page.breadcrumb.map((b, i, arr) => i === arr.length - 1
          ? `<li aria-current="page">${esc(b.name)}</li>`
          : `<li><a href="${esc(b.path)}">${esc(b.name)}</a></li>`).join('')}</ol>
      </nav>`;

// Photo credits (Creative Commons attribution), deduplicated by image.
const allImages = [page.heroImage, ...days.map((d) => d.image), ship.image, ...wildlife];
const credits = [...new Map(allImages.map((im) => [im.name, im])).values()]
  .map((im) => `<li><a href="${esc(im.credit.source)}" rel="noopener">${esc(im.credit.title.replace(/\.(jpe?g|JPG)$/, ''))}</a> by ${esc(im.credit.artist || 'unknown')}, ${esc(im.credit.license)}</li>`).join('');


// Logo: a porthole/compass ring framing Pinnacle Rock over a horizon line, with the wordmark.
const logoSvg = `<svg class="logo__mark" viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" focusable="false">
      <circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" stroke-width="1.25" />
      <circle cx="24" cy="24" r="17.5" fill="none" stroke="currentColor" stroke-width=".6" opacity=".55" />
      <path d="M11 29.5h26" stroke="currentColor" stroke-width="1" stroke-linecap="round" />
      <path d="M14 29.5c2.5-1.6 4.2-1.6 6.5 0 2.3 1.6 4 1.6 6.5 0 2.3-1.6 4-1.6 6.5 0" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" opacity=".8" />
      <path d="M20.5 29.5l3.2-13.5 1.6 3.2 1.2-1.6 2.9 11.9z" fill="currentColor" />
      <circle cx="31.5" cy="17" r="2" fill="var(--copper, #c18a59)" />
    </svg>`;
const logoHtml = (tag, attrs) => `<${tag} class="logo"${attrs}>${logoSvg}<span class="logo__text"><span class="logo__name">Galapagos George</span><span class="logo__sub">M/V <span aria-hidden="true">·</span> Expedition cruise ship</span></span></${tag}>`;

// H1 with the itinerary name in italic for rhythm; the text content is unchanged.
const h1Html = esc(page.h1);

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
  <meta name="theme-color" content="#111a1c">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preload" as="font" type="font/woff2" href="/fonts/libre-caslon-display-400-latin.woff2" crossorigin>
  <link rel="preload" as="font" type="font/woff2" href="/fonts/archivo-latin.woff2" crossorigin>
  <link rel="preload" as="image" imagesrcset="${page.heroImage.widths.map((w) => `/images/${page.heroImage.name}-${w}.webp ${w}w`).join(', ')}" imagesizes="100vw" fetchpriority="high">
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
      ${logoHtml("a", ` href="/" aria-label="${esc(site.name)} home"`)}
      <nav class="site-nav" aria-label="Main">
        <ul>
          <li><a href="/the-ship/">The Ship</a></li>
          <li><a href="/itineraries/" aria-current="true">Itineraries</a></li>
          <li><a href="/blog/">Journal</a></li>
          <li><a class="btn btn--line" href="#request-quote">Check availability</a></li>
        </ul>
      </nav>
    </div>
  </header>

  <main id="main">
    <section class="open" aria-labelledby="page-title">
      <div class="wrap open__grid">
        <figure class="open__plate">
          ${img(page.heroImage, { eager: true, sizes: '(min-width: 64rem) 70vw, 100vw' })}
          <figcaption class="dataline dataline--plate">${dataline(days[1])}</figcaption>
          <div class="open__title">${breadcrumbHtml}
            <h1 id="page-title">${h1Html}</h1>
            <p class="open__sub">Voyage log of the ${esc(trip.shipName)} <span class="sep" aria-hidden="true">·</span> ${trip.durationDays} days / ${trip.durationDays - 1} nights <span class="sep" aria-hidden="true">·</span> Baltra to Baltra</p>
          </div>
        </figure>
        <nav class="index" aria-label="The eight days">
          <h2 class="index__title" id="index-title">The eight days</h2>
          <ol class="index__list">${days.map((d) => `
            <li><a class="index__row daynav__item" href="#day-${d.day}" data-day="${d.day}"><span class="index__num">${pad(d.day)}</span><span class="index__text"><span class="index__name">${esc(d.title)}</span><span class="index__sight"><span class="dot-mark" aria-hidden="true"></span>${esc(d.sighting)}</span></span></a></li>`).join('')}
          </ol>
          <a class="btn btn--primary btn--block" href="#request-quote">Check availability</a>
          <p class="index__fare">From <strong>${money(trip.priceFrom, trip.priceCurrency)}</strong> per person (illustrative fare) <span class="sep" aria-hidden="true">·</span> ${trip.durationDays - 1} nights</p>
        </nav>
      </div>
      <div class="wrap">
        <dl class="particulars">
          <div><dt>Vessel</dt><dd>${esc(trip.shipName)}, ${esc(trip.shipType.toLowerCase())}</dd></div>
          <div><dt>Embark</dt><dd>${esc(trip.embarkation)}</dd></div>
          <div><dt>Guiding</dt><dd>${esc(trip.guideRatio)}</dd></div>
          <div><dt>Landings</dt><dd>${days.reduce((n, d) => n + d.sites.length, 0)} visitor sites <span class="sep" aria-hidden="true">·</span> two excursions a day</dd></div>
        </dl>
      </div>
    </section>

    <section class="section highlights" aria-labelledby="highlights-title">
      <div class="wrap highlights__grid">
        <div>
          <h2 id="highlights-title">Why the western route</h2>
          <p class="section__meta">Isabela and Fernandina are the youngest islands of the archipelago. The west is where the cold currents rise, and where the log fills fastest.</p>
        </div>
        <ul class="highlights__list">${trip.highlights.map((h) => `<li><span class="dot-mark" aria-hidden="true"></span><p>${esc(h)}</p></li>`).join('')}</ul>
      </div>
      <div class="strip" aria-label="Wildlife you may encounter">
        <ul class="strip__track">${wildlife.map((w) => `<li class="strip__item"><figure>${img(w, { sizes: '(min-width: 48rem) 22rem, 70vw' })}<figcaption class="dataline">${esc(w.caption)}</figcaption></figure></li>`).join('')}</ul>
      </div>
    </section>

    <section class="section journey" id="itinerary" aria-labelledby="itinerary-title">
      <div class="wrap journey__head">
        <h2 id="itinerary-title">The log, day by day</h2>
        <p class="section__meta">Each entry gives the position and time of the morning landing, the sites, the programme and the sightings to expect. Landing sites follow the Galapagos National Park's itinerary and may change at its discretion. Select a fix on the plot to jump to its day.</p>
      </div>
      <div class="wrap journey__grid">
        <aside class="journey__aside" aria-label="Position plot">
          <div class="journey__sticky">
            <div class="map-card">${mapSvg}
              <p class="map__legend"><span class="map__legend-dot" aria-hidden="true"></span> Morning position <span class="map__legend-line" aria-hidden="true"></span> Track <span class="map__note">Plot is illustrative, not to scale.</span></p>
            </div>
            <a class="btn btn--primary btn--block" href="#request-quote">Check availability</a>
          </div>
        </aside>
        <div class="days" id="days">${days.map(dayHtml).join('')}
        </div>
      </div>
    </section>

    <section class="section vessel" aria-labelledby="ship-title">
      <div class="wrap vessel__grid">
        <figure class="vessel__plate">
          ${img(ship.image, { sizes: '(min-width: 64rem) 50vw, 100vw' })}
          <figcaption class="dataline dataline--plate">${esc(trip.shipName)} <span class="sep" aria-hidden="true">·</span> Tagus Cove, Isabela</figcaption>
        </figure>
        <div class="vessel__text">
          <h2 id="ship-title">The vessel</h2>
          <p>${esc(ship.intro)}</p>
          <dl class="spec">${ship.facts.map((f) => `<div><dt>${esc(f.label)}</dt><dd><strong>${esc(f.value)}</strong> <span>${esc(f.note)}</span></dd></div>`).join('')}</dl>
          <ul class="checks">${ship.amenities.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>
        </div>
      </div>
    </section>

    <section class="section inclusions" aria-labelledby="inclusions-title">
      <div class="wrap inclusions__grid">
        <div>
          <h2 id="inclusions-title">What your fare covers</h2>
          <ul class="checks">${trip.inclusions.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        </div>
        <div>
          <h2>Not included</h2>
          <ul class="checks checks--no">${trip.exclusions.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        </div>
      </div>
    </section>

    <section class="section faqs" id="faqs" aria-labelledby="faq-title">
      <div class="wrap faqs__grid">
        <div class="faqs__intro">
          <h2 id="faq-title">Questions before you book</h2>
          <p class="section__meta">Still unsure? Our Galapagos specialists answer within one business day.</p>
        </div>
        <div class="faqs__list" id="faq-list">${faqs.map(faqHtml).join('')}
        </div>
      </div>
    </section>

    <section class="cta" id="request-quote" aria-labelledby="cta-title">
      <div class="wrap cta__grid">
        <div>
          <h2 id="cta-title">Request passage for your dates</h2>
          <p>Tell us when you want to travel and how many are in your party. A Galapagos specialist replies within one business day with availability, cabin options, fares and flights.</p>
          <p class="cta__price">From <strong>${money(trip.priceFrom, trip.priceCurrency)}</strong> per person, double occupancy (illustrative fare) <span class="sep" aria-hidden="true">·</span> ${trip.durationDays - 1} nights</p>
        </div>
        <form class="quote" action="#request-quote" method="get" onsubmit="return false">
          <label>Name <input type="text" name="name" autocomplete="name" required></label>
          <label>Email <input type="email" name="email" autocomplete="email" required></label>
          <label>Preferred month <input type="month" name="month"></label>
          <label>Guests <input type="number" name="guests" min="1" max="12" value="2"></label>
          <button class="btn btn--copper" type="submit">Send request</button>
          <p class="quote__note">Prototype form: it does not send data. In production this is a HubSpot form connected to the CRM.</p>
        </form>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="wrap site-footer__inner">
      ${logoHtml("p", "")}
      <nav aria-label="Footer">
        <ul>
          <li><a href="/">Home</a></li>
          <li><a href="/the-ship/">The Ship</a></li>
          <li><a href="/itineraries/">Itineraries</a></li>
          <li><a href="/blog/">Journal</a></li>
        </ul>
      </nav>
      <p class="disclaimer">${esc(site.disclaimer)}</p>
      <details class="credits"><summary>Photo credits</summary><ul>${credits}</ul></details>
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
<body class="placeholder"><header class="site-header"><div class="wrap site-header__inner">${logoHtml("a", ` href="/"`)}</div></header>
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
