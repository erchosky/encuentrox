# Changelog

## [0.2.0] - 2026-09-29

### Actualizado

- Node.js 22 → **24 LTS** (`.nvmrc`, `engines`, CI).
- Next.js 15 → **16**: `middleware.ts` pasa a `proxy.ts`, ESLint con configuración plana.
- Prisma 5 → **7**: generador `prisma-client`, driver adapter `pg`, `prisma.config.ts`; el cliente se genera en `lib/generated/` (ignorado por git) y se regenera en `postinstall`.
- Tailwind CSS 3 → **4** (tema en `app/globals.css` con `@theme`).
- Zod 3 → **4**, con mensajes por defecto en español.
- Resto de dependencias a sus últimas versiones.

### Corregido

- Las contraseñas de las cuentas demo no pasaban la validación del login (exigía 8 caracteres también al entrar).
- Pulsar "Continuar" en el paso de contacto enviaba el perfil sin mostrar la vista previa.
- Los errores de validación de pasos ocultos del asistente no se veían: ahora cada paso se valida al avanzar y, al enviar, se salta al primer paso con errores.
- La declaración +18 venía marcada por defecto.
- Quitar una foto al editar la borraba de Storage al instante aunque se abandonara la edición; ahora el servidor la elimina al guardar.
- Rechazar un perfil sin motivo tumbaba el panel de administración; ahora se muestra el error en la tarjeta.
- Los perfiles suspendidos desaparecían del panel y no se podían reactivar.
- Los errores de base de datos en `/admin` y `/dashboard` se ocultaban como listas vacías.
- El dashboard mostraba solo 6 perfiles; los administradores veían formularios de respuesta de perfiles ajenos.
- El contador de imágenes incluía fotos no aprobadas.
- Se aceptaban URLs de imagen arbitrarias en un perfil; ahora solo fotos propias de Storage o las ya existentes.
- Las subidas confiaban en el tipo MIME y el nombre enviados por el navegador; ahora se detecta el tipo por los bytes y el servidor decide el nombre.
- El limitador de peticiones crecía sin límite en memoria.
- Las IPs se guardaban con SHA-256 sin clave (reversible por fuerza bruta); ahora HMAC.
- El límite de intentos de login contaba también los accesos correctos.
- Posible redirección abierta con `callbackUrl` en el login.
- Registro simultáneo con el mismo email devolvía error 500 en vez de 409.
- Los índices de zonas y categorías se cortaban en 6 elementos.
- Cada ficha de perfil consultaba la base dos veces (metadatos y página).
- La cola de moderación no indicaba que había más perfiles de los mostrados y ordenaba los reenvíos por fecha de creación.

### Cambiado

- Columnas duplicadas eliminadas del esquema (`Profile.city/neighborhood/whatsapp/phone`, `Review.comment`, `ReviewReply.comment`, `Report.description`) con migración que conserva los datos.
- `lib/` reorganizado por dominios (`auth`, `db`, `http`, `profiles`, `reviews`, `security`, `storage`…); eliminadas ~200 líneas de código muerto.
- Rutas API reescritas sobre utilidades comunes (`lib/http/api.ts`) para errores, validación y rate limiting.
- Divididos los componentes monolíticos: asistente de publicación, página de perfil, portada, panel de administración y dashboard.
- Formularios con etiquetas asociadas y atributos ARIA en los errores.
- `/publicar` también protegido en el `proxy`.
- Tests ampliados de 5 a 22 y separados por áreas.
- README reescrito, CI con GitHub Actions y `.env.example` limpio de variables sin uso.

## [0.1.0] - 2026-07-22

Versión archivada original. Ver [docs/ARCHIVE_REPORT.md](docs/ARCHIVE_REPORT.md).
