import "@/styles/globals.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata } from "next";
 
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  metadataBase: new URL("https://www.shachart.com"),
  title: {
    default: "Shachar Moskovich | Art Direction & Illustration",
    template: "%s | Shachar Moskovich",
  },
  description: "Art direction, brand design and illustration by Shachar Moskovich.",
  openGraph: {
    type: "website",
    siteName: "Shachar Moskovich",
    title: "Shachar Moskovich | Art Direction & Illustration",
    description: "Art direction, brand design and illustration.",
    images: [{ url: "/logo.png" }],
  },
  twitter: { card: "summary_large_image" },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" dir="ltr">
      <body>
        {children}        
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}