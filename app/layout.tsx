import type { Metadata } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { site } from "@/content/site";
import "./globals.css";

const display = Barlow_Condensed({
  weight: "800",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-display",
});
const body = Barlow({ weight: ["400", "600"], subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.intro,
  robots: site.isPreview ? { index: false, follow: false } : undefined,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <a className="skip-link" href="#content">
          Skip to content
        </a>
        {site.isPreview && (
          <p className="preview-note">Preview: the menu is partial, and prices and wording are waiting on the restaurant.</p>
        )}
        <SiteHeader />
        <main id="content">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
