import { DefaultSession, DefaultUser } from "next-auth";

declare module "next-auth" {
  interface User extends DefaultUser {
    id: string;
    username: string;
    role: string;
    name: string;
    email: string;
    enabled: boolean;
    token: string;
    message?: string;
  }

  interface Session extends DefaultSession {
    accessToken: string;
    user: {
      id: string;
      username: string;
      role: string;
      name: string;
      email: string;
      enabled: boolean;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken: string;
    id: string;
    username: string;
    role: string;
    name: string;
    email: string;
    enabled: boolean;
  }
}

