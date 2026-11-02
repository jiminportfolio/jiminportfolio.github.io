import type { Metadata } from "next";
import { site } from "@/content/site";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { GridOverlay } from "@/components/layout/GridOverlay";
import { Intro } from "@/components/intro/Intro";
import { fontSans } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${site.name} — ${site.role}`.toLowerCase(), template: `%s · ${site.name.toLowerCase()}` },
  ...(site.description ? { description: site.description } : {}),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={fontSans.variable}>
      <body className="shell">
        <Intro />
        <SiteHeader />
        <main className="main">{children}</main>
        <SiteFooter />
        {process.env.NODE_ENV === "development" ? <GridOverlay /> : null}
      </body>
    </html>
  );
}
