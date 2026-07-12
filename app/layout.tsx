import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const headerList = await headers();
  const host = headerList.get("host") ?? "localhost:3000";
  const protocol = host.includes("localhost") ? "http" : "https";
  const base = new URL(`${protocol}://${host}`);

  return {
    metadataBase: base,
    title: "Jyotir — Clarity, written in the stars",
    description:
      "Talk to a verified astrology guide in minutes. Private chat, daily horoscopes, birth charts, and thoughtful guidance when you need it.",
    icons: {
      icon: "/favicon.png",
      shortcut: "/favicon.png",
    },
    openGraph: {
      title: "Jyotir — Clarity, written in the stars",
      description: "Talk to a verified guide in minutes.",
      url: base,
      siteName: "Jyotir",
      images: [{ url: "/og.png", width: 1730, height: 909, alt: "Jyotir — Clarity, written in the stars" }],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: "Jyotir — Clarity, written in the stars",
      description: "Talk to a verified guide in minutes.",
      images: ["/og.png"],
    },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
