import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

function loginUrl(request: NextRequest, error?: string, next?: string) {
  const url = new URL("/login", request.url);
  if (next) url.searchParams.set("next", next);
  if (error) url.searchParams.set("error", error);
  return url;
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  const isAuthPath = pathname === "/login" || pathname.startsWith("/auth");
  const isMaintenancePath = pathname === "/maintenance";
  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");
  const isModPath = pathname.startsWith("/mod/");
  const isManifest = pathname.startsWith("/api/manifest/");

  const [{ data: maintenanceRow }, profileResult] = await Promise.all([
    supabase.from("settings").select("value").eq("key", "maintenance").maybeSingle(),
    user
      ? supabase.from("profiles").select("role, banned").eq("id", user.id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const maintenanceOn = maintenanceRow?.value === "on";
  const profile = profileResult.data as { role?: string; banned?: boolean } | null;
  const isAdmin = profile?.role === "admin";
  const isBanned = Boolean(profile?.banned);

  // Banned accounts lose access to the archive; sign in with another account.
  if (user && isBanned && !isAuthPath && !isMaintenancePath) {
    return NextResponse.redirect(loginUrl(request, "banned"));
  }

  // Site-wide maintenance. Admins keep working; auth and the notice stay open.
  if (maintenanceOn) {
    if (isManifest) {
      return NextResponse.json(
        { error: "The archive is in maintenance mode." },
        { status: 503 },
      );
    }
    if (!isAdminPath && !isAuthPath && !isMaintenancePath) {
      return NextResponse.redirect(new URL("/maintenance", request.url));
    }
  }

  // Admin area: session required, and the profile must carry the admin role.
  if (isAdminPath) {
    if (pathname === "/admin/login") {
      return NextResponse.redirect(
        isAdmin ? new URL("/admin", request.url) : loginUrl(request, undefined, "/admin"),
      );
    }
    if (!user) {
      return NextResponse.redirect(loginUrl(request, undefined, pathname));
    }
    if (!isAdmin) {
      return NextResponse.redirect(loginUrl(request, "denied", "/admin"));
    }
  }

  // File detail pages are members-only.
  if (isModPath && !user) {
    return NextResponse.redirect(loginUrl(request, undefined, pathname));
  }

  // Manifest downloads are generated only for signed-in members.
  if (isManifest && !user) {
    return NextResponse.json({ error: "Sign in to download manifests." }, { status: 401 });
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|_next/webpack-hmr|favicon.ico|icon.svg|robots.txt|sitemap.xml|opengraph-image).*)",
  ],
};
