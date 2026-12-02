# M/V Galapagos George: 8-Day Itinerary Page (SEO prototype)

Prototipo construido para el caso práctico de **Desarrollador Web y SEO de GO Galápagos**. Página de un itinerario de 8 días para el barco ficticio M/V Galapagos George, con SEO on-page y datos estructurados generados desde una única fuente de datos.

- **Repositorio:** https://github.com/santiagochinellato/galapagos-george-itinerary
- **URL publicada:** _(se completa al desplegar en Vercel)_ `/itineraries/8-day-galapagos-cruise-western-islands/`
- **Alcance:** hero, itinerario dinámico de 8 días, preguntas frecuentes. El diseño no se evalúa.
- **Aviso:** barco, precios y fechas son ficticios. La geografía (islas y sitios de visita) es real.

## Cómo está hecho

```
data/itinerary.json      ← única fuente de verdad: página, días, FAQ, precio, imágenes y alt
scripts/build.mjs        ← genera dist/ (HTML estático + JSON-LD) a partir del JSON
scripts/check.mjs        ← 17 comprobaciones SEO sobre el HTML generado
src/styles.css, app.js   ← estilos y mejora progresiva (acordeón nativo <details>)
public/images/*.webp     ← imágenes WebP con dimensiones declaradas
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
| **Itinerario dinámico** | Los días viven en un array JSON y se renderizan en build. Acordeón con `<details>` nativo: indexable sin JavaScript, accesible por teclado. | Grupo repetible `days` en `fields.json`; el editor agrega o reordena días sin tocar código. HubDB si se quieren itinerarios compartidos entre barcos. |
| **JSON-LD** | `@graph` con `WebPage`, `BreadcrumbList`, `TouristTrip` (itinerario como `ItemList` de `TouristAttraction`), `Product` + `Offer` y `FAQPage`. Generado desde el mismo array que el HTML, así contenido y schema no divergen. | El mismo bloque, escrito en HubL dentro de `{% require_head %}` del módulo (ver `hubspot-reference/`). |
| **Rich results** | `TouristTrip` no es un tipo con resultado enriquecido en Google; se incluye por semántica y se valida en Schema.org Validator. `Product` + `Offer` y `BreadcrumbList` sí son detectados por el Rich Results Test. `FAQPage` es válido pero Google solo muestra el rich result de FAQ a sitios gubernamentales y de salud desde 2023: se incluye por consistencia, sin prometer la visualización. | Igual. |
| **Canonical, OG, robots** | Canonical absoluto, Open Graph y Twitter Card, `lang="en"`, `robots.txt` y `sitemap.xml` con solo la URL indexable. Las páginas de relleno (home, listado) llevan `noindex, follow` para no diluir el prototipo. | Canonical y sitemap nativos; `noindex` por página en Settings → Advanced. |
| **Rendimiento** | Sin frameworks ni fuentes externas; CSS de 6 kB, JS de 1 kB diferido, imágenes WebP con cache inmutable. | Minificación y CDN de HubSpot; evitar módulos de marketplace pesados. |
| **Conversión** | CTA "Request a quote" en hero y al pie, formulario de cotización. | Formulario de HubSpot conectado al CRM; el envío dispara workflow y se mide como conversión en GA4. |

## Diseño: "atlas de expedición"

Aunque el diseño no se evalúa, la página se trató como un producto real para el público objetivo (35+, alto poder adquisitivo): papel cálido, tinta volcánica y un solo acento lava; **Fraunces** para titulares y numerales e **Instrument Sans** para lectura, ambas autoalojadas en WOFF2 (≈180 kB en total, `font-display: swap`, precargadas). El itinerario es una línea de tiempo con numerales grandes y un **mapa SVG de la ruta generado en build desde las coordenadas de cada día** (`data/itinerary.json` → `scripts/build.mjs`), así el mapa, el texto y el `TouristTrip` salen de la misma fuente.

El CSS sigue la [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) de Chrome, Edge, Firefox y MDN (`npx modern-web-guidance legacy-scan src`: 0 hallazgos):

- **Acordeones accesibles**: el botón vive dentro del `h3` (los lectores de pantalla conservan la navegación por encabezados) y el panel se oculta con `hidden="until-found"`, visible para buscadores y para "buscar en la página". Los días se renderizan abiertos; las FAQ cerradas.
- **Tokens en `oklch`**, `color-mix`/colores relativos para las líneas sobre tinta, `forced-colors` y modo impresión.
- **`text-wrap: balance`** en titulares y **`pretty`** en párrafos; tipografía fluida con `clamp()` (máximo ≤ 2,5× el mínimo).
- **Revelado por scroll con `animation-timeline: view()`** dentro de `@supports` y `prefers-reduced-motion: no-preference`, sin JavaScript ni fallback (es decorativo). La ruta del mapa se "dibuja" al entrar en pantalla con `stroke-dashoffset`.
- **Transiciones discretas** (`transition-behavior: allow-discrete`, `@starting-style`, `interpolate-size`) para abrir y cerrar paneles.
- JavaScript total: 1,5 kB, solo para el estado `aria-expanded`, el botón "Expand all" y los deep links.

## Validación

- `npm run check`: 17 comprobaciones en verde (title, meta, H1 único, jerarquía sin saltos, alt y dimensiones en las 9 imágenes, JSON-LD con los 5 tipos, cada pregunta del FAQPage visible en el HTML, 8 días en el `ItemList`).
- Lighthouse móvil local (`docs/lighthouse-mobile.report.html`): Performance 99, Accesibilidad 100, Best Practices 100, SEO 100; CLS 0.
- Rich Results Test y Schema Markup Validator: capturas sobre la URL publicada en `docs/` (se agregan tras el despliegue).

## Licencia

MIT. Prototipo de evaluación; no representa un producto real de GO Galápagos.
