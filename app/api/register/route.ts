import { hash } from "bcryptjs";
import { NextResponse } from "next/server";
import prisma from "@/lib/db/prisma";
import { Prisma } from "@/lib/generated/prisma/client";
import { UserRole } from "@/lib/generated/prisma/enums";
import { ApiError, enforceRateLimit, handleApi, parseJsonBody } from "@/lib/http/api";
import { registerSchema } from "@/lib/validations";

const BCRYPT_COST = 12;

/** Registro con email y contraseña. Nunca permite crear administradores. */
export function POST(request: Request) {
  return handleApi(async () => {
    const input = await parseJsonBody(request, registerSchema);
    enforceRateLimit({
      scope: "register",
      request,
      limit: 5,
      windowMs: 15 * 60 * 1000,
      message: "Demasiados intentos de registro.",
    });

    try {
      await prisma.user.create({
        data: {
          name: input.name,
          email: input.email,
          passwordHash: await hash(input.password, BCRYPT_COST),
          role: input.role === "ADVERTISER" ? UserRole.ADVERTISER : UserRole.USER,
        },
      });
    } catch (error) {
      // Violación del índice único del email (también cubre dos registros simultáneos).
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new ApiError("Ya existe una cuenta con ese email", 409);
      }
      throw error;
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  }, "No se pudo crear la cuenta");
}
