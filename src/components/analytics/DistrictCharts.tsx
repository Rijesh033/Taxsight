"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";
import {
  TOP_LEAKAGE_PANCHAYATS,
  ANOMALY_DISTRIBUTION,
  MONTHLY_RECOVERY_TREND,
} from "@/data/districtAnalytics";
import { Language } from "@/types";
import { t } from "@/lib/i18n";

export function DistrictCharts({ language }: { language: Language }) {
  const barData = TOP_LEAKAGE_PANCHAYATS.map((p) => ({
    name: language === "ta" ? p.nameTa : p.name,
    leakage: p.recoverableLakhs,
    flagged: p.flaggedCount,
  }));

  const pieData = ANOMALY_DISTRIBUTION.map((item) => ({
    name: language === "ta" ? item.nameTa : item.name,
    value: item.value,
    color: item.color,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Top 10 Leakage Bar Chart */}
      <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 mb-4">
          {t(language, "distTop10Title")}
        </h3>
        <div className="w-full h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={barData}
              margin={{ top: 5, right: 16, left: 0, bottom: 28 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: "#334155" }}
                angle={-25}
                textAnchor="end"
                interval={0}
              />
              <YAxis tick={{ fontSize: 11, fill: "#334155" }} />
              <Tooltip
                formatter={(value) => [`₹${value} Lakhs`, "Recoverable"]}
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  fontSize: "12px",
                }}
              />
              <Bar
                dataKey="leakage"
                fill="#1d4ed8"
                radius={[4, 4, 0, 0]}
                name="Leakage (₹ Lakhs)"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Anomaly Breakdown Pie Chart */}
      <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 mb-4">
          {t(language, "distPieTitle")}
        </h3>
        <div className="w-full h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="45%"
                innerRadius={52}
                outerRadius={86}
                paddingAngle={3}
              >
                {pieData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(val) => [
                  Number(val).toLocaleString("en-IN"),
                  "Flagged Properties",
                ]}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Monthly Revenue Recovery Line Chart */}
      <div className="lg:col-span-12 bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 mb-4">
          {t(language, "distTrendTitle")}
        </h3>
        <div className="w-full h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={MONTHLY_RECOVERY_TREND}
              margin={{ top: 5, right: 24, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#334155" }} />
              <YAxis tick={{ fontSize: 12, fill: "#334155" }} />
              <Tooltip
                formatter={(value) => [`₹${value} Cr`, ""]}
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Line
                type="monotone"
                dataKey="projected"
                stroke="#1d4ed8"
                strokeWidth={3}
                dot={{ r: 4 }}
                name="AI Discovered Potential (₹ Cr)"
              />
              <Line
                type="monotone"
                dataKey="collected"
                stroke="#059669"
                strokeWidth={3}
                dot={{ r: 4 }}
                name="Collected via UPI / Notices (₹ Cr)"
              />
              <Line
                type="monotone"
                dataKey="baseline"
                stroke="#94a3b8"
                strokeWidth={2}
                strokeDasharray="5 5"
                name="Legacy Manual Baseline (₹ Cr)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
