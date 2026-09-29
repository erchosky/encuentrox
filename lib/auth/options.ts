import { compare } from "bcryptjs";
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import prisma from "@/lib/db/prisma";
import { UserRole } from "@/lib/generated/prisma/enums";
import { applyRateLimit, createRateLimitKey, resetRateLimit } from "@/lib/security/rate-limit";
import { loginSchema } from "@/lib/validations";

const LOGIN_WINDOW_MS = 15 * 60 * 1000;

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60,
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials, request) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        // Dos límites: por cuenta+IP (fuerza bruta a una cuenta) y por IP
        // (una misma IP probando muchas cuentas distintas).
        const accountKey = createRateLimitKey({ request, email: parsed.data.email });
        const ipKey = createRateLimitKey({ request });
        const byAccount = applyRateLimit({ scope: "login", key: accountKey, limit: 5, windowMs: LOGIN_WINDOW_MS });
        const byIp = applyRateLimit({ scope: "login-ip", key: ipKey, limit: 30, windowMs: LOGIN_WINDOW_MS });

        if (!byAccount.success || !byIp.success) {
          const retryAfter = Math.max(byAccount.retryAfterSeconds, byIp.retryAfterSeconds);
          throw new Error(`RATE_LIMIT:${retryAfter}`);
        }

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
          select: { id: true, email: true, name: true, role: true, passwordHash: true },
        });

        const isValid = user?.passwordHash ? await compare(parsed.data.password, user.passwordHash) : false;
        if (!user || !isValid) {
          return null;
        }

        // Un login correcto no debe consumir el cupo de intentos de su cuenta.
        resetRateLimit("login", accountKey);
        return { id: user.id, email: user.email, name: user.name, role: user.role };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.role = (user as { role?: UserRole }).role ?? UserRole.USER;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";
        session.user.role = (token.role as UserRole | undefined) ?? UserRole.USER;
      }
      return session;
    },
  },
};
