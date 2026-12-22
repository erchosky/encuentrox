# EncuentroX

**Prototipo de directorio para mayores de 18, con búsqueda por zonas y moderación.**

![Portada con el buscador por ciudad, barrio y categoría](docs/capturas/inicio.webp)

| Estado | Dónde funciona | Hecho con |
| --- | --- | --- |
| 🚬 Sin terminar | Navegador, móvil y escritorio | Next.js, TypeScript, Prisma y PostgreSQL |

Este es un proyecto de directorio web para mayores de 18 años. La idea es reunir perfiles, búsquedas por zonas, reseñas y filtros en una misma web, con una parte para gestionar los anuncios y otra para moderarlos.

Los perfiles tienen que pasar una revisión antes de aparecer públicamente. Sigue siendo un MVP y queda trabajo por hacer antes de utilizarlo con usuarios o datos reales.

Directorio web para mayores de 18 años con perfiles, búsqueda por zonas, reseñas y moderación. Reúne el catálogo público y la gestión de anuncios en una misma aplicación.

Es un MVP en desarrollo. Antes de trabajar con personas o datos reales, revisa los [límites conocidos](#límites) y la configuración de publicación.

[Así se ve](#así-se-ve) · [Qué puedes hacer](#qué-puedes-hacer) · [Por dónde empezaría](#por-dónde-empezaría) · [Cómo arrancarlo paso a paso](#cómo-arrancarlo-paso-a-paso) · [Variables de entorno](#variables-de-entorno) · [Fotos con Supabase Storage (opcional)](#fotos-con-supabase-storage-opcional) · [Comandos disponibles](#comandos-disponibles) · [Integración continua](#integración-continua)

## Así se ve

**Resultados**

![Fichas con filtros laterales](docs/capturas/buscar.webp)

**Panel del anunciante**

![Métricas y recomendaciones](docs/capturas/panel.webp)

**Ciudades y barrios**

![Navegación por zonas](docs/capturas/zonas.webp)

**En el móvil**

<img src="docs/capturas/movil.webp" alt="Resultados en un móvil" width="300">

*Los perfiles son inventados y las imágenes son ilustraciones abstractas: no aparece ninguna persona real.*

## Qué puedes hacer

| Rol | Puede… |
| --- | --- |
| **Visitante** | Explorar la portada, buscar con filtros (`/buscar`), navegar por zonas (`/zonas`) y categorías (`/categorias`), ver fichas (`/perfil/...`), dejar reseñas y reportar perfiles o reseñas. |
| **Usuario** (`USER`) | Lo mismo, con sesión iniciada. |
| **Anunciante** (`ADVERTISER`) | Publicar y editar sus perfiles con un asistente de 7 pasos (`/publicar`), subir fotos, ver sus métricas (visitas y clicks de contacto) y responder reseñas desde `/dashboard`. |
| **Administrador** (`ADMIN`) | Aprobar, rechazar (con motivo) o suspender perfiles, moderar reseñas, marcar destacados y resolver reportes desde `/admin`. Todo queda registrado en un historial. |

Reglas importantes:

- Todo perfil nuevo o editado vuelve a quedar **pendiente de moderación**. Solo los perfiles aprobados son públicos.
- Nunca se muestra una dirección exacta, solo ciudad y barrio.
- Nadie puede registrarse como administrador desde la web.

## Por dónde empezaría

El flujo que mejor explica el proyecto es crear una ficha ficticia, entrar al panel de moderación y comprobar cómo aparece en el listado después de aprobarla. La configuración de base de datos y el uso de datos de ejemplo están explicados más abajo.

## Cómo arrancarlo paso a paso

### 1. Requisitos

- **Node.js 24** y npm 10 o superior. Si usas [nvm](https://github.com/nvm-sh/nvm), `nvm use` lee la versión del archivo `.nvmrc`.
- **PostgreSQL 16** (o cualquier versión reciente). Puedes instalarlo con Homebrew (`brew install postgresql@16`), con el instalador oficial o con Docker:

  ```bash
  docker run --name encuentrox-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=encuentrox -p 5432:5432 -d postgres:16
  ```

### 2. Descargar e instalar dependencias

```bash
git clone https://github.com/erchosky/encuentrox.git encuentrox
cd encuentrox
nvm use        # opcional
npm ci
```

`npm ci` también genera el cliente de Prisma automáticamente (`postinstall`). Si npm 11 avisa de *install scripts* de dependencias sin aprobar (esbuild, Prisma…), puedes ignorarlo: el proyecto no los necesita.

### 3. Configurar las variables de entorno

```bash
cp .env.example .env
```

Abre `.env` y ajusta como mínimo:

- `DATABASE_URL`: la conexión a tu PostgreSQL. Con el comando de Docker anterior el valor de ejemplo ya sirve.
- `NEXTAUTH_SECRET`: un secreto aleatorio. Genéralo con `openssl rand -base64 32`.

El resto de variables se explican en la tabla de [Variables de entorno](#variables-de-entorno).

### 4. Crear las tablas

```bash
npm run db:deploy
```

### 5. Cargar datos de ejemplo (opcional)

El seed **borra todo el contenido de la base** y crea 65 perfiles, reseñas, reportes y cuentas de prueba. Úsalo solo en una base local:

```bash
ALLOW_DESTRUCTIVE_SEED=true npm run db:seed
```

Cuentas creadas por el seed (solo para desarrollo local):

| Rol | Email | Contraseña |
| --- | --- | --- |
| Administrador | `admin@encuentrox.test` | `admin1234` |
| Anunciante | `anunciante@encuentrox.test` | `demo1234` |
| Anunciante | `estudio@encuentrox.test` | `demo1234` |
| Usuario | `usuario@encuentrox.test` | `user1234` |

### 6. Arrancar

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000). Para probar la versión de producción en local:

```bash
npm run build
npm start
```

## Variables de entorno

| Variable | ¿Obligatoria? | Para qué sirve |
| --- | --- | --- |
| `DATABASE_URL` | Sí | Conexión a PostgreSQL. |
| `NEXTAUTH_URL` | Sí en producción | URL pública de la app (`http://localhost:3000` en local). |
| `NEXTAUTH_SECRET` | Sí | Firma las sesiones. Nunca uses el valor de ejemplo. |
| `IP_HASH_SECRET` | Recomendada | Clave para seudonimizar las IPs de visitas y reportes (HMAC). Si falta se usa `NEXTAUTH_SECRET`. |
| `NEXT_PUBLIC_SUPABASE_URL` | Solo con Storage | URL del proyecto de Supabase. También autoriza su dominio en `next/image` y en la CSP. |
| `SUPABASE_SERVICE_ROLE_KEY` | Solo con Storage | Clave privada de Supabase, usada **solo en el servidor**. |
| `SUPABASE_STORAGE_BUCKET` | Solo con Storage | Bucket de las fotos (por defecto `profile-images`). |
| `ALLOW_DESTRUCTIVE_SEED` | No | Desbloquea el seed. Déjala en `false` y actívala solo en el comando. |

## Fotos con Supabase Storage (opcional)

Sin configurar Storage todo funciona: el asistente muestra una vista previa de las fotos y el perfil se guarda con imágenes de ejemplo. Para guardar fotos reales:

1. Crea un proyecto en [Supabase](https://supabase.com) y un bucket público llamado `profile-images`.
2. Rellena `NEXT_PUBLIC_SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` en `.env`.
3. Reinicia la app.

El servidor comprueba el tipo real de cada archivo por sus primeros bytes (JPG, PNG o WEBP), limita tamaño y número, decide el nombre del archivo y solo acepta en un perfil fotos subidas por su propio dueño.

## Comandos disponibles

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo. |
| `npm run build` | Build de producción. |
| `npm start` | Arranca el build de producción. |
| `npm run lint` | ESLint. |
| `npm run typecheck` | Comprobación de tipos. |
| `npm test` | Tests unitarios. |
| `npm run validate` | Lint + tipos + tests + build (lo mismo que la CI). |
| `npm run db:deploy` | Aplica las migraciones pendientes. |
| `npm run db:migrate` | Crea una migración nueva tras cambiar `prisma/schema.prisma` (desarrollo). |
| `npm run db:seed` | Carga los datos de ejemplo (exige `ALLOW_DESTRUCTIVE_SEED=true`). |
| `npm run db:studio` | Explorador visual de la base de datos. |

## Integración continua

`.github/workflows/ci.yml` ejecuta en cada push y pull request: instalación, lint, tipos, tests, migraciones y seed contra un PostgreSQL temporal, y build.

## Con qué está hecho

| Área | Tecnología |
| --- | --- |
| Runtime | Node.js 24 LTS (mínimo 22.12) |
| Framework | Next.js 16 (App Router), React 19, TypeScript estricto |
| Estilos | Tailwind CSS 4 |
| Formularios y validación | React Hook Form + Zod 4 (los mismos esquemas en cliente y servidor) |
| Autenticación | NextAuth 4 con email y contraseña (sesiones JWT, contraseñas con bcrypt) |
| Base de datos | PostgreSQL + Prisma 7 (driver adapter `pg`) |
| Imágenes | `next/image`; Supabase Storage opcional |
| Tests | Test runner nativo de Node ejecutado con `tsx` |

## Cómo está organizado

```text
app/                     Rutas (App Router)
  api/                   Endpoints REST: perfiles, reviews, reportes, subidas, registro, auth
  admin/                 Panel de moderación y sus Server Actions
  dashboard/             Panel del anunciante
  publicar/              Alta y edición de perfiles
  buscar/ zonas/ categorias/ perfil/   Catálogo público
components/
  admin/ dashboard/      Piezas de cada panel
  publish/               Asistente de publicación (pasos, fotos, vista previa)
  profile/ search/ home/ Catálogo público
  ui/                    Botones, inputs, tarjetas…
lib/
  auth/                  Configuración de NextAuth, sesión, roles y guards
  db/                    Cliente de Prisma
  http/                  Utilidades comunes de las rutas API (errores, validación, rate limit)
  profiles/              Consultas, escritura, mapeo, orden y métricas de perfiles
  reviews/               Reviews, respuestas y reportes
  security/              IP del cliente, rate limiting y saneado de texto
  storage/               Subida y validación de fotos
  admin/ dashboard/ search/            Datos de cada pantalla
  validations.ts         Esquemas Zod compartidos
prisma/
  schema.prisma          Modelo de datos
  migrations/            Historial de migraciones
  seed.ts                Datos de ejemplo
proxy.ts                 Primera barrera de acceso a /admin, /dashboard y /publicar
tests/                   Tests unitarios
docs/                    Documentación histórica
```

## Seguridad

- Validación en servidor de todas las entradas con Zod y saneado de texto.
- Roles revalidados contra la base en cada petición: el `proxy` solo es la primera barrera y cada página, API y Server Action vuelve a comprobar permisos.
- Contraseñas con bcrypt; límite de intentos de login por cuenta y por IP que se reinicia al entrar correctamente.
- Rate limiting en registro, publicación, reseñas, reportes, subidas y métricas.
- IPs guardadas solo como HMAC con clave (no reversibles).
- Redirección tras login restringida a rutas internas.
- Cabeceras CSP, `X-Frame-Options`, `nosniff`, Referrer-Policy, Permissions-Policy y HSTS en producción.

## Límites

- **No está listo para producción.** Los textos legales son de ejemplo y requieren revisión jurídica.
- El rate limiting vive en memoria de cada proceso. Con varias instancias o serverless hace falta un almacén compartido (Redis, Upstash…).
- La IP del cliente se lee de `x-forwarded-for`, así que la app debe estar detrás de un proxy que la sobrescriba (Vercel, Nginx, Cloudflare…).
- No hay verificación de email, recuperación de contraseña ni 2FA.
- Las fotos subidas y descartadas sin guardar el perfil pueden quedar huérfanas en Storage.
- La búsqueda de texto usa `contains`; con mucho volumen convendría búsqueda full-text.

## Historial

Los cambios están en [CHANGELOG.md](CHANGELOG.md).
