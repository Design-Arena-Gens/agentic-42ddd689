import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IoT Weather Prediction System",
  description: "Hyperlocal weather prediction using IoT sensor network across 5-6km range",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
