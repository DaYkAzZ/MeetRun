import type { Metadata } from "next";
import "./globals.css";
import SessionProviderWrapper from "@/components/layout/SessionProviderWrapper";

export const metadata: Metadata = {
  title: "MeetRun — Trouve tes partenaires de sport",
  description:
    "Mets en relation des sportifs en zone rurale : coureurs, cyclistes, randonneurs.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="h-full">
      <body className="min-h-full flex flex-col antialiased">
        <SessionProviderWrapper>{children}</SessionProviderWrapper>
      </body>
    </html>
  );
}
