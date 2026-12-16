import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { login } from "@/services/AuthService";
import { ApiError } from "@/services/api";

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET || "marketing-metrics-demo-secret-key-2026",
  session: {
    strategy: "jwt",
    maxAge: 2 * 60 * 60, // 2 horas (sincronizado com o token JWT da API)
  },
  providers: [
    CredentialsProvider({
      name: "Spring Boot API",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          const response = await login(
            credentials?.email || "",
            credentials?.password || ""
          );

          if (response.status === "error") {
            throw new Error(response.message || "Ocorreu um erro desconhecido.");
          }

          if (response.status === "success" && response.data) {
            return {
              id: response.data.user.id,
              ...response.data.user,
              accessToken: response.data.token,
              successMessage: response.message,
            };
          }

          return null;

        } catch (error) {
          if (error instanceof ApiError) {
            throw new Error(error.response.message || "Erro de comunicação com o servidor.");
          }
          if (error instanceof Error) {
            throw new Error(error.message);
          }
          throw new Error("Não foi possível realizar o login. Tente novamente.");
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.user = {
          id: user.id,
          username: user.username,
          name: user.name,
          email: user.email,
          role: user.role,
          enabled: user.enabled,
        };
        if (user.accessToken) {
          token.accessToken = user.accessToken;
          try {
            const tokenStr = user.accessToken as string;
            const base64Url = tokenStr.split(".")[1];
            if (base64Url) {
              const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
              const jsonPayload = JSON.parse(Buffer.from(base64, "base64").toString());
              if (jsonPayload.exp) {
                token.accessTokenExpires = jsonPayload.exp * 1000;
              }
            }
          } catch {
            // decode fallback silencioso
          }
        }
        token.successMessage = user.successMessage;
      }
      if (trigger === "update" && session?.user) {
        token.user = {
          ...token.user,
          ...session.user,
        };
      }

      // Se o token da API já expirou, força a expiração da sessão no NextAuth
      if (token.accessTokenExpires && Date.now() > (token.accessTokenExpires as number)) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return null as any;
      }

      return token;
    },
    async session({ session, token }) {
      if (token && session.user && token.user) {
        session.user = {
          ...session.user,
          ...token.user,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } as any;
        session.accessToken = token.accessToken;
        session.successMessage = token.successMessage;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
};
