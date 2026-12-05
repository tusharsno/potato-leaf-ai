import type { Metadata } from "next";
import Nav from "@/components/Nav";
import "./globals.css";

export const metadata: Metadata = { title: "Potato Leaf AI", description: "Handcrafted vs automated features for potato leaf disease detection" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <Nav />
        <main className="mx-auto max-w-6xl px-5 py-10">{children}</main>
        <footer className="mx-auto max-w-6xl px-5 pb-8 text-xs text-slate-500">
          Machine Learning course project · Dataset: PlantVillage · For learning purposes, not a replacement for expert diagnosis.
        </footer>
      </body>
    </html>
  );
}
