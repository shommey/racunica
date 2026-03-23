import { db } from "@/server/db";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { env } from "@/env";
import { type DefaultSession, type NextAuthConfig } from "next-auth";
import Nodemailer from "next-auth/providers/nodemailer";
import AuthentikProvider from "next-auth/providers/authentik";
import Credentials from "next-auth/providers/credentials";
import { DEMO_USER_ID } from "@/lib/utils";

/**
 * Module augmentation for `next-auth` types. Allows us to add custom properties to the `session`
 * object and keep type safety.
 *
 * @see https://next-auth.js.org/getting-started/typescript#module-augmentation
 */
declare module "next-auth" {
  interface Session extends DefaultSession {
    user: {
      id: string;
    } & DefaultSession["user"];
  }
}

const getProviders = () => {
  const providers = [];

  if (env.PROVIDERS_ENABLE_MAGIC_LINK === "true") {
    providers.push(
      Nodemailer({
        server: {
          host: env.EMAIL_SERVER_HOST,
          port: env.EMAIL_SERVER_PORT,
          auth: {
            user: env.EMAIL_SERVER_USER,
            pass: env.EMAIL_SERVER_PASSWORD,
          },
        },
        from: env.EMAIL_FROM,
        name: "Magic Link",
      }),
    );
  }

  if (env.PROVIDERS_ENABLE_AUTHENTIK === "true") {
    providers.push(AuthentikProvider({
      clientId: env.AUTHENTIK_CLIENT_ID,
      clientSecret: env.AUTHENTIK_SECRET,
      issuer: env.AUTHENTIK_ISSUER,
      allowDangerousEmailAccountLinking: true
    }));
  }

  if (env.ENABLE_DEMO_ACCOUNT === "true") {
    providers.push(
      Credentials({
        name: "Username & Password",
        credentials: {
          email: { label: "Email", type: "text" },
          password: { label: "Password", type: "password" },
        },
        async authorize(credentials) {
          if (credentials.email !== "demo" || credentials.password !== "demo") {
            return null;
          }

          const demoUser = await db.user.findUnique({
            where: { id: DEMO_USER_ID },
          });

          return demoUser;
        },
      }),
    );
  }

  return providers;
};

/**
 * Options for NextAuth.js used to configure adapters, providers, callbacks, etc.
 *
 * @see https://next-auth.js.org/configuration/options
 */
export const authConfig = {
  providers: getProviders(),
  adapter: PrismaAdapter(db),
  session: {
    strategy: "jwt", // Use JWT sessions to avoid Prisma deleteSession P2025 error
  },
  callbacks: {
    session: ({ session, token }) => ({
      ...session,
      user: {
        ...session.user,
        id: token.sub!,
      },
    }),
    jwt: ({ token, user }) => {
      if (user) {
        token.sub = user.id;
      }
      return token;
    },
  },
} satisfies NextAuthConfig;
