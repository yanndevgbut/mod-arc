import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { AuthGateProvider } from "@/components/auth/auth-gate";
import { getCollections, getMods } from "@/data/mods";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mods, collections] = await Promise.all([getMods(), getCollections()]);

  return (
    <AuthGateProvider>
      <SiteHeader mods={mods} collections={collections} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </AuthGateProvider>
  );
}
