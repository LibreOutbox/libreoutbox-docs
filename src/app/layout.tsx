import "./global.css";

import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { Analytics } from "@/components/analytics";
import { Provider } from "@/components/provider";
import { appDescription, appName, siteUrl } from "@/lib/shared";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${appName} Docs`,
    template: `%s | ${appName} Docs`,
  },
  description: appDescription,
  applicationName: `${appName} Docs`,
  openGraph: {
    type: "website",
    siteName: `${appName} Docs`,
    locale: "en",
  },
  twitter: { card: "summary_large_image" },
  alternates: {
    types: { "text/plain": "/llms.txt" },
  },
};

/** The browser UI colours: the page background of each theme (global.css and Fumadocs' neutral preset). */
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5f5" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0c0f" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <Analytics />
      </head>
      <body className="flex min-h-dvh flex-col">
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
