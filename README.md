# M/V Galapagos George: 8-Day Itinerary Page (SEO prototype)

Prototipo construido para el caso práctico de **Desarrollador Web y SEO de GO Galápagos**. Página de un itinerario de 8 días para el barco ficticio M/V Galapagos George, con SEO on-page y datos estructurados generados desde una única fuente de datos.

- **Repositorio:** https://github.com/santiagochinellato/galapagos-george-itinerary
- **URL publicada:** https://galapagos-george.vercel.app/itineraries/8-day-galapagos-cruise-western-islands/
- **Alcance:** hero, itinerario dinámico de 8 días, preguntas frecuentes. El diseño no se evalúa.
- **Aviso:** barco, precios y fechas son ficticios. La geografía (islas y sitios de visita) es real.
- **Herramientas:** desarrollado con asistencia de Claude Code (los commits llevan su trailer). La estrategia SEO, las decisiones de arquitectura y de schema, la selección de datos y la validación sobre la página publicada son mías.

## Cómo está hecho

```
data/itinerary.json      ← única fuente de verdad: página, días, FAQ, precio, imágenes y alt
scripts/build.mjs        ← genera dist/ (HTML estático + JSON-LD) a partir del JSON
scripts/check.mjs        ← 17 comprobaciones SEO sobre el HTML generado
src/styles.css, app.js   ← estilos y mejora progresiva (acordeón de FAQ, mapa sincronizado con el día visible)
public/images/*.webp     ← fotos reales (Wikimedia Commons, CC) en WebP y varios anchos
data/photo-credits.json  ← autor, licencia y fuente de cada foto
hubspot-reference/       ← cómo se traslada a un módulo de HubSpot CMS (fields.json + HubL)
docs/                    ← informes de Lighthouse
```

```bash
npm run build   # genera dist/
npm run check   # valida title, meta, H1, jerarquía, alt, JSON-LD
```

Sin dependencias: Node 18+ alcanza. Vercel ejecuta `node scripts/build.mjs` y sirve `dist/`.

## Decisiones SEO y cómo se llevarían a HubSpot

| Elemento | Decisión en el prototipo | En HubSpot CMS |
|---|---|---|
| **URL** | `/itineraries/8-day-galapagos-cruise-western-islands/`: carpeta semántica + keyword primaria + diferenciador del itinerario. Sin fechas ni IDs. | Slug de la página; carpeta `itineraries` como sección del sitio. |
| **Title** (58 car.) | `8-Day Galapagos Cruise: Western Islands \| Galapagos George`. Keyword al inicio, marca al final. | Campo Title en Settings → SEO de la página. |
| **Meta description** (156 car.) | Islas concretas + qué contiene la página. Sin promesas vacías. | Campo Meta description. |
| **H1** | Uno solo, más largo y descriptivo que el title: itinerario + barco. | Campo de texto del módulo. |
| **Jerarquía** | H1 → H2 por sección (highlights, itinerario, inclusiones, FAQ, CTA) → H3 por día y por pregunta → H4 dentro de cada día. Sin saltos. | Los `for` de HubL emiten H3 por elemento repetido. |
| **Alt** | Descriptivo y específico por imagen (especie, sitio, isla). `width`/`height` siempre, `loading="lazy"` salvo el hero (`fetchpriority="high"` + preload). | Campo `image` con alt obligatorio; HubSpot añade `srcset` con `resize_image_url`. |
| **Itinerario dinámico** | Los días viven en un array JSON y se renderizan en build. Cada día es un `<article>` siempre abierto, indexable sin JavaScript; el mapa SVG se sincroniza con el día visible por mejora progresiva. | Grupo repetible `days` en `fields.json`; el editor agrega o reordena días sin tocar código. HubDB si se quieren itinerarios compartidos entre barcos. |
| **JSON-LD** | `@graph` con `WebPage`, `BreadcrumbList`, `TouristTrip` (itinerario como `ItemList` de `TouristAttraction`), `Product` + `Offer` y `FAQPage`. Generado desde el mismo array que el HTML, así contenido y schema no divergen. | El mismo bloque, escrito en HubL dentro de `{% require_head %}` del módulo (ver `hubspot-reference/`). |
| **Rich results** | `TouristTrip` no es un tipo con resultado enriquecido en Google; se incluye por semántica y se valida en Schema.org Validator. `Product` + `Offer` y `BreadcrumbList` sí son detectados por el Rich Results Test. `FAQPage` es válido pero Google solo muestra el rich result de FAQ a sitios gubernamentales y de salud desde 2023: se incluye por consistencia, sin prometer la visualización. | Igual. |
| **Canonical, OG, robots** | Canonical absoluto, Open Graph y Twitter Card, `lang="en"`, `robots.txt` y `sitemap.xml` con solo la URL indexable. Las páginas de relleno (home, listado) llevan `noindex, follow` para no diluir el prototipo. | Canonical y sitemap nativos; `noindex` por página en Settings → Advanced. |
| **Rendimiento** | Sin frameworks ni fuentes externas; CSS de 27 kB y JS de 4 kB diferido, sin dependencias, imágenes WebP con cache inmutable. | Minificación y CDN de HubSpot; evitar módulos de marketplace pesados. |
| **Conversión** | CTA "Check availability" en la cabecera y "Request passage" al pie, con formulario. | Formulario de HubSpot conectado al CRM; el envío dispara workflow y se mide como conversión en GA4. |

