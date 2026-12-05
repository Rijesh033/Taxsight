"use client";

import React, { useState } from "react";
import {
  X,
  Satellite,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Ban,
  MapPin,
  Calculator,
  Clock,
  Map as MapIcon,
} from "lucide-react";
import { PropertyRecord } from "@/types";
import { useApp } from "@/context/AppContext";
import { t } from "@/lib/i18n";
import { calculatePropertyTax, formatINR } from "@/lib/taxEngine";
import { formatCoord } from "@/lib/utils";
import { PropertyGisMap } from "@/components/map/PropertyGisMap";
import { TimeMachineSlider } from "@/components/inspection/TimeMachineSlider";

interface InspectionModalProps {
  property: PropertyRecord;
  onClose: () => void;
  onApproveAndNotice: (property: PropertyRecord) => void;
}

export function InspectionModal({
  property,
  onClose,
  onApproveAndNotice,
}: InspectionModalProps) {
  const { language, updatePropertyStatus, showToast } = useApp();
  const [satViewMode, setSatViewMode] = useState<"timemachine" | "gis">(
    "timemachine"
  );

  const tax = calculatePropertyTax({
    registeredSqft: property.registeredSqft,
    actualSqft: property.actualSqft,
    registeredType: property.registeredType,
    detectedType: property.detectedType,
  });

  const handleAssignReinspection = () => {
    updatePropertyStatus(property.id, "Re-inspection Assigned");
    showToast(
      language === "ta"
        ? `${property.id}: கள மறுஆய்வுக்காக ஒதுக்கப்பட்டது.`
        : `${property.id} assigned to Panchayat Field Inspector for verification.`
    );
    onClose();
  };

  const handleDismiss = () => {
    updatePropertyStatus(property.id, "Dismissed");
    showToast(
      language === "ta"
        ? `${property.id}: முரண்பாடு குறியீடு நிராகரிக்கப்பட்டது.`
        : `${property.id} anomaly flag dismissed.`
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-6xl max-h-[94vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-start sm:items-center justify-between gap-4 border-b border-slate-800">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-2.5 py-0.5 rounded bg-blue-600 text-white font-mono text-xs font-bold">
                {property.id}
              </span>
              <h2 className="text-base sm:text-lg font-bold">
                {t(language, "modalTitle")}
              </h2>
              <span className="px-2 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/40 text-xs font-medium">
                {property.anomalyType}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              {language === "ta" ? property.ownerNameTa : property.ownerName} • Door{" "}
              {property.doorNo}, {property.street} ({property.ward})
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
            aria-label="Close inspection modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-slate-50">
          {/* Side-by-Side Visual Comparison Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* LEFT PANEL: Satellite GIS + Time Machine */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
                    <Satellite className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {t(language, "satPanelTitle")}
                    </h3>
                    <p className="text-[11px] text-slate-500 font-mono">
                      {formatCoord(property.lat, "lat")},{" "}
                      {formatCoord(property.lng, "lng")}
                    </p>
                  </div>
                </div>

                {/* Switch between Time-Machine Slider and Interactive Leaflet Polygons */}
                <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setSatViewMode("timemachine")}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                      satViewMode === "timemachine"
                        ? "bg-slate-900 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    2020 vs 2026
                  </button>
                  <button
                    type="button"
                    onClick={() => setSatViewMode("gis")}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                      satViewMode === "gis"
                        ? "bg-slate-900 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <MapIcon className="w-3.5 h-3.5" />
                    GIS Polygons
                  </button>
                </div>
              </div>

              {satViewMode === "timemachine" ? (
                <TimeMachineSlider
                  img2020={property.satelliteImg2020}
                  img2026={property.satelliteImg2026}
                  year2020Label={t(language, "year2020")}
                  year2026Label={t(language, "year2026")}
                  registeredSqft={property.registeredSqft}
                  actualSqft={property.actualSqft}
                />
              ) : (
                <PropertyGisMap
                  property={property}
                  registeredLabel={t(language, "registeredLegend")}
                  actualLabel={t(language, "actualLegend")}
                />
              )}

              {/* Footprint Metrics Row */}
              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="rounded-lg bg-sky-50 border border-sky-200 px-3 py-2">
                  <p className="text-[11px] text-sky-700 font-medium">
                    2020 Registered
                  </p>
                  <p className="text-sm font-bold text-sky-950 font-mono">
                    {property.registeredSqft} sq.ft ({property.registeredFloors}F)
                  </p>
                </div>
                <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2">
                  <p className="text-[11px] text-red-700 font-medium">
                    2026 AI Actual
                  </p>
                  <p className="text-sm font-bold text-red-950 font-mono">
                    {property.actualSqft} sq.ft ({property.actualFloors}F)
                  </p>
                </div>
                <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2">
                  <p className="text-[11px] text-amber-800 font-medium">
                    Unassessed Delta
                  </p>
                  <p className="text-sm font-bold text-amber-950 font-mono">
                    +{Math.max(0, property.actualSqft - property.registeredSqft)}{" "}
                    sq.ft
                  </p>
                </div>
              </div>
            </div>

            {/* RIGHT PANEL: Street-View OCR Proof */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                    <Camera className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {t(language, "streetPanelTitle")}
                    </h3>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-emerald-600" />
                      Geotagged Mobile Capture • AI Confidence{" "}
                      {property.aiConfidence}%
                    </p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-mono font-bold">
                  EasyOCR: {property.ocrConfidence}%
                </span>
              </div>

              {/* Street-View Image with Live Bounding Box Overlay */}
              <div className="relative w-full h-60 rounded-lg overflow-hidden border border-slate-700 bg-slate-900">
                <img
                  src={property.streetViewImg}
                  alt={property.ocrText}
                  className="w-full h-full object-cover"
                />
                {property.ocrDetections.map((det, idx) => (
                  <div
                    key={idx}
                    className="absolute border-2 border-emerald-400 bg-emerald-400/15 rounded-xs shadow-[0_0_12px_rgba(52,211,153,0.45)]"
                    style={{
                      left: `${det.bbox.x}%`,
                      top: `${det.bbox.y}%`,
                      width: `${det.bbox.width}%`,
                      height: `${det.bbox.height}%`,
                    }}
                  >
                    <span className="absolute -top-5 left-0 px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950 font-mono text-[10px] font-bold whitespace-nowrap shadow">
                      {det.category} • {det.confidence}%
                    </span>
                  </div>
                ))}
              </div>

              {/* Extracted OCR Text Card */}
              <div className="rounded-lg bg-slate-900 text-slate-100 p-3 border border-slate-800 space-y-1">
                <div className="flex items-center justify-between text-[11px] text-emerald-400 font-mono">
                  <span>{t(language, "ocrExtractedLabel")}</span>
                  <span>
                    Usage: {property.registeredType} →{" "}
                    <strong className="text-amber-300">
                      {property.detectedType}
                    </strong>
                  </span>
                </div>
                <p className="text-sm font-bold text-white tracking-wide">
                  &ldquo;{property.ocrText}&rdquo;
                </p>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {property.notes}
                </p>
              </div>
            </div>
          </div>

          {/* AUTOMATED TAX CALCULATION BOX */}
          <div className="bg-white rounded-xl border-2 border-slate-900/15 shadow-sm p-4 sm:p-5">
            <div className="flex items-center gap-2 mb-3">
              <Calculator className="w-5 h-5 text-blue-700" />
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                {t(language, "taxBreakdownTitle")}
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="rounded-lg bg-slate-100 border border-slate-200 p-3">
                <p className="text-xs text-slate-600 font-medium">
                  {t(language, "registeredLabel")}
                </p>
                <p className="text-lg font-bold text-slate-900 font-mono mt-1">
                  {formatINR(tax.currentTax)}/yr
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {tax.registeredSqft} sq.ft {property.registeredType} @ ₹
                  {tax.registeredRate}/sq.ft
                </p>
              </div>

              <div className="rounded-lg bg-blue-50 border border-blue-200 p-3">
                <p className="text-xs text-blue-800 font-medium">
                  {t(language, "recalculatedLabel")}
                </p>
                <p className="text-lg font-bold text-blue-950 font-mono mt-1">
                  {formatINR(tax.recalculatedBaseTax)}/yr
                </p>
                <p className="text-[11px] text-blue-700 mt-0.5">
                  {tax.actualSqft} sq.ft {property.detectedType} @ ₹
                  {tax.detectedRate}/sq.ft
                </p>
              </div>

              <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3">
                <p className="text-xs text-emerald-800 font-medium">
                  {t(language, "differentialLabel")}
                </p>
                <p className="text-lg font-bold text-emerald-700 font-mono mt-1">
                  +{formatINR(tax.taxDifferential)}/yr
                </p>
                <p className="text-[11px] text-emerald-700 mt-0.5">
                  {t(language, "surchargeLabel")}: +
                  {formatINR(tax.penaltyArrears)}
                </p>
              </div>

              <div className="rounded-lg bg-slate-900 text-white p-3 flex flex-col justify-center">
                <p className="text-xs text-amber-300 font-medium">
                  {t(language, "totalDemandLabel")}
                </p>
                <p className="text-2xl font-extrabold text-white font-mono mt-1">
                  {formatINR(tax.totalDemandAmount)}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Includes 15% unreported surcharge
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Action Bar */}
        <div className="bg-white border-t border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleAssignReinspection}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4" />
              {t(language, "btnAssignField")}
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <Ban className="w-4 h-4" />
              {t(language, "btnDismissFlag")}
            </button>
          </div>

          <button
            type="button"
            onClick={() => onApproveAndNotice(property)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-600 text-white text-sm font-bold shadow-sm cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            {t(language, "btnApproveNotice")}
          </button>
        </div>
      </div>
    </div>
  );
}
