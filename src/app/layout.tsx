import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
export const metadata: Metadata = { title: "PothaPola | Pre-loved books in Sri Lanka", description: "Buy and sell second-hand books across Sri Lanka." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><Header />{children}<footer className="mt-20 border-t border-[#e5e3d9] py-8 text-center text-sm text-[#738078]">© {new Date().getFullYear()} PothaPola · A community marketplace for books in Sri Lanka</footer></body></html>;
}