import type { Metadata } from "next";
import "./globals.css";
import { AppStateProvider } from "@/components/AppState";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "LeaseBot — AI leasing assistant demo",
  description:
    "Turns a raw rental inquiry email into extracted prospect fields, a screening verdict, a drafted reply, an SMS and three showing slots in one automated pass.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppStateProvider>
          <Header />
          <main className="mx-auto max-w-[1400px] px-5 py-6">{children}</main>
          <footer className="mx-auto max-w-[1400px] px-5 pb-10 pt-4 text-xs text-slate-600">
            Demo build. Inquiries, the listing and the showing calendar are seeded fixtures; results and
            the activity log live in memory only and reset on a hard refresh.
          </footer>
        </AppStateProvider>
      </body>
    </html>
  );
}
