import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { TranslationProvider } from "@/context/TranslationContext";
import Sidebar from "@/components/Sidebar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AuraTranslate | AI-Powered Language Translator",
  description: "Experience premium, modern AI language translation with real-time detection, text-to-speech, favorites, history logging, and custom API controls.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300 font-sans flex flex-col md:flex-row">
        <TranslationProvider>
          <Sidebar />
          {/* Main workspace */}
          <div className="flex-1 flex flex-col min-h-screen relative pt-16 md:pt-0 md:pl-0">
            {/* Background design elements */}
            <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none opacity-40 dark:opacity-60">
              <div className="absolute top-[15%] left-[10%] w-[35rem] h-[35rem] rounded-full bg-purple-500/10 dark:bg-purple-600/5 blur-[120px]" />
              <div className="absolute bottom-[15%] right-[10%] w-[35rem] h-[35rem] rounded-full bg-teal-500/10 dark:bg-teal-600/5 blur-[120px]" />
            </div>
            <main className="flex-1 flex flex-col p-4 md:p-8 md:ml-64 w-full">
              {children}
            </main>
          </div>
        </TranslationProvider>
      </body>
    </html>
  );
}
