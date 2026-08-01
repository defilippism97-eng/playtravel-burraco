import NextAuth from "next-auth";
import type { Adapter } from "next-auth/adapters";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { computeNewUserAccess } from "@/lib/user-access";

const baseAdapter = PrismaAdapter(prisma);

// Le nuove registrazioni via Google devono ricevere role/approvalStatus
// calcolati (admin hardcoded o "approvazione automatica"), non i default
// dello schema: intercettiamo createUser invece di lasciarlo all'adapter.
const adapter: Adapter = {
  ...baseAdapter,
  createUser: async ({ email, name, image, emailVerified }) => {
    if (!email) throw new Error("Email mancante dal provider di login");
    const access = await computeNewUserAccess(email);
    const created = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        name: name ?? email.split("@")[0],
        image: image ?? undefined,
        emailVerified: emailVerified ?? undefined,
        ...access,
      },
    });
    return { ...created, emailVerified: created.emailVerified ?? null };
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [
    Google,
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const email = credentials?.email;
        const password = credentials?.password;
        if (typeof email !== "string" || typeof password !== "string") {
          return null;
        }
        const user = await prisma.user.findUnique({
          where: { email: email.toLowerCase() },
        });
        if (!user?.passwordHash) return null;
        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;
        return user;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = user.role;
        token.approvalStatus = user.approvalStatus;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      session.user.approvalStatus = token.approvalStatus;
      return session;
    },
  },
});
