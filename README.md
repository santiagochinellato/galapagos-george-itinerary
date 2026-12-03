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

## Diseño: "Voyage Log"

Rediseño completo hecho con el flujo de [Impeccable](https://impeccable.style): `PRODUCT.md` con la verdad del producto, tirada de direcciones con retadores, página de decisión, contrato de dirección en `.impeccable/surfaces/`, revisión de cierre por un revisor independiente y `DESIGN.md` derivado del código final. El mundo elegido por el usuario (tercera mano, registro familiar, fotografía al mando) es el **diario de travesía** que los operadores de expedición entregan al terminar un viaje, escrito aquí antes del viaje como su promesa.

- **Tesis:** cada día es una entrada del log con posición, hora de desembarco, sitio y la fotografía que lo prueba. La página abre con la primera plancha y el índice de las ocho entradas, no con un hero y una fila de tarjetas.
- **Paleta:** papel `#f8f8f6`, tinta `#111a1c`, océano `#1b6465` para toda línea de datos, etiqueta y filete; bermellón `#c8402b` solo para las marcas de avistamiento y la acción principal. Sin degradados salvo el scrim de las fotos.
- **Tipografía:** Libre Caslon Display (solo redonda) para títulos; Archivo para datos, texto y controles, con cifras tabulares en todo número. Ambas autoalojadas en WOFF2 (`public/fonts`).
- **Componentes:** línea de datos (`DAY · LAT/LONG · HORA · SITIO`), entrada del log (cabecera, plancha 16:9 con pie, cuerpo a dos columnas), índice con punto de avistamiento, plano de posiciones (el mapa SVG generado desde las coordenadas, que muestra la línea de datos de la entrada activa), tabla de características del buque, formulario de pasaje enmarcado.
- **Fotografía:** 15 fotos reales de Wikimedia Commons (CC BY, CC BY-SA, CC0) de los sitios del itinerario, en WebP con `srcset` y créditos en el pie; cada plancha va rotulada con lo que muestra. Ninguna muestra el barco ficticio.
- **Logo:** la marca de GO Galápagos Ecuador, aportada por el autor del caso (`public/images/logo-go-galapagos.webp`).
- **Interacción:** los marcadores del plano son enlaces a cada día; al recorrer el log, el plano marca la posición activa, colorea los tramos navegados y actualiza su línea de datos; las filas del índice se encienden. Un solo momento de movimiento: los puntos de avistamiento de cada entrada laten una vez al entrar en pantalla, nunca con `prefers-reduced-motion`.
- **Accesibilidad:** contraste AA verificado, acordeón de FAQ con el botón dentro del `h3` y `hidden="until-found"`, sin kickers sobre los títulos ni numerales decorativos, texto funcional ≥ 13 px, `forced-colors` e impresión.

El CSS sigue además la [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) de Chrome, Edge, Firefox y MDN (tokens en `oklch`, `text-wrap`, transiciones discretas, `@starting-style`); su escáner de patrones heredados no reporta hallazgos. JavaScript total: 3 kB.

## Validación

- `npm run check`: 17 comprobaciones en verde (title, meta, H1 único, jerarquía sin saltos, alt y dimensiones en las 15 imágenes, JSON-LD con los 5 tipos, cada pregunta del FAQPage visible en el HTML, 8 días en el `ItemList`).
- Lighthouse móvil local (`docs/lighthouse-mobile.report.html`): Accesibilidad 100, Best Practices 100, SEO 100; Performance 92–100 según la corrida (el LCP simulado localmente oscila; el dato que vale es el de PageSpeed sobre la URL real).
- **PageSpeed Insights** sobre la URL publicada (3 dic 2026, móvil, 4G lenta emulada, diseño Voyage Log): Performance 100, Accesibilidad 100, Best Practices 100, SEO 100; FCP 0,9 s, LCP 1,7 s, TBT 0 ms, CLS 0. Sin datos de campo todavía (sitio nuevo).
- **Rich Results Test** sobre la URL publicada (2 dic 2026): 3 elementos válidos, _Product snippets_, _Merchant listings_ y _Breadcrumbs_. Los únicos avisos son opcionales (`aggregateRating` y `review`, que no se inventan). `FAQPage` no aparece porque Google reserva ese resultado enriquecido a sitios gubernamentales y de salud. Captura: `docs/rich-results-test.png`.
- **Schema Markup Validator**: 0 errores, 0 advertencias; `WebPage`, `Product` y `FAQPage` como entidades raíz, con `BreadcrumbList` y `TouristTrip` enlazados por `@id`. Captura: `docs/schema-validator.png`.

## Licencia

MIT. Prototipo de evaluación; no representa un producto real de GO Galápagos.
