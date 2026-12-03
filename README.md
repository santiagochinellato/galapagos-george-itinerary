# M/V Galapagos George: 8-Day Itinerary Page (SEO prototype)

Prototipo construido para el caso práctico de **Desarrollador Web y SEO de GO Galápagos**. Página de un itinerario de 8 días para el barco ficticio M/V Galapagos George, con SEO on-page y datos estructurados generados desde una única fuente de datos.

- **Repositorio:** https://github.com/santiagochinellato/galapagos-george-itinerary
- **URL publicada:** https://galapagos-george.vercel.app/itineraries/8-day-galapagos-cruise-western-islands/
- **Alcance:** hero, itinerario dinámico de 8 días, preguntas frecuentes. El diseño no se evalúa.
- **Aviso:** barco, precios y fechas son ficticios. La geografía (islas y sitios de visita) es real.

## Cómo está hecho

```
data/itinerary.json      ← única fuente de verdad: página, días, FAQ, precio, imágenes y alt
scripts/build.mjs        ← genera dist/ (HTML estático + JSON-LD) a partir del JSON
scripts/check.mjs        ← 17 comprobaciones SEO sobre el HTML generado
src/styles.css, app.js   ← estilos y mejora progresiva (acordeón nativo <details>)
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
| **Itinerario dinámico** | Los días viven en un array JSON y se renderizan en build. Acordeón con `<details>` nativo: indexable sin JavaScript, accesible por teclado. | Grupo repetible `days` en `fields.json`; el editor agrega o reordena días sin tocar código. HubDB si se quieren itinerarios compartidos entre barcos. |
| **JSON-LD** | `@graph` con `WebPage`, `BreadcrumbList`, `TouristTrip` (itinerario como `ItemList` de `TouristAttraction`), `Product` + `Offer` y `FAQPage`. Generado desde el mismo array que el HTML, así contenido y schema no divergen. | El mismo bloque, escrito en HubL dentro de `{% require_head %}` del módulo (ver `hubspot-reference/`). |
| **Rich results** | `TouristTrip` no es un tipo con resultado enriquecido en Google; se incluye por semántica y se valida en Schema.org Validator. `Product` + `Offer` y `BreadcrumbList` sí son detectados por el Rich Results Test. `FAQPage` es válido pero Google solo muestra el rich result de FAQ a sitios gubernamentales y de salud desde 2023: se incluye por consistencia, sin prometer la visualización. | Igual. |
| **Canonical, OG, robots** | Canonical absoluto, Open Graph y Twitter Card, `lang="en"`, `robots.txt` y `sitemap.xml` con solo la URL indexable. Las páginas de relleno (home, listado) llevan `noindex, follow` para no diluir el prototipo. | Canonical y sitemap nativos; `noindex` por página en Settings → Advanced. |
| **Rendimiento** | Sin frameworks ni fuentes externas; CSS de 6 kB, JS de 1 kB diferido, imágenes WebP con cache inmutable. | Minificación y CDN de HubSpot; evitar módulos de marketplace pesados. |
| **Conversión** | CTA "Request a quote" en hero y al pie, formulario de cotización. | Formulario de HubSpot conectado al CRM; el envío dispara workflow y se mide como conversión en GA4. |

## Diseño: "Galápagos Natural Luxury"

Aunque el diseño no se evalúa, la página se trató como un producto real para el público objetivo (viajeros de EE. UU. de 35+ y alto poder adquisitivo). Dirección visual: fotografía de naturaleza en gran formato, fondos claros cálidos con secciones oscuras puntuales, verde océano como color institucional y cobre como acento reservado a CTA y detalles.

- **Paleta:** océano profundo `#092E32`, verde océano `#1B6465`, blanco cálido `#F5F0E6`, cobre `#C18A59`, carbón `#333A37`. Los tonos de cobre para texto se oscurecen según el tamaño para cumplir WCAG AA (verificado con Lighthouse).
- **Tipografía:** Cormorant Garamond para titulares y numerales, Manrope para lectura y navegación. Ambas autoalojadas en WOFF2 (≈100 kB en total), `font-display: swap`, precargadas.
- **Fotografía real:** 15 fotos de Galápagos de Wikimedia Commons con licencias CC BY, CC BY-SA y CC0, convertidas a WebP en varios anchos (`srcset` + `sizes`) y con atribución en el pie de página. Ninguna muestra el barco ficticio ni al operador. Créditos en `data/photo-credits.json`.
- **Hero:** foto a pantalla completa con la ruta dibujada encima en trazo (islas, hilo de cobre y las ocho escalas numeradas, generada desde las mismas coordenadas que el mapa), doble degradado (vertical y horizontal detrás de la columna de texto) para que el título mantenga contraste AA sobre cualquier zona de la foto; título, CTA y franja de datos (embarque, barco, guías, precio).
- **Logo:** marca SVG inline (anillo de ojo de buey con la silueta de Pinnacle Rock sobre el horizonte y un sol de cobre) con wordmark en Cormorant y subtítulo "M/V · Expedition cruise ship". Sin imagen externa, hereda el color del contexto.
- **Mapa interactivo:** SVG generado en build desde las coordenadas de cada día (`data/itinerary.json`). Los marcadores son enlaces a cada día; al pasar el cursor o enfocar un marcador o un ítem del listado se resalta su contraparte; al hacer scroll por el itinerario el mapa marca el día activo y colorea los tramos ya recorridos. En escritorio el mapa y el índice de días quedan fijos junto al itinerario; en móvil van arriba.
- **Itinerario:** ocho días sin tarjetas repetidas: filas alternadas foto/texto separadas por filetes, dos días "cumbre" (Fernandina y Bartolomé) a ancho completo y los dos días de embarque y desembarque compactos. El ritmo lo fija el papel de cada día en el viaje (`peak` y `compact` en el JSON), no una plantilla. Sin acordeón: todo el contenido es visible e indexable.
- **El barco:** banda a sangre sobre la foto del yate con cuatro cifras grandes y los amenities en dos columnas (datos ilustrativos).
- **Franja de fauna** con scroll-snap, inclusiones, FAQ (acordeón accesible: botón dentro del `h3`, panel con `hidden="until-found"`) y bloque comercial final con precio y formulario.

