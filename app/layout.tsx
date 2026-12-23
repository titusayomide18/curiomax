import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "curioMax — Small discoveries. Interesting results.", template: "%s · curioMax" },
  description: "A collection of interactive experiences made to reveal something interesting about you.",
  applicationName: "curioMax",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  openGraph: {
    title: "curioMax — Small discoveries. Interesting results.",
    description: "Find your next little discovery.",
    siteName: "curioMax",
    type: "website"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
