"use client";

import React from "react";
import Link from "next/link";
import {
  Satellite,
  Camera,
  FileCheck2,
  Building2,
  BarChart3,
  Smartphone,
  ArrowRight,
  Sparkles,
  IndianRupee,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { t } from "@/lib/i18n";
import { DISTRICT_KPIS } from "@/data/districtAnalytics";

export default function HomePage() {
  const { language, runDemoAiScan, isScanning, properties } = useApp();

  const roles = [
    {
      href: "/secretary",
      title: t(language, "navSecretary"),
      desc: t(language, "roleSecretaryDesc"),
      icon: Building2,
      badge: `${properties.length} Flagged Properties`,
      accent: "from-blue-600 to-blue-800",
    },
    {
      href: "/district",
      title: t(language, "navDistrict"),
      desc: t(language, "roleDistrictDesc"),
      icon: BarChart3,
      badge: `₹${DISTRICT_KPIS.totalRecoverableCrores} Cr Recoverable`,
      accent: "from-slate-800 to-slate-950",
    },
    {
      href: "/field-agent",
      title: t(language, "navFieldAgent"),
      desc: t(language, "roleFieldDesc"),
      icon: Smartphone,
      badge: "EasyOCR + Offline PWA",
      accent: "from-emerald-600 to-emerald-800",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 text-white p-6 sm:p-10 shadow-xl border border-slate-800">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>
              Hackathon Problem KKH-17 • Kanniyakumari District Gram Panchayats
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            {language === "ta"
              ? "செயற்கைக்கோள் GIS + தெருவோர AI மூலம் கிராம ஊராட்சி சொத்து வரி மறுமதிப்பீடு"
              : "Zero-Hardware Dual-Tier AI for Gram Panchayat Property Tax Recovery"}
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            {language === "ta"
              ? "செயற்கைக்கோள் கட்டிட அளவீடு மற்றும் களப் பணியாளர் மொபைல் EasyOCR ஆகியவற்றை இணைத்து, வரி இழப்பைக் கண்டறிந்து உடனடி QR வரி நோட்டீஸ் வழங்குகிறது."
              : "TaxSight AI fuses ISRO Bhuvan / OSM satellite footprint segmentation with smartphone street-view OCR to catch unrecorded floors and commercial conversions—cutting audit time from 180 days to 1 day."}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/secretary"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold shadow transition-colors"
            >
              <span>Open Secretary Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <button
              type="button"
              onClick={runDemoAiScan}
              disabled={isScanning}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold shadow transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {isScanning
                  ? t(language, "scanningAi")
                  : t(language, "runAiScan")}
              </span>
            </button>
          </div>
        </div>

        {/* Highlight Stats Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 pt-6 border-t border-slate-800/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <IndianRupee className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-extrabold font-mono text-white">
                ₹{DISTRICT_KPIS.totalRecoverableCrores} Cr
              </p>
              <p className="text-xs text-slate-400">
                District Revenue Leakage Identified
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-extrabold font-mono text-white">
                {DISTRICT_KPIS.flaggedProperties.toLocaleString("en-IN")} /{" "}
                {DISTRICT_KPIS.totalProperties.toLocaleString("en-IN")}
              </p>
              <p className="text-xs text-slate-400">
                Properties Flagged ({DISTRICT_KPIS.anomalyRatePercent}% Anomaly Rate)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-extrabold font-mono text-white">
                {DISTRICT_KPIS.auditTimeReductionPercent}% Faster
              </p>
              <p className="text-xs text-slate-400">
                180-day manual survey → 1-day AI audit
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Role Selector Cards */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          Select Operational Persona
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <Link
                key={role.href}
                href={role.href}
                className="group bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-lg hover:border-blue-400 transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-11 h-11 rounded-xl bg-gradient-to-br ${role.accent} text-white flex items-center justify-center shadow-sm`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-mono font-semibold">
                      {role.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                    {role.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {role.desc}
                  </p>
                </div>

                <div className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-700 group-hover:translate-x-1 transition-transform">
                  <span>Launch Module</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Dual-Tier AI Pipeline Architecture Strip */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 mb-4">
          Dual-Tier AI Assessment Architecture
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
            <div className="flex items-center gap-2 text-blue-700 font-bold text-sm">
              <Satellite className="w-4 h-4" />
              <span>Tier 1: Macro Satellite GIS</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Compares 2020 legacy parcel polygons against 2026 satellite roof
              segmentations to flag horizontal extensions and vertical floor
              additions.
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
              <Camera className="w-4 h-4" />
              <span>Tier 2: Micro Street-View CV</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Field staff smartphones capture village street video; EasyOCR
              extracts commercial signboards on properties paying residential
              tariffs.
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
            <div className="flex items-center gap-2 text-amber-700 font-bold text-sm">
              <FileCheck2 className="w-4 h-4" />
              <span>Tier 3: Tax Engine & Notice</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Computes exact TN Panchayat tax differential + 15% surcharge,
              generates PDF Demand Notices with UPI QR codes, and dispatches via
              WhatsApp.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
