import type { Metadata, Viewport } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// latin-ext covers Turkish letters (ı, ş, ğ, İ).
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin", "latin-ext"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin", "latin-ext"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin", "latin-ext"], axes: ["opsz"] });

const title = "Uyanık — Is this message a scam?";
const description =
  "Paste a suspicious SMS, e-mail or WhatsApp message. Uyanık shows the scam signs in plain Turkish or English and tells you what to do next.";

export const metadata: Metadata = {
  metadataBase: new URL("https://uyanik.vercel.app"),
  title,
  description,
  applicationName: "Uyanık",
  openGraph: { title, description, url: "/", siteName: "Uyanık", type: "website", locale: "tr_TR", alternateLocale: ["en_US"] },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: "#f6f4ee",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
