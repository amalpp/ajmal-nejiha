import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ajmal & Nejiha | Wedding Invitation",
  description:
    "We invite you to the wedding of Ajmal & Nejiha | Sunday, January 10, 2027 | Farooque Masjid, Peruvalathuparamba, Irikkur",
  openGraph: {
    title: "Ajmal & Nejiha | Wedding Invitation",
    description:
      "Sunday, January 10, 2027 • 3:30 PM | Farooque Masjid, Peruvalathuparamba, Irikkur",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#511419",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=Lora:ital,wght@0,400;0,500;0,600;1,400&family=Ms+Madi&family=The+Nautigal:wght@400;700&family=Uchen&family=Viaoda+Libre&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
