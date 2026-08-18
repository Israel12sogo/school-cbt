import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "School CBT System",
  description: "Professional Computer-Based Testing platform for schools",
};

export const dynamic = "force-dynamic";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
