"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  BarChart3,
  Smartphone,
  Sparkles,
  Languages,
  LayoutGrid,
  CheckCircle2,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    language,
    toggleLanguage,
    isScanning,
    scanProgress,
    scanStageLabel,
    runDemoAiScan,
    hasRunDemoScan,
    toastMessage,
  } = useApp();

  const navItems = [
    {
      href: "/",
      label: t(language, "navHome"),
      icon: LayoutGrid,
      active: pathname === "/",
    },
    {
      href: "/secretary",
      label: t(language, "navSecretary"),
      icon: Building2,
      active: pathname.startsWith("/secretary"),
    },
    {
      href: "/district",
      label: t(language, "navDistrict"),
      icon: BarChart3,
      active: pathname.startsWith("/district"),
    },
    {
      href: "/field-agent",
      label: t(language, "navFieldAgent"),
      icon: Smartphone,
      active: pathname.startsWith("/field-agent"),
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Official Government Ribbon */}
      <div className="bg-slate-950 text-slate-200 text-xs border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="font-medium tracking-wide">
              {language === "ta"
                ? "தமிழ்நாடு அரசு • ஊரக வளர்ச்சி மற்றும் ஊராட்சித் துறை • கன்னியாகுமரி"
                : "Government of Tamil Nadu • Rural Development & Panchayat Raj • Kanniyakumari"}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-mono text-[11px]">
            {t(language, "problemBadge")}
          </span>
        </div>
      </div>

      {/* Main Navigation Header */}
      <header className="sticky top-0 z-40 bg-slate-900 text-white shadow-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-lg bg-slate-800 border border-amber-500/40 flex items-center justify-center overflow-hidden shrink-0">
                <img
                  src="/assets/tn-seal.svg"
                  alt="Tamil Nadu Panchayat Seal"
                  className="w-9 h-9 object-contain"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold tracking-tight text-white group-hover:text-amber-300 transition-colors">
                    {t(language, "brandTitle")}
                  </span>
                  <span className="hidden sm:inline-block text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Dual-Tier AI
                  </span>
                </div>
                <p className="text-xs text-slate-300 line-clamp-1">
                  {t(language, "brandSubtitle")}
                </p>
              </div>
            </Link>

            {/* Mobile controls */}
            <div className="flex lg:hidden items-center gap-2">
              <button
                onClick={toggleLanguage}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-semibold border border-slate-700"
              >
                <Languages className="w-3.5 h-3.5 text-amber-400" />
                {t(language, "languageLabel")}
              </button>
            </div>
          </div>

          {/* Role Navigation Tabs */}
          <nav className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-all",
                    item.active
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-300 hover:text-white hover:bg-slate-800"
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Desktop Action Controls */}
          <div className="hidden lg:flex items-center gap-2.5">
            <button
              onClick={runDemoAiScan}
              disabled={isScanning}
              className={cn(
                "inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                isScanning
                  ? "bg-amber-500/20 text-amber-200 border border-amber-400/40"
                  : hasRunDemoScan
                  ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm"
                  : "bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-sm"
              )}
            >
              {isScanning ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>
                {isScanning
                  ? t(language, "scanningAi")
                  : t(language, "runAiScan")}
              </span>
            </button>

            <button
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold border border-slate-700 text-slate-100 cursor-pointer"
              title="Toggle English / Tamil"
            >
              <Languages className="w-4 h-4 text-amber-400" />
              <span>{t(language, "languageLabel")}</span>
            </button>
          </div>
        </div>

        {/* Mobile Demo AI Scan Bar */}
        <div className="lg:hidden px-4 pb-2.5 flex items-center gap-2">
          <button
            onClick={runDemoAiScan}
            disabled={isScanning}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950"
          >
            {isScanning ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>
              {isScanning ? t(language, "scanningAi") : t(language, "runAiScan")}
            </span>
          </button>
        </div>

        {/* Live AI Scan Progress Bar */}
        {isScanning && (
          <div className="bg-slate-950 border-t border-slate-800 px-4 sm:px-6 py-2">
            <div className="max-w-7xl mx-auto">
              <div className="flex items-center justify-between text-xs text-amber-300 mb-1.5 font-mono">
                <span>{scanStageLabel}</span>
                <span>{scanProgress}%</span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 via-amber-400 to-emerald-400 transition-all duration-500"
                  style={{ width: `${scanProgress}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md bg-slate-900 text-white border border-emerald-500/50 shadow-xl rounded-xl px-4 py-3 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <p className="text-sm font-medium leading-snug">{toastMessage}</p>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 text-xs py-4 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>
            TaxSight AI • Kanniyakumari District Rural Development Agency (DRDA) • Hackathon Problem KKH-17
          </p>
          <p className="font-mono text-slate-500">
            ISRO Bhuvan GIS + EasyOCR + TN Panchayat Tax Engine (Sec. 172)
          </p>
        </div>
      </footer>
    </div>
  );
}
