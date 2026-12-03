# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Viajeros de Estados Unidos de 35 años en adelante y alto poder adquisitivo que planifican un viaje de una vez en la vida a Galápagos. Llegan desde Google comparando operadores de cruceros; leen en inglés, en móvil y en escritorio, y deciden en familia o en pareja. Su trabajo en esta página: entender qué van a vivir día a día, confiar en el barco y el equipo, y pedir una cotización sin fricción.

Audiencia secundaria confirmada: el evaluador del caso práctico (equipo de marketing digital de GO Galápagos / Kleintours), que revisa el SEO técnico, la calidad del prototipo y las decisiones explicadas en el README.

## Product Purpose

Página de itinerario de 8 días del M/V Galapagos George, barco ficticio del caso práctico de un operador real de cruceros en Galápagos. Es el prototipo de la Parte 4 del caso: debe demostrar SEO on-page impecable, datos estructurados validados por Google y una experiencia que venda una expedición de primera clase. Éxito: la página rankea para su keyword primaria, los datos estructurados se detectan como válidos y el visitante llega al formulario de cotización.

En producción el sitio correría en HubSpot CMS; el prototipo es HTML estático y documenta cómo se traslada cada decisión a módulos y HubL (`hubspot-reference/`).

## Positioning

Especialista en la ruta oeste del archipiélago (Isabela y Fernandina, las islas más jóvenes y volcánicamente activas, con cormorán no volador, pingüino de Galápagos y las colonias de iguana marina más grandes) con el confort de un barco de primera clase de 100 pasajeros: ascensor, médico a bordo, estabilizadores, guías naturalistas licenciados por el Parque Nacional en proporción 1:16. Esa combinación es también lo que lo diferencia del Galapagos Legend de la misma empresa y evita que compitan por las mismas búsquedas.

## Operating Context

- Keyword primaria de la página: "8 day galapagos cruise" con el diferenciador "western islands"; URL `/itineraries/8-day-galapagos-cruise-western-islands/`.
- Los sitios de visita son reales y siguen el itinerario que autoriza el Parque Nacional Galápagos; pueden cambiar a su discreción.
- Flujo de conversión: botón "Check availability" en el hero, en la columna del mapa y en el cierre, hacia un formulario de cotización (nombre, email, mes, pasajeros). En producción es un formulario de HubSpot conectado al CRM; en el prototipo no envía datos y lo dice.
- Entrega del caso: viernes 4 de diciembre de 2026, 16:00 hora Ecuador. El prototipo se entrega con su URL pública y el repositorio.

## Capabilities and Constraints

- Build estático: `scripts/build.mjs` genera `dist/` desde `data/itinerary.json`. El HTML, el mapa SVG de la ruta y el JSON-LD salen de la misma fuente de datos; cambiar contenido es editar el JSON.
- Sin frameworks ni dependencias de npm. Un CSS (`src/styles.css`) y un JS de mejora progresiva (`src/app.js`, ~3 kB): acordeón accesible de FAQ, sincronización mapa–itinerario, deep links.
- SEO fijado y verificado por `scripts/check.mjs` (17 comprobaciones): title de 30–60 caracteres, meta description de 120–160, un solo H1, jerarquía sin saltos, alt y dimensiones en todas las imágenes, JSON-LD con WebPage, BreadcrumbList, TouristTrip, Product+Offer y FAQPage, preguntas del FAQPage visibles en la página.
- Rendimiento a preservar: Lighthouse móvil 100/100/100/100 en local, PageSpeed Insights 100/100/100/100 sobre la URL publicada, CLS 0, peso total ≈ 840 kB. Fuentes autoalojadas en WOFF2 con subconjunto latino.
- Páginas de relleno (`/`, `/itineraries/`, `/the-ship/`, `/blog/`) existen solo para que los enlaces no den 404; llevan `noindex, follow`.
- Deploy: Vercel, proyecto `galapagos-george`, conectado al repo de GitHub; cada push a `main` redespliega. La URL de producción se inyecta en el build.
- Terminología en inglés de la página: "expedition cruise", "landing sites", "naturalist guides", "panga ride", "wet/dry landing".
- Decisión abierta: la dirección visual no está fijada como compromiso de marca (ver Brand Commitments).

## Brand Commitments

- Nombre del barco: M/V Galapagos George (ficticio, declarado en la página). Marca operadora en el schema (provider, brand, seller): "GO Galápagos", en coherencia con el logo. El usuario pidió el 3 de diciembre de 2026 usar el logo real de GO Galápagos Ecuador en el header y el pie (`public/images/logo-go-galapagos.png`); el aviso de prototipo del pie sigue vigente.
- La dirección visual actual ("Galápagos Natural Luxury": océano profundo, verde océano, blanco cálido, cobre; Cormorant Garamond + Manrope; fotografía real) **no está fijada**: el usuario la dejó abierta a reemplazo por un mundo visual completo si convence más. Cualquier reemplazo mantiene el contenido, el SEO, la accesibilidad y el rendimiento descritos arriba.
- Voz: inglés de EE. UU., concreto y sin superlativos vacíos; nombra especies, sitios y condiciones reales.

## Evidence on Hand

- Fotografías: 15 imágenes reales de Galápagos de Wikimedia Commons con licencias CC BY, CC BY-SA y CC0, específicas de cada sitio del itinerario; autor, licencia y fuente en `data/photo-credits.json` y en el pie de página. Ninguna muestra el barco ficticio ni al operador; en producción se usarían fotos propias.
- Validaciones: Rich Results Test (Product snippets, Merchant listings, Breadcrumbs válidos; FAQ no se muestra por restricción de Google), Schema Markup Validator sin errores, informes de Lighthouse y PageSpeed en `docs/`.
- No hay testimonios, reseñas, precios reales, fechas de salida, datos de cabinas ni cifras del barco: todo dato del barco y de precio es ilustrativo y está marcado como tal. No inventar `aggregateRating`, `review`, logos de prensa ni premios.

## Product Principles

1. Una sola fuente de verdad: contenido visible, mapa y datos estructurados nunca divergen.
2. Vender con evidencia real: fotografía de los sitios, especies concretas, condiciones honestas (exigencia física, qué no incluye).
3. El SEO técnico y el rendimiento son parte del producto, no una capa posterior: nada se entrega si rompe las 17 comprobaciones o baja Lighthouse.
4. Accesibilidad por defecto: funciona sin JavaScript, navegable por teclado, contraste AA, movimiento respetuoso.
5. Diferenciación clara frente al barco hermano: ruta oeste y confort, nunca el mismo contenido con otro nombre.

## Accessibility & Inclusion

WCAG 2.2 AA como piso: contraste verificado con Lighthouse, encabezados que preservan la navegación por lectores de pantalla (botones dentro de los `h3` del FAQ), `prefers-reduced-motion`, `forced-colors`, texto redimensionable (clamp con máximo ≤ 2,5× el mínimo) y controles de tamaño táctil. Público con alta proporción de mayores de 60: tipografía de lectura nunca por debajo de 16 px, serif solo en tamaños grandes.
