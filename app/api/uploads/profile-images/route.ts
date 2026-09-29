import { NextResponse } from "next/server";
import {
  ApiError,
  enforceRateLimit,
  handleApi,
  HOUR_MS,
  parseJsonBody,
  requireProfileManager,
} from "@/lib/http/api";
import { PROFILE_IMAGE_LIMITS } from "@/lib/profiles/constants";
import {
  ImageValidationError,
  isOwnedStoragePath,
  isStorageConfigured,
  removeProfileImages,
  uploadProfileImage,
  validateImageFile,
} from "@/lib/storage/profile-images";
import { deleteUploadSchema } from "@/lib/validations";

/** Sube un lote de fotos a la carpeta del usuario. Si algo falla, no deja subidas a medias. */
export function POST(request: Request) {
  return handleApi(async () => {
    const session = await requireProfileManager("No tienes permisos para subir imágenes");
    if (!isStorageConfigured()) {
      throw new ApiError(
        "Supabase Storage no está configurado. Puedes continuar y se usarán imágenes de ejemplo.",
        503,
      );
    }

    const formData = await request.formData();
    const files = formData.getAll("files").filter((entry): entry is File => entry instanceof File);
    if (files.length === 0) {
      throw new ApiError("No se recibieron imágenes", 400);
    }
    if (files.length > PROFILE_IMAGE_LIMITS.maxCount) {
      throw new ApiError("Has superado el número máximo de imágenes", 400);
    }
    const validationError = files.map(validateImageFile).find(Boolean);
    if (validationError) {
      throw new ApiError(validationError, 400);
    }

    enforceRateLimit({
      scope: "upload-images",
      request,
      userId: session.user.id,
      limit: 20,
      windowMs: HOUR_MS,
      message: "Demasiadas subidas de imágenes.",
    });

    const uploaded: Awaited<ReturnType<typeof uploadProfileImage>>[] = [];
    try {
      for (const file of files) {
        uploaded.push(await uploadProfileImage({ file, ownerId: session.user.id }));
      }
    } catch (error) {
      await removeProfileImages(uploaded.map((image) => image.storagePath)).catch(() => undefined);
      if (error instanceof ImageValidationError) {
        throw new ApiError(error.message, 400);
      }
      throw error;
    }

    return NextResponse.json({ images: uploaded }, { status: 201 });
  }, "No se pudieron subir las imágenes");
}

/** Borra una foto recién subida que el usuario descarta antes de guardar el perfil. */
export function DELETE(request: Request) {
  return handleApi(async () => {
    const session = await requireProfileManager("No tienes permisos para borrar imágenes");
    const { storagePath } = await parseJsonBody(request, deleteUploadSchema, "Ruta de imagen inválida");
    if (!isOwnedStoragePath(storagePath, session.user.id)) {
      throw new ApiError("No puedes borrar imágenes ajenas", 403);
    }

    await removeProfileImages([storagePath]);
    return NextResponse.json({ ok: true });
  }, "No se pudo borrar la imagen");
}
