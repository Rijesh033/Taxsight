"use client";

import React, { useState } from "react";
import {
  IndianRupee,
  AlertOctagon,
  MapPin,
  TimerReset,
  BarChart3,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { t } from "@/lib/i18n";
import {
  DISTRICT_KPIS,
  TOP_LEAKAGE_PANCHAYATS,
} from "@/data/districtAnalytics";
import { DistrictHeatmap } from "@/components/map/DistrictHeatmap";
import { DistrictCharts } from "@/components/analytics/DistrictCharts";

export default function DistrictAnalyticsPage() {
  const { language } = useApp();
  const [selectedPanchayat, setSelectedPanchayat] = useState<string | null>(
    "Agasteeswaram"
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
          <BarChart3 className="w-4 h-4" />
          <span>DRDA Kanniyakumari • Supervisory Intelligence</span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
          {t(language, "distHeader")}
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          {t(language, "distSubheader")}
        </p>
      </div>

      {/* Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 text-white rounded-xl p-4 shadow-sm border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300">
              {t(language, "distKpiRevenue")}
            </span>
            <IndianRupee className="w-5 h-5 text-amber-400" />
          </div>
          <p className="text-2xl font-extrabold font-mono text-amber-300 mt-2">
            ₹{DISTRICT_KPIS.totalRecoverableCrores} Crores
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Across 95 Gram Panchayats
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              {t(language, "distKpiFlagged")}
            </span>
            <AlertOctagon className="w-5 h-5 text-red-600" />
          </div>
          <p className="text-2xl font-extrabold font-mono text-slate-900 mt-2">
            {DISTRICT_KPIS.flaggedProperties.toLocaleString("en-IN")}
          </p>
          <p className="text-xs text-red-700 font-medium mt-1">
            of {DISTRICT_KPIS.totalProperties.toLocaleString("en-IN")} properties (
            {DISTRICT_KPIS.anomalyRatePercent}% Anomaly Rate)
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              {t(language, "distKpiPanchayats")}
            </span>
            <MapPin className="w-5 h-5 text-blue-700" />
          </div>
          <p className="text-2xl font-extrabold font-mono text-slate-900 mt-2">
            {DISTRICT_KPIS.auditedPanchayats} / {DISTRICT_KPIS.totalPanchayats}
          </p>
          <div className="w-full h-1.5 bg-slate-200 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-blue-600"
              style={{
                width: `${Math.round(
                  (DISTRICT_KPIS.auditedPanchayats /
                    DISTRICT_KPIS.totalPanchayats) *
                    100
                )}%`,
              }}
            />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              {t(language, "distKpiTimeSaved")}
            </span>
            <TimerReset className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold font-mono text-emerald-700 mt-2">
            {DISTRICT_KPIS.auditTimeReductionPercent}% Faster
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {DISTRICT_KPIS.legacyDays} days → {DISTRICT_KPIS.aiDays} day per
            Panchayat
          </p>
        </div>
      </div>

      {/* Interactive District Heatmap + Panchayat Ranking Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              {t(language, "distMapTitle")}
            </h2>
            {selectedPanchayat && (
              <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200">
                Selected: {selectedPanchayat}
              </span>
            )}
          </div>
          <DistrictHeatmap
            selectedPanchayat={selectedPanchayat}
            onSelectPanchayat={setSelectedPanchayat}
          />
        </div>

        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col">
          <h2 className="text-sm font-bold text-slate-900 mb-3">
            Gram Panchayat Leakage Severity Ledger
          </h2>
          <div className="flex-1 overflow-y-auto max-h-96 divide-y divide-slate-200">
            {TOP_LEAKAGE_PANCHAYATS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => setSelectedPanchayat(p.name)}
                className={`w-full text-left py-2.5 px-3 rounded-lg transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                  selectedPanchayat === p.name
                    ? "bg-blue-50 border border-blue-200"
                    : "hover:bg-slate-50"
                }`}
              >
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {language === "ta" ? p.nameTa : p.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {p.block} Block • {p.flaggedCount.toLocaleString("en-IN")}{" "}
                    flagged ({p.status})
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono font-bold text-sm text-slate-900">
                    ₹{p.recoverableLakhs}L
                  </p>
                  <span
                    className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      p.severity === "Critical"
                        ? "bg-red-100 text-red-800"
                        : p.severity === "High"
                        ? "bg-orange-100 text-orange-800"
                        : p.severity === "Moderate"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {p.severity}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Recharts Analytics Grid */}
      <DistrictCharts language={language} />
    </div>
  );
}
