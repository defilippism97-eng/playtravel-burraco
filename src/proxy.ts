import { NextResponse } from "next/server";
import { auth } from "@/auth";

// Next.js 16 rinomina "middleware" in "proxy"; il runtime è sempre nodejs
// (niente edge), quindi qui possiamo importare @/auth (Prisma, bcrypt)
// senza i vincoli di compatibilità edge delle versioni precedenti.
export default auth((req) => {
  const { nextUrl, auth: session } = req;
  const { pathname } = nextUrl;

  const isAdminRoute = pathname.startsWith("/admin");
  const isProtectedRoute =
    isAdminRoute ||
    pathname.startsWith("/account") ||
    pathname.endsWith("/iscrizione") ||
    pathname.endsWith("/prenotazione");

  if (!isProtectedRoute) {
    return NextResponse.next();
  }

  if (!session?.user) {
    const loginUrl = new URL("/login", nextUrl);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (session.user.approvalStatus !== "APPROVED") {
    return NextResponse.redirect(new URL("/in-attesa", nextUrl));
  }

  if (isAdminRoute && session.user.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
