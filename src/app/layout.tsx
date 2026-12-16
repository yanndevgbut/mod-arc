import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  Inter,
  JetBrains_Mono,
} from "next/font/google";
import { Providers } from "@/components/providers";
import { CategoriesProvider } from "@/components/providers/categories-provider";
import { getCategories } from "@/data/category-queries";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://modarc.example"),
  title: {
    default: "MOD/ARC — The curated mod archive",
    template: "%s — MOD/ARC",
  },
  description:
    "A hand-checked archive of game mods, patched apps, and the tools that keep them running. Hashed, versioned, and ready to install.",
  applicationName: "MOD/ARC",
  keywords: [
    "mods",
    "game mods",
    "app mods",
    "mod archive",
    "tools",
    "emulators",
    "texture packs",
  ],
  openGraph: {
    title: "MOD/ARC — The curated mod archive",
    description:
      "Game mods, patched apps, and tools. Checked, hashed, and ready to install.",
    url: "https://modarc.example",
    siteName: "MOD/ARC",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "MOD/ARC — The curated mod archive",
    description:
      "Game mods, patched apps, and tools. Checked, hashed, and ready to install.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0c",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const categories = await getCategories();

  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${inter.variable} ${jetbrains.variable}`}
    >
      <body id="top" className="flex min-h-svh flex-col">
        <a
          href="#main"
          className="sr-only z-[200] bg-lime px-4 py-3 font-mono text-[10px] uppercase tracking-[0.14em] text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <Providers>
          <CategoriesProvider categories={categories}>{children}</CategoriesProvider>
        </Providers>
      </body>
    </html>
  );
}
