# Informe de archivado de EncuentroX

> Documento histórico del archivado de julio de 2026, anterior a la actualización de dependencias y a la reorganización del código. El estado actual está en el [README](../README.md) y en el [CHANGELOG](../CHANGELOG.md).

## Información general

- **Fecha:** 2026-07-22 (Europe/Madrid)
- **Ruta original:** carpeta local del autor (omitida)
- **Producto:** MVP full stack de directorio +18 moderado.
- **Tecnologías:** Next.js 15, React 19, TypeScript, Tailwind 3, NextAuth 4, Prisma 5, PostgreSQL y Supabase Storage opcional.
- **Control de versiones inicial:** no existía repositorio Git; no había rama, commit ni historial disponible.
- **Estado inicial:** build/lint/tipos funcionaban, pero faltaban tests, migraciones, `.gitignore`, runtime fijado, headers de seguridad y documentación de restauración completa. Existían `.env`, `.env.save`, `node_modules` y `.next` dentro de la carpeta original.
- **Estado final:** proyecto reproducible por lockfile, migración inicial, seed protegido, tests, build y flujos principales validados contra PostgreSQL efímero; documentación y copia limpia preparadas.

## Auditoría y correcciones

### Problemas críticos/altos corregidos

1. **Seed destructivo sin protección**
   - Síntoma: `npm run prisma:seed` borraba todas las tablas apuntadas por `DATABASE_URL`.
   - Causa raíz: el script empezaba con `deleteMany()` sin confirmación de entorno.
   - Corrección: exige `ALLOW_DESTRUCTIVE_SEED=true` y rechaza `NODE_ENV=production`.
   - Validación: sin flag termina con código 1; con flag en base efímera crea 4 usuarios, 65 perfiles, 68 reviews y 3 reportes.

2. **Dependencias con vulnerabilidades conocidas**
   - Síntoma: `npm audit` informó 11 vulnerabilidades, 5 altas.
   - Causa raíz: lockfile con Next 15.5.15, NextAuth 4.24.14 y transitivas vulnerables.
   - Corrección: actualización compatible a Next 15.5.21, NextAuth 4.24.15 y transitivas; overrides acotados para `postcss`, `sharp`, `cookie` y `esbuild`.
   - Validación: `npm audit` final informa 0 vulnerabilidades; build y navegador real siguen funcionando.

3. **Permisos basados en rol JWT potencialmente obsoleto**
   - Síntoma: una sesión podía conservar un rol elevado hasta expirar el JWT.
   - Causa raíz: callbacks copiaban el rol al token y los guards confiaban en la sesión.
   - Corrección: el servidor revalida usuario y rol contra PostgreSQL y falla cerrado si no puede comprobarlo; JWT limitado a 24 horas.
   - Validación: una cuenta `ADVERTISER` degradada a `USER` durante una sesión activa fue redirigida de `/dashboard` a `/acceso-denegado`.

### Problemas medios corregidos

1. **No existían migraciones:** se generó `20260722113500_initial` y se aplicó correctamente con `prisma migrate deploy` a una base vacía.
2. **Uploads parciales huérfanos:** un fallo dentro de un lote ahora limpia los objetos ya subidos; todos los archivos se validan antes de empezar.
3. **Moderación parcialmente atómica:** cambio de estado, log y recálculo de métricas de reviews se agrupan en una transacción; destacado y resolución de reportes también agrupan estado y log.
4. **Engagement sin rate limit:** se añadieron límites separados para vistas y clicks.
5. **Previews de imágenes revocadas prematuramente:** el cleanup React ahora usa la lista más reciente solo al desmontar el formulario.
6. **Cabeceras de seguridad ausentes:** se añadieron CSP, protección de framing, `nosniff`, Referrer Policy, Permissions Policy y HSTS en producción.
7. **Configuración Supabase inválida podía romper el build:** el host opcional se analiza de forma segura y solo acepta HTTPS.

### Problemas menores corregidos

- Favicon 404: añadido `app/icon.svg`.
- Avisos de `next/image`: añadidos atributos `sizes` en admin y formulario.
- Avisos de formularios: añadidos atributos `autocomplete`.
- Aviso de smooth scroll: añadido `data-scroll-behavior="smooth"`.
- README con una ruta absoluta obsoleta: sustituido por instrucciones portables.
- Archivo mock no importado y con modelo de datos antiguo: eliminado tras confirmar ausencia de referencias.
- Prisma CLI y `tsx` estaban en dependencias de runtime: movidos a desarrollo.
- Añadidos `.nvmrc`, `.gitignore`, scripts de tipos/tests/validación y 5 tests de regresión.

### Falsos positivos o cambios descartados

- No se realizó una migración mayor a Next 16, Prisma 7, Tailwind 4 o Auth.js 5: aumentaba mucho el riesgo sin ser necesaria para restaurar el proyecto.
- No se aplicó `npm audit fix --force`: proponía downgrades incompatibles; se resolvieron las transitivas de manera acotada.
- No se eliminan recursos por tamaño: los recursos reales del producto son remotos; `node_modules` y `.next` son regenerables.

## Archivos modificados o añadidos

