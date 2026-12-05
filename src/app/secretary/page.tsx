"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  IndianRupee,
  CheckCircle2,
  Clock,
  Search,
  Eye,
  FileText,
  ClipboardCheck,
  Ban,
  Building2,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { t } from "@/lib/i18n";
import { formatINR } from "@/lib/taxEngine";
import { AnomalyCategory, PropertyRecord } from "@/types";
import { InspectionModal } from "@/components/inspection/InspectionModal";
import { DemandNoticeModal } from "@/components/notice/DemandNoticeModal";

type FilterOption = "All" | AnomalyCategory;

export default function SecretaryDashboardPage() {
  const { language, properties, updatePropertyStatus, showToast } = useApp();
  const [filter, setFilter] = useState<FilterOption>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [inspectingProperty, setInspectingProperty] =
    useState<PropertyRecord | null>(null);
  const [noticeProperty, setNoticeProperty] = useState<PropertyRecord | null>(
    null
  );

  const counts = useMemo(() => {
    const floor = properties.filter(
      (p) => p.anomalyCategory === "Floor Expansion"
    ).length;
    const commercial = properties.filter(
      (p) => p.anomalyCategory === "Commercial Misclassification"
    ).length;
    const unregistered = properties.filter(
      (p) => p.anomalyCategory === "Unregistered Building"
    ).length;

    const totalRecovery = properties
      .filter((p) => p.status !== "Dismissed")
      .reduce((acc, p) => acc + p.taxDue, 0);

    const approvedCount = properties.filter(
      (p) => p.status === "Notice Approved"
    ).length;
    const pendingCount = properties.filter(
      (p) => p.status === "Pending Approval"
    ).length;

    const decided = properties.filter(
      (p) => p.status === "Notice Approved" || p.status === "Dismissed"
    ).length;
    const approvalRate =
      decided > 0 ? Math.round((approvedCount / decided) * 100) : 100;

    return {
      all: properties.length,
      floor,
      commercial,
      unregistered,
      totalRecovery,
      approvalRate,
      pendingCount,
    };
  }, [properties]);

  const filteredProperties = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return properties.filter((p) => {
      const matchesFilter = filter === "All" || p.anomalyCategory === filter;
      const matchesSearch =
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.ownerName.toLowerCase().includes(q) ||
        p.panchayat.toLowerCase().includes(q) ||
        p.street.toLowerCase().includes(q) ||
        p.ocrText.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [properties, filter, searchQuery]);

  const handleApproveAndNotice = (prop: PropertyRecord) => {
    updatePropertyStatus(prop.id, "Notice Approved");
    setInspectingProperty(null);
    setNoticeProperty({ ...prop, status: "Notice Approved" });
    showToast(
      language === "ta"
        ? `${prop.id} ஒப்புதல் அளிக்கப்பட்டு நோட்டீஸ் தயாரானது.`
        : `Notice approved & generated for ${prop.id}`
    );
  };

  const statusBadge = (status: PropertyRecord["status"]) => {
    switch (status) {
      case "Notice Approved":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "Re-inspection Assigned":
        return "bg-amber-100 text-amber-900 border-amber-200";
      case "Dismissed":
        return "bg-slate-200 text-slate-600 border-slate-300";
      default:
        return "bg-red-100 text-red-800 border-red-200";
    }
  };

  const filterButtons: { key: FilterOption; label: string; count: number }[] = [
    { key: "All", label: t(language, "filterAll"), count: counts.all },
    {
      key: "Floor Expansion",
      label: t(language, "filterFloor"),
      count: counts.floor,
    },
    {
      key: "Commercial Misclassification",
      label: t(language, "filterCommercial"),
      count: counts.commercial,
    },
    {
      key: "Unregistered Building",
      label: t(language, "filterUnregistered"),
      count: counts.unregistered,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
            <Building2 className="w-4 h-4" />
            <span>Agasteeswaram • Suchindram • Rajakkamangalam • Thovalai</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
            {t(language, "secHeader")}
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {t(language, "secSubheader")}
          </p>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              {t(language, "kpiTotalAnomalies")}
            </span>
            <span className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2 font-mono">
            {counts.all}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Satellite GIS + EasyOCR Verified
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              {t(language, "kpiRevenueDiscovered")}
            </span>
            <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold text-emerald-700 mt-2 font-mono">
            +{formatINR(counts.totalRecovery)}
            <span className="text-xs font-normal text-slate-500">/yr</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Annual recurring levy uplift
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              {t(language, "kpiApprovalRate")}
            </span>
            <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2 font-mono">
            {counts.approvalRate}%
          </p>
          <p className="text-xs text-slate-500 mt-1">
            High-confidence dual-tier matches
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              {t(language, "kpiPendingAudits")}
            </span>
            <span className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold text-amber-700 mt-2 font-mono">
            {counts.pendingCount}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Ready for 1-click notice sign-off
          </p>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {filterButtons.map((btn) => (
            <button
              key={btn.key}
              type="button"
              onClick={() => setFilter(btn.key)}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                filter === btn.key
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <span>{btn.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[11px] font-mono ${
                  filter === btn.key
                    ? "bg-amber-400 text-slate-950"
                    : "bg-white text-slate-700"
                }`}
              >
                {btn.count}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t(language, "searchPlaceholder")}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {/* Property Anomaly Data Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-900 text-slate-200 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">{t(language, "colPropertyId")}</th>
                <th className="px-4 py-3">{t(language, "colOwnerWard")}</th>
                <th className="px-4 py-3">{t(language, "colExistingTariff")}</th>
                <th className="px-4 py-3">
                  {t(language, "colDetectedAnomaly")}
                </th>
                <th className="px-4 py-3">
                  {t(language, "colRecalculatedTax")}
                </th>
                <th className="px-4 py-3">{t(language, "colStatus")}</th>
                <th className="px-4 py-3 text-right">
                  {t(language, "colActions")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filteredProperties.map((prop) => (
                <tr
                  key={prop.id}
                  className="hover:bg-slate-50/90 transition-colors"
                >
                  <td className="px-4 py-3.5 align-top">
                    <span className="font-mono font-bold text-blue-700 text-xs bg-blue-50 px-2 py-1 rounded border border-blue-200 inline-block">
                      {prop.id}
                    </span>
                    <p className="text-[11px] text-slate-500 mt-1 font-mono">
                      AI {prop.aiConfidence}%
                    </p>
                  </td>

                  <td className="px-4 py-3.5 align-top">
                    <p className="font-bold text-slate-900">
                      {language === "ta" ? prop.ownerNameTa : prop.ownerName}
                    </p>
                    <p className="text-xs text-slate-600">
                      {language === "ta" ? prop.panchayatTa : prop.panchayat} •{" "}
                      {prop.ward}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Door {prop.doorNo}, {prop.street}
                    </p>
                  </td>

                  <td className="px-4 py-3.5 align-top">
                    <p className="font-mono font-semibold text-slate-800">
                      {formatINR(prop.currentTax)}/yr
                    </p>
                    <p className="text-xs text-slate-500">
                      {prop.registeredSqft} sq.ft • {prop.registeredType}
                    </p>
                  </td>

                  <td className="px-4 py-3.5 align-top max-w-xs">
                    <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-800 text-xs font-semibold border border-slate-200">
                      {prop.anomalyType}
                    </span>
                    <p className="text-xs text-emerald-700 font-medium mt-1 truncate">
                      OCR: &ldquo;{prop.ocrText}&rdquo;
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Actual: {prop.actualSqft} sq.ft ({prop.actualFloors}F) •{" "}
                      {prop.detectedType}
                    </p>
                  </td>

                  <td className="px-4 py-3.5 align-top">
                    <p className="font-mono font-bold text-slate-900">
                      {formatINR(prop.recalculatedTax)}/yr
                    </p>
                    <p className="text-xs font-mono font-bold text-emerald-700">
                      +{formatINR(prop.taxDue)}/yr
                    </p>
                  </td>

                  <td className="px-4 py-3.5 align-top">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold border ${statusBadge(
                        prop.status
                      )}`}
                    >
                      {prop.status}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 align-top text-right">
                    <div className="inline-flex flex-wrap justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setInspectingProperty(prop)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-600 text-white text-xs font-semibold shadow-xs cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {t(language, "btnInspect")}
                      </button>

                      {prop.status === "Notice Approved" && (
                        <button
                          type="button"
                          onClick={() => setNoticeProperty(prop)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          {t(language, "btnViewNotice")}
                        </button>
                      )}

                      {prop.status === "Pending Approval" && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              updatePropertyStatus(
                                prop.id,
                                "Re-inspection Assigned"
                              );
                              showToast(
                                `Re-inspection assigned for ${prop.id}`
                              );
                            }}
                            title={t(language, "btnReinspect")}
                            className="p-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 cursor-pointer"
                          >
                            <ClipboardCheck className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              updatePropertyStatus(prop.id, "Dismissed");
                              showToast(`Flag dismissed for ${prop.id}`);
                            }}
                            title={t(language, "btnDismiss")}
                            className="p-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-600 cursor-pointer"
                          >
                            <Ban className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inspection Modal */}
      {inspectingProperty && (
        <InspectionModal
          property={inspectingProperty}
          onClose={() => setInspectingProperty(null)}
          onApproveAndNotice={handleApproveAndNotice}
        />
      )}

      {/* Demand Notice + WhatsApp/PDF Modal */}
      {noticeProperty && (
        <DemandNoticeModal
          property={noticeProperty}
          onClose={() => setNoticeProperty(null)}
        />
      )}
    </div>
  );
}
