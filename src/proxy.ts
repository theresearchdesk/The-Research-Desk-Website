import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Runs only on /admin-site. Refreshes the Supabase session cookie and sends
 * signed-out visitors to the login page. Role checks happen server-side in
 * the admin layout and in every server action, and again in Postgres RLS.
 */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const { pathname } = request.nextUrl;
  const isPublicAdmin = pathname === "/admin-site/login" || pathname.startsWith("/admin-site/auth");

  if (!url || !key) {
    return isPublicAdmin ? NextResponse.next() : NextResponse.redirect(new URL("/admin-site/login", request.url));
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet) => {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !isPublicAdmin) {
    const login = new URL("/admin-site/login", request.url);
    if (pathname !== "/admin-site") login.searchParams.set("next", pathname);
    return NextResponse.redirect(login);
  }
  return response;
}

export const config = {
  matcher: ["/admin-site", "/admin-site/:path*"],
};
