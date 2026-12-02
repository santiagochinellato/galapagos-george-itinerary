# Referencia HubSpot: cómo se traslada el prototipo

Carpeta **ilustrativa**, no desplegada en una cuenta de HubSpot. Muestra la correspondencia uno a uno entre el prototipo estático y un módulo personalizado de HubSpot CMS.

| Prototipo | HubSpot CMS |
|---|---|
| `data/itinerary.json` (días, FAQ, precio, imágenes) | `fields.json` del módulo: campos simples + dos grupos repetibles (`days`, `faqs`) |
| `scripts/build.mjs` (plantilla JS que genera HTML y JSON-LD) | `module.html` en HubL: `{% for day in module.days %}` renderiza el HTML y el `<script type="application/ld+json">` |
| Title, meta description, canonical | Ajustes de la página en HubSpot (pestaña Settings → SEO); el canonical lo genera HubSpot por defecto |
| `dist/sitemap.xml`, `robots.txt` | Nativos de HubSpot (Settings → Website → Pages → SEO & Crawlers) |
| Redirecciones (`vercel.json`) | Settings → Website → Domains & URLs → URL Redirects |
| Reutilización entre barcos | El mismo módulo sirve para cualquier itinerario de cualquier barco; alternativa: tabla HubDB `itineraries` + plantilla dinámica (`dynamic_page_hubdb_table_id`) |

Flujo de trabajo propuesto: HubSpot CLI (`hs project create` o `hs create module`), desarrollo local, `hs upload`, prueba en Developer Sandbox gratuito, validación con Rich Results Test sobre la URL de staging y publicación.
