import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { AppShell } from "@/components/common/AppShell";

export const metadata: Metadata = {
  title: "TaxSight AI — Kanniyakumari Property Tax Reassessment (KKH-17)",
  description:
    "Dual-tier Satellite GIS & Street-View OCR property tax reassessment platform for Gram Panchayats in Kanniyakumari District.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <AppProvider>
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
