# Barrio Vertical

Las pymes y vecinos de tu edificio, en un solo lugar. Cada vecino tiene su vitrina (ventas o servicios), y los pedidos y reservas terminan en WhatsApp.

> **Estado:** en línea en [barriovertical.cl](https://barriovertical.cl), con Supabase para cuentas, vitrinas y fotos.

## Qué hay

| Ruta | Pantalla |
| --- | --- |
| `/` | Inicio: lo que ofrece Barrio Vertical, cómo funciona y las vitrinas aprobadas |
| `/quiero-mi-vitrina` | Formulario para pedir una vitrina. La foto se achica en el navegador y va al bucket privado `solicitudes` |
| `/entrar` | Entrar con Google (Supabase Auth). Solo entran los correos de la tabla `autorizados` |
| `/panel` | Panel de quien vende: datos de la vitrina y publicaciones con foto |
| `/privacidad` | Política de privacidad (borrador) |
| `/:slug` | Vitrina de un negocio aprobado. Si es de ventas tiene carrito; si es de servicios, agenda |

- **Datos:** Supabase (Postgres + Storage). Lo público es la vitrina aprobada y su WhatsApp; el depto no existe en la base.
- **Quién vende:** solo los correos en `autorizados`. El hook «Before User Created» (`public.hook_solo_autorizados`) rechaza cualquier otro correo al entrar con Google, y las reglas (RLS) no dejan crear vitrinas a nadie más. Una vitrina se publica cuando `aprobada = true`, y eso solo se cambia desde el panel de Supabase.
- **Fotos:** `src/lib/comprimir.ts` deja el lado mayor en 1600 px y guarda en WebP al 80 % (o JPG). Los buckets aceptan hasta 1 MB.
- **Identidad v3 «Un edificio lleno de pequeños negocios»:** crema, oliva y terracota (Fraunces + DM Sans), 8 estilos de tienda en `src/data/estilos.ts`.

## Correr en local

```bash
npm install
npm run dev
```

Crea `.env.local` con:

```bash
VITE_SUPABASE_URL=https://<proyecto>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

## Estructura

```
src/
  data/        tipos, seed (datos demo) y api.ts: la única puerta a los datos
  lib/         horarios, formato CLP, mensajes de WhatsApp, localStorage
  components/  ilustraciones SVG, íconos y piezas compartidas
  pages/       Home, Negocio (tienda y servicio), Panel, NotFound
```

`src/data/api.ts` es la única puerta a Supabase: los componentes solo llaman a esas funciones.

## Próximo

1. Activar Google como proveedor en Supabase y el hook «Before User Created».
2. Agenda real con Google Calendar (permiso sensible: pedirlo solo a quien da servicios).
3. Varios edificios: tabla de condominios y reglas por condominio.

Hecho por [noemimorales.dev](https://noemimorales.dev).

## Ideas para después (dichas por Noemi, 28 dic 2026)

No se construyen todavía:

- Botón «Avísame cuando esté disponible» por correo para productos o servicios agotados.
- Analítica para cada vitrina (visitas al perfil, productos agregados al carrito), por ejemplo con PostHog.
- Apartado de contabilidad en beta («próximamente»).
- Conectar el Google Calendar de cada vitrina para ocultar las horas ocupadas.
- Promociones que se repiten solas (ej. cada lunes a las 18:00) con aviso a los compradores.
- Correos de aviso para Noemi (cuentas borradas, pedidos de datos) con Resend.

## Roles

Al entrar con Google cada persona elige si viene a comprar o a vender:

- **Comprador:** escribe el código del edificio (tabla `edificios`), su nombre, torre, gustos y color. Solo con perfil ve las vitrinas.
- **Vendedor:** su correo tiene que estar en `autorizados`. Arma su vitrina en `/panel`, con tutorial la primera vez.

El perfil se crea con la función `crear_mi_perfil`. El cambio de reglas que abre el login a compradores está en
`supabase/al-publicar-roles.sql` y se aplica al pasar esta versión a producción.
