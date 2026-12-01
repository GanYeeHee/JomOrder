import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  // Only guard auth-scoped routes. Public pages (/, /s/*, /login, /signup)
  // skip the middleware entirely so no Supabase auth round-trip happens there.
  matcher: ["/dashboard/:path*", "/account/:path*"],
};
