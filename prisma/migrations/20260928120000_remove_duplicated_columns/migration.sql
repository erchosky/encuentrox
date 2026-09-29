-- Elimina columnas duplicadas que la aplicación escribía siempre con el mismo valor.
-- Antes de borrar cada columna se copia su valor a la columna canónica si esta está vacía,
-- para que ninguna base existente pierda datos.

-- Profile: el contacto canónico es contact*; ciudad y zona viven en Location.
UPDATE "Profile"
SET "contactWhatsapp" = COALESCE(NULLIF("contactWhatsapp", ''), "whatsapp"),
    "contactPhone"    = COALESCE(NULLIF("contactPhone", ''), "phone");

ALTER TABLE "Profile" DROP COLUMN "city",
DROP COLUMN "neighborhood",
DROP COLUMN "phone",
DROP COLUMN "whatsapp";

-- Report: el texto libre canónico es details.
UPDATE "Report" SET "details" = COALESCE(NULLIF("details", ''), "description");
ALTER TABLE "Report" DROP COLUMN "description";

-- Review y ReviewReply: el texto canónico es content.
UPDATE "Review" SET "content" = COALESCE(NULLIF("content", ''), "comment", '');
ALTER TABLE "Review" DROP COLUMN "comment";

UPDATE "ReviewReply" SET "content" = COALESCE(NULLIF("content", ''), "comment", '');
ALTER TABLE "ReviewReply" DROP COLUMN "comment";
