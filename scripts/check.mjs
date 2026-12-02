// Local SEO sanity checks on the built page (run after `npm run build`).
import { readFileSync } from 'node:fs';
const data = JSON.parse(readFileSync('data/itinerary.json', 'utf8'));
const html = readFileSync(`dist/${data.page.slug}/index.html`, 'utf8');
const fail = []; const ok = [];
const check = (cond, msg) => (cond ? ok : fail).push(msg);

const title = html.match(/<title>(.*?)<\/title>/s)?.[1] ?? '';
check(title.length >= 30 && title.length <= 60, `title length ${title.length} (30-60)`);
const desc = html.match(/<meta name="description" content="(.*?)"/s)?.[1] ?? '';
check(desc.length >= 120 && desc.length <= 160, `meta description length ${desc.length} (120-160)`);
check((html.match(/<h1[\s>]/g) || []).length === 1, 'exactly one H1');
check(/<link rel="canonical" href="https:\/\//.test(html), 'canonical present');
check(/<html lang="en">/.test(html), 'lang="en"');

const imgs = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
check(imgs.length > 0 && imgs.every((t) => /\balt="[^"]+"/.test(t)), `all ${imgs.length} images have non-empty alt`);
check(imgs.every((t) => /\bwidth="\d+"/.test(t) && /\bheight="\d+"/.test(t)), 'all images have width/height');

// Heading order: no level may jump more than one step down from the previous heading.
const levels = [...html.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
let jumps = 0; for (let i = 1; i < levels.length; i++) if (levels[i] > levels[i - 1] + 1) jumps++;
check(jumps === 0, `heading hierarchy has no skipped levels (${levels.length} headings)`);

const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
let graph = [];
try { graph = JSON.parse(ld)['@graph']; check(true, 'JSON-LD parses'); } catch (e) { check(false, 'JSON-LD parses: ' + e.message); }
const types = graph.map((n) => n['@type']);
for (const t of ['WebPage', 'BreadcrumbList', 'TouristTrip', 'Product', 'FAQPage']) check(types.includes(t), `schema has ${t}`);
const faq = graph.find((n) => n['@type'] === 'FAQPage');
check(faq && faq.mainEntity.length === data.faqs.length && faq.mainEntity.every((q) => html.includes(q.name.replace(/&/g, '&amp;'))), 'every FAQ question in schema is visible in the HTML');
const trip = graph.find((n) => n['@type'] === 'TouristTrip');
check(trip && trip.itinerary.itemListElement.length === data.days.length, `TouristTrip itinerary has ${data.days.length} days`);
const product = graph.find((n) => n['@type'] === 'Product');
check(product && product.offers && product.offers.price && product.offers.priceCurrency, 'Product has Offer with price and currency');

console.log(ok.map((m) => '  ✓ ' + m).join('\n'));
if (fail.length) { console.log(fail.map((m) => '  ✗ ' + m).join('\n')); process.exit(1); }
console.log(`\nAll ${ok.length} checks passed.`);
