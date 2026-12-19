import type { Metadata } from "next";
import "./globals.css";
import { AfterClassProvider } from "@/components/AfterClassProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getBootstrapState } from "@/lib/db";

export const metadata: Metadata = {
  title: "AfterClass — Your campus. Your people. Your next plan.",
  description:
    "Discover Churchgate cafés, budget street food, campus events, and student-led plans around Jai Hind College, Mumbai.",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialData = await getBootstrapState();

  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#F7F6F2] text-[#172033]">
        <AfterClassProvider initialData={initialData}>
          <Navbar />
          <main className="flex-1 pb-24 md:pb-8">{children}</main>
          <Footer />
        </AfterClassProvider>
      </body>
    </html>
  );
}