## Diseño

Registro de travesía: cada día es una entrada con posición, hora de desembarco, sitio y fotografía, y el mapa SVG marca la entrada activa y los tramos ya navegados. Paleta papel, tinta y océano, con bermellón solo para los avistamientos y la acción principal; Libre Caslon Display y Archivo autoalojadas en WOFF2; 14 fotos de Wikimedia Commons (CC) con créditos en el pie, ninguna del barco ficticio; logo de GO Galápagos. Contraste AA, acordeón de FAQ con el botón dentro del `h3` y `hidden="until-found"`, `forced-colors`, `prefers-reduced-motion` e impresión. El CSS sigue la [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) (tokens `oklch`, `text-wrap`, `@starting-style`); su escáner de patrones heredados no reporta hallazgos.

## Validación

- `npm run check`: 17 comprobaciones en verde (title, meta, H1 único, jerarquía sin saltos, alt y dimensiones en las 17 imágenes (14 fotos distintas y el logo), JSON-LD con los 5 tipos, cada pregunta del FAQPage visible en el HTML, 8 días en el `ItemList`).
- **PageSpeed Insights** sobre la URL publicada (3 dic 2026, Lighthouse 13.6, móvil, 4G lenta emulada): Performance 100, Accesibilidad 100, Best Practices 100, SEO 100; FCP 0,9 s, LCP 1,7 s, TBT 0 ms, CLS 0. Sin datos de campo todavía (sitio nuevo). Captura: `docs/pagespeed-mobile-2026-12-03.jpg`.
- **Rich Results Test** sobre la URL publicada (3 dic 2026, tras el último deploy): 3 elementos válidos, _Product snippets_, _Merchant listings_ y _Breadcrumbs_. Los avisos son todos opcionales: `review` y `aggregateRating` (no se inventan) y `shippingDetails`, `hasMerchantReturnPolicy` y `validFrom` (no aplican a un servicio). `FAQPage` no aparece porque Google reserva ese resultado enriquecido a sitios gubernamentales y de salud. Captura: `docs/rich-results-test-2026-12-03.jpg`.
- **Schema Markup Validator** (3 dic 2026): 0 errores, 0 advertencias; `WebPage`, `Product` y `FAQPage` como entidades raíz, con `BreadcrumbList` y `TouristTrip` enlazados por `@id`. Captura: `docs/schema-validator-2026-12-03.jpg`.

## Licencia

MIT. Prototipo de evaluación; no representa un producto real de GO Galápagos.
