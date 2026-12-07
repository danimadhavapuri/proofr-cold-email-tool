import type { Metadata } from "next";
import { AppProvider } from "@/components/AppProvider";
import { AppShell } from "@/components/AppShell";
import "./globals.css";

export const metadata: Metadata = {
  title: "Proofr Outreach Studio — Cold-Emailing Tool for Indian Startups",
  description:
    "Mapped-inspired cold-emailing workflow for Indian startups: deterministic CV extraction, founder matching, grounded personalization, and safe test outreach.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-slate-50 text-slate-900 font-sans">
        <AppProvider>
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