- Aplicación: `app/admin/actions.ts`, `app/admin/page.tsx`, `app/api/profiles/[id]/engagement/route.ts`, `app/api/uploads/profile-images/route.ts`, `app/icon.svg`, `app/layout.tsx`.
- Componentes: `components/auth/login-form.tsx`, `components/auth/register-form.tsx`, `components/forms/publish-form.tsx`.
- Lógica: `lib/auth.ts`, `lib/profile-metrics.ts`.
- Datos: `prisma/seed.ts`, `prisma/migrations/20260722113500_initial/migration.sql`, `prisma/migrations/migration_lock.toml`.
- Reproducibilidad: `package.json`, `package-lock.json`, `.nvmrc`, `.gitignore`, `.env.example`.
- Calidad/documentación: `tests/core.test.ts`, `README.md`, `ARCHIVE_REPORT.md`.
- Eliminado: `lib/mock-data.ts`, confirmado sin imports ni referencias activas.

## Dependencias

- Next actualizado dentro de la misma línea 15.5.
- NextAuth actualizado dentro de la misma línea 4.24.
- Transitivas vulnerables actualizadas mediante lockfile/overrides compatibles.
- Prisma 5 y `tsx` movidos a `devDependencies`.
- Se conservaron versiones mayores antiguas para evitar migraciones de arquitectura no necesarias.

## Seguridad y credenciales

- Detectados `.env` y `.env.save` en la carpeta original. `.env.save` contiene una copia/edición duplicada de configuración local.
- No se muestran ni copian sus valores en este informe.
- Ambos se excluyen de la copia limpia y del ZIP; `.env.example` contiene solo nombres y ejemplos seguros.
- No había repositorio Git, por lo que no se pudo comprobar historial de secretos.
- Se recomienda rotar `NEXTAUTH_SECRET` antes de cualquier uso futuro porque existe en más de un archivo local original.
- Las variables Supabase sensibles estaban vacías durante la auditoría; Storage no pudo probarse.

## Limpieza para archivo

La copia limpia excluye:

- `.env`, `.env.save` y cualquier `.env.*` salvo `.env.example`.
- `node_modules` (aprox. 644 MB inicialmente).
- `.next` (aprox. 371 MB inicialmente).
- `.DS_Store`, `.playwright-cli`, logs, caches, outputs, bases locales, backups y archivos comprimidos internos.

Se conservan código, lockfile, esquema, migración, seed, tests, documentación, configuración y recursos esenciales.

## Validaciones ejecutadas

| Comprobación | Comando / método | Estado | Resultado |
| --- | --- | --- | --- |
| Instalación limpia | `npm ci` | SUPERADA | 455 paquetes instalados desde lockfile |
| Esquema Prisma | `npx prisma validate` | SUPERADA | Esquema válido |
| Migración limpia | `npx prisma migrate deploy` sobre PostgreSQL efímero | SUPERADA | Migración inicial aplicada y schema al día |
| Seed bloqueado | `npm run prisma:seed` sin flag | SUPERADA | Rechazado con código 1, como se esperaba |
| Seed autorizado | `ALLOW_DESTRUCTIVE_SEED=true npm run prisma:seed` | SUPERADA | Datos demo creados en base efímera |
| Lint | `npm run lint` | SUPERADA | Sin errores |
| Tipos | `npm run typecheck` | SUPERADA | Sin errores |
| Tests | `npm test` | SUPERADA | 5/5 tests pasan |
| Dependencias | `npm audit` | SUPERADA | 0 vulnerabilidades |
| Build producción | `npm run build` | SUPERADA | Compilación y rutas correctas |
| Navegador real | Playwright CLI | SUPERADA | Home, login, registro, dashboard, publicación, admin y permisos |
| APIs | Requests locales | SUPERADA | 401/400/201/429 esperados y headers presentes |
| Supabase Storage | No ejecutada | BLOQUEADA | No había URL/service role de prueba |
| Producción real | No ejecutada | NO APLICABLE | No existe despliegue configurado |

## Problemas pendientes

1. **Alta:** revisión legal real, consentimiento, cookies y protocolo de retirada.
2. **Alta para escala:** rate limiting distribuido y proxy confiable para IP.
3. **Alta para datos reales:** backups, observabilidad, alertas y retención/privacidad de métricas e IP hashes.
4. **Media:** verificación de email, recuperación de contraseña y protección reforzada de cuentas admin.
5. **Media:** validación binaria/escaneo de imágenes y estrategia privada/firmada para Storage.
6. **Media:** las páginas públicas convierten un fallo de base en catálogo vacío; falta estado operativo explícito.
7. **Media:** una base antigua creada por `db push` debe baselinar la migración inicial después de comparar esquemas.
8. **Baja:** evaluar full-text search en PostgreSQL para volumen real.

## Restauración

1. Verifica el SHA-256 entregado junto al ZIP.
2. Descomprime y entra en la única carpeta raíz.
3. Ejecuta `nvm use` y `npm ci`.
4. Copia `.env.example` a `.env` y configura secretos nuevos.
5. Crea PostgreSQL y ejecuta `npx prisma migrate deploy`.
6. Opcionalmente ejecuta el seed solo en local con `ALLOW_DESTRUCTIVE_SEED=true`.
7. Ejecuta `npm run validate` y `npm run dev`.

El hash SHA-256 definitivo se calcula después de cerrar el ZIP y se entrega fuera del propio archivo para evitar una referencia circular que alteraría el hash.
