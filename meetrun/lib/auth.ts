import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { getServerSession } from "next-auth/next";
import type { NextAuthOptions } from "next-auth";
import { supabaseAdmin } from "./supabase";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, account }) {
      // Stocke le providerAccountId Google dans le token pour référence
      if (account?.provider === "google" && account.providerAccountId) {
        token.googleId = account.providerAccountId;
      }
      return token;
    },

    async session({ session, token }) {
      // La session expose l'email — c'est notre clé fonctionnelle
      // On n'a pas besoin d'un id custom, next-auth met déjà token.sub
      if (session.user) {
        session.user.id = token.sub ?? "";
      }
      return session;
    },

    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        try {
          const client = supabaseAdmin();

          // Upsert sur email — l'id UUID est généré par Supabase automatiquement
          // ignoreDuplicates: true = ne pas écraser les champs existants (city, onboarded, etc.)
          const { error } = await client.from("users").upsert(
            {
              email: user.email,
              google_id: account.providerAccountId,
              name: user.name ?? "Utilisateur",
              avatar_url: user.image ?? null,
            },
            {
              onConflict: "email",
              ignoreDuplicates: true,
            }
          );

          if (error) {
            console.error("[Auth] signIn upsert error:", error.message);
            // Non bloquant — l'user peut quand même se connecter
          }
        } catch (err) {
          console.error("[Auth] signIn unexpected:", err);
        }
      }
      return true;
    },

    async redirect({ url, baseUrl }) {
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      try {
        if (new URL(url).origin === baseUrl) return url;
      } catch {}
      return `${baseUrl}/auth-callback`;
    },
  },
};

export async function auth() {
  return await getServerSession(authOptions);
}

const handler = NextAuth(authOptions);
export default handler;
export { handler as GET, handler as POST };
