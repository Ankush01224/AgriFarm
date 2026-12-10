"use client";

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { KisanAIPill } from "@/components/KisanAIPill";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#07120f] bg-cover bg-fixed bg-center" style={{ backgroundImage: "linear-gradient(180deg, rgba(4,13,9,.22), rgba(4,13,9,.5)), url('/farm-tractor.jpg')" }}>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <KisanAIPill />
    </div>
  );
}
