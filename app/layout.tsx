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
    title: "Jyotir — Private video astrology consultation",
    description:
      "Book a private, timed video consultation with Acharya Aarav Sharma. Secure payment, email and WhatsApp reminders, and recorded sessions with consent.",
    icons: {
      icon: "/favicon.png",
      shortcut: "/favicon.png",
    },
    openGraph: {
      title: "Jyotir — Private video astrology consultation",
      description: "Book a one-to-one video consultation with Acharya Aarav Sharma.",
      url: base,
      siteName: "Jyotir",
      images: [{ url: "/og.png", width: 1730, height: 909, alt: "Jyotir — Clarity, written in the stars" }],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: "Jyotir — Private video astrology consultation",
      description: "Book a one-to-one video consultation with Acharya Aarav Sharma.",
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
