import { NextRequestWithAuth, withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function proxy(req: NextRequestWithAuth) {
    const token = req.nextauth.token;
    const { pathname } = req.nextUrl;

    // Proteger rotas de administração
    if (
      pathname.startsWith("/users-management") ||
      pathname.startsWith("/token-and-credentials")
    ) {
      const role = token?.user?.role;
      if (role !== "ADMIN") {
        return NextResponse.redirect(new URL("/", req.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: "/login",
    },
    secret: process.env.NEXTAUTH_SECRET || "marketing-metrics-demo-secret-key-2026",
  },
);

export const config = {
  matcher: [
    "/",
    "/google-ads/:path*",
    "/sales/:path*",
    "/users-management/:path*",
    "/token-and-credentials/:path*",
    "/meta-ads/:path*",
    "/messages/:path*",
    "/profile/:path*",
  ],
};