El CSS sigue la [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) de Chrome, Edge, Firefox y MDN: tokens en `oklch` y colores relativos, `text-wrap: balance`/`pretty`, tipografía fluida con `clamp()` (máximo ≤ 2,5× el mínimo), transiciones discretas (`transition-behavior: allow-discrete`, `@starting-style`), `forced-colors` e impresión. Su escáner de patrones heredados (`npx modern-web-guidance legacy-scan src`) no reporta hallazgos. JavaScript total: 3 kB, solo para el estado `aria-expanded`, la sincronización mapa–itinerario y los deep links.

## Validación

- `npm run check`: 17 comprobaciones en verde (title, meta, H1 único, jerarquía sin saltos, alt y dimensiones en las 15 imágenes, JSON-LD con los 5 tipos, cada pregunta del FAQPage visible en el HTML, 8 días en el `ItemList`).
- Lighthouse móvil local (`docs/lighthouse-mobile.report.html`): Performance 100, Accesibilidad 100, Best Practices 100, SEO 100; CLS 0; peso total ≈ 840 kB con fotos reales.
- **PageSpeed Insights** sobre la URL publicada (2 dic 2026, móvil, 4G lenta emulada): Performance 98, Accesibilidad 100, Best Practices 100, SEO 100; FCP 1,0 s, LCP 1,0 s, TBT 0 ms, CLS 0. Sin datos de campo todavía (sitio nuevo).
- **Rich Results Test** sobre la URL publicada (2 dic 2026): 3 elementos válidos, _Product snippets_, _Merchant listings_ y _Breadcrumbs_. Los únicos avisos son opcionales (`aggregateRating` y `review`, que no se inventan). `FAQPage` no aparece porque Google reserva ese resultado enriquecido a sitios gubernamentales y de salud. Captura: `docs/rich-results-test.png`.
- **Schema Markup Validator**: 0 errores, 0 advertencias; `WebPage`, `Product` y `FAQPage` como entidades raíz, con `BreadcrumbList` y `TouristTrip` enlazados por `@id`. Captura: `docs/schema-validator.png`.

## Licencia

MIT. Prototipo de evaluación; no representa un producto real de GO Galápagos.
