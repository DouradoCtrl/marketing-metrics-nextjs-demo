import type { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    accessToken?: string
    successMessage?: string
    user: {
      id: string
      username: string
      role: string
      enabled: boolean
      name?: string | null
      email?: string | null
      image?: string | null
    } & DefaultSession["user"]
  }

  interface User {
    id: string
    username: string
    role: string
    enabled: boolean
    accessToken?: string
    successMessage?: string
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string
    successMessage?: string
    user?: {
      id: string
      username: string
      role: string
      enabled: boolean
      name?: string | null
      email?: string | null
      image?: string | null
    }
  }
}
