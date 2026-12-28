# Barrio Vertical

Las pymes y vecinos de tu edificio, en un solo lugar. Cada vecino tiene su vitrina (ventas o servicios), y los pedidos y reservas terminan en WhatsApp.

> **Estado: en línea sin login** en [barriovertical.cl](https://barriovertical.cl). Solo front, sin backend. Todos los datos son ficticios.
>
> Lo único de contacto que se publica es el WhatsApp de cada negocio o servicio. El depto nunca aparece en la página.

## Qué hay

| Ruta | Pantalla |
| --- | --- |
| `/` | Inicio: buscador, categorías, publicaciones por horario, promo, vitrinas, feria y "te lo regalo" |
| `/:slug` | Vitrina de un negocio (ej. `/dondeellucho`). Si es de ventas tiene carrito; si es de servicios, agenda |
| `/panel` | Panel del vendedor en modo demo: publicar con foto o ícono, Hay / Se acabó hoy / No hay, estilo, link, Instagram |
| `/como-vender` | Guía para quienes quieren vender u ofrecer servicios (para compartir) |
| `/entrar` | Apagada por ahora (vuelve al inicio). La pantalla de entrada queda en `src/pages/Entrar.tsx` para cuando haya login |

- **Sin login por ahora:** todas las vitrinas se ven igual para todos. Se muestra el WhatsApp del negocio y nunca el depto. El nombre y depto de quien compra van solo dentro del mensaje de WhatsApp. «Solo el edificio» y el WhatsApp oculto vuelven cuando haya login (fase 2).
- **Carrito artesanal:** se arma el pedido y el botón abre WhatsApp con el mensaje listo (nombre, depto, lista y total). Se guarda en `localStorage`.
- **Horarios:** las publicaciones por horario calculan solas si están disponibles, agotadas por hoy o cuándo vuelven.
- **Identidad v3 «Un edificio lleno de pequeños negocios»:** la marca usa crema, oliva y terracota (Fraunces + DM Sans), con ilustraciones SVG propias (edificio, toldo, productos).
- **8 estilos de tienda** según lo que venden (`horno`, `tierra`, `botanica`, `glow`, `pro`, `noche`, `lavanda`, `sol`), como variables CSS con `data-theme`. El toldo usa el color original y los botones una versión más profunda para cumplir contraste AA. Están en `src/data/estilos.ts`.
- **Responsive:** móvil primero; en escritorio hay menú arriba, grillas y el pedido o la agenda en un panel lateral fijo.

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

Para el botón «Quiero mi vitrina» de `/como-vender`, define `VITE_CONTACTO_WHATSAPP` con el WhatsApp de Barrio Vertical. Sin esa variable, la página pide responder el mensaje del grupo del edificio.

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
