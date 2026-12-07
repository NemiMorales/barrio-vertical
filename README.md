# Barrio Vertical

Las pymes y vecinos de tu edificio, en un solo lugar. Cada vecino tiene su vitrina (ventas o servicios), y los pedidos y reservas terminan en WhatsApp.

> **Estado: demo navegable.** Solo front, sin backend ni login. Todos los datos son ficticios.

## Qué hay

| Ruta | Pantalla |
| --- | --- |
| `/` | Inicio: buscador, categorías, publicaciones por horario, promo, vitrinas, feria y "te lo regalo" |
| `/:slug` | Vitrina de un negocio (ej. `/dondeellucho`). Si es de ventas tiene carrito; si es de servicios, agenda |
| `/panel` | Panel del vendedor en modo demo: paleta, link, visibilidad, redes y publicaciones |

- **Carrito artesanal:** se arma el pedido y el botón abre WhatsApp con el mensaje listo (nombre, depto, lista y total). Se guarda en `localStorage`.
- **Horarios:** las publicaciones por horario calculan solas si están disponibles, agotadas por hoy o cuándo vuelven.
- **3 paletas:** `frambuesa`, `oliva` y `cielo`, como variables CSS con `data-theme`.

## Correr en local

```bash
npm install
npm run dev
```

## Probar los pedidos con tu WhatsApp

Los negocios de la demo tienen un número falso. Para que todos los pedidos te lleguen a ti, crea `.env.local`:

```bash
VITE_DEMO_WHATSAPP=56912345678
```

En Vercel se agrega igual en *Settings → Environment Variables*.

## Estructura

```
src/
  data/        tipos, seed (datos demo) y api.ts: la única puerta a los datos
  lib/         horarios, formato CLP, mensajes de WhatsApp, localStorage
  components/  ilustraciones SVG, íconos y piezas compartidas
  pages/       Home, Negocio (tienda y servicio), Panel, NotFound
```

`src/data/api.ts` es la capa que se reemplaza por Supabase en la fase 2: los componentes solo llaman a esas funciones.

## Próximo

1. Validar la demo con vecinos.
2. Supabase: login con aprobación, perfiles, publicaciones con estado y RLS por condominio.
3. Agenda real con Google Calendar.

Hecho por [noemimorales.dev](https://noemimorales.dev).
