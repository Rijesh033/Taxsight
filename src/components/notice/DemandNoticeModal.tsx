"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { jsPDF } from "jspdf";
import {
  X,
  Printer,
  MessageSquare,
  Send,
  CheckCircle2,
  QrCode,
  Phone,
  Loader2,
} from "lucide-react";
import { PropertyRecord } from "@/types";
import { useApp } from "@/context/AppContext";
import { t } from "@/lib/i18n";
import {
  calculatePropertyTax,
  formatINR,
  generateUpiString,
} from "@/lib/taxEngine";

interface DemandNoticeModalProps {
  property: PropertyRecord;
  onClose: () => void;
}

async function svgUrlToPngDataUrl(
  url: string,
  width: number,
  height: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas context unavailable"));
        return;
      }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = (err) => reject(err);
    img.src = url;
  });
}

export function DemandNoticeModal({
  property,
  onClose,
}: DemandNoticeModalProps) {
  const { language, showToast } = useApp();
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [phoneInput, setPhoneInput] = useState(property.phone);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [dispatchChannel, setDispatchChannel] = useState<
    null | "WhatsApp" | "SMS"
  >(null);
  const [dispatchSuccess, setDispatchSuccess] = useState<string | null>(null);

  const tax = calculatePropertyTax({
    registeredSqft: property.registeredSqft,
    actualSqft: property.actualSqft,
    registeredType: property.registeredType,
    detectedType: property.detectedType,
  });

  const upiUri = generateUpiString({
    propertyId: property.id,
    panchayat: property.panchayat,
    amount: tax.totalDemandAmount,
  });

  useEffect(() => {
    QRCode.toDataURL(upiUri, {
      width: 220,
      margin: 1,
      color: { dark: "#0f172a", light: "#ffffff" },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(""));
  }, [upiUri]);

  const handleDownloadPdf = async () => {
    setIsGeneratingPdf(true);
    try {
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

      // Header Navy Banner
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, 210, 32, "F");

      try {
        const sealPng = await svgUrlToPngDataUrl("/assets/tn-seal.svg", 160, 160);
        doc.addImage(sealPng, "PNG", 12, 5, 22, 22);
      } catch {
        // Continue cleanly if seal fails
      }

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text("GOVERNMENT OF TAMIL NADU", 108, 12, { align: "center" });
      doc.setFontSize(9.5);
      doc.setFont("helvetica", "normal");
      doc.text(
        "Rural Development & Panchayat Raj Department • Kanniyakumari District",
        108,
        18.5,
        { align: "center" }
      );
      doc.setTextColor(251, 191, 36);
      doc.setFont("helvetica", "bold");
      doc.text(
        `${property.panchayat.toUpperCase()} GRAM PANCHAYAT • PROPERTY TAX DEMAND NOTICE`,
        108,
        25.5,
        { align: "center" }
      );

      // Meta box
      doc.setTextColor(15, 23, 42);
      doc.setDrawColor(203, 213, 225);
      doc.setFillColor(248, 250, 252);
      doc.roundedRect(14, 38, 182, 30, 2, 2, "FD");

      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.text(`Notice No: TN/KKH/${property.id}/2026-27`, 18, 45);
      doc.text(`Date: 04-Dec-2026`, 155, 45);
      doc.setFont("helvetica", "normal");
      doc.text(`Owner Name: ${property.ownerName}`, 18, 52);
      doc.text(`Property ID: ${property.id}`, 130, 52);
      doc.text(
        `Address: Door ${property.doorNo}, ${property.street}, ${property.ward}`,
        18,
        59
      );
      doc.text(`Detected Anomaly: ${property.anomalyType}`, 18, 65);

      // Tax Assessment Table
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("1. Automated Tax Reassessment Breakdown", 14, 77);

      doc.setFillColor(226, 232, 240);
      doc.rect(14, 80, 182, 8, "F");
      doc.setFontSize(9);
      doc.text("Assessment Parameter", 18, 85.5);
      doc.text("Basis / Slab Rate", 88, 85.5);
      doc.text("Amount (INR)", 162, 85.5);

      const rows = [
        [
          "Current Registered Tax",
          `${tax.registeredSqft} sq.ft ${property.registeredType} @ Rs.${tax.registeredRate}/sq.ft`,
          `Rs. ${tax.currentTax.toLocaleString("en-IN")}/yr`,
        ],
        [
          "Recalculated Actual Tax",
          `${tax.actualSqft} sq.ft ${property.detectedType} @ Rs.${tax.detectedRate}/sq.ft`,
          `Rs. ${tax.recalculatedBaseTax.toLocaleString("en-IN")}/yr`,
        ],
        [
          "Annual Tax Differential",
          "Unassessed area / usage revision",
          `+Rs. ${tax.taxDifferential.toLocaleString("en-IN")}/yr`,
        ],
        [
          "Unreported Surcharge (15%)",
          "Sec. 172 TN Panchayats Act",
          `+Rs. ${tax.penaltyArrears.toLocaleString("en-IN")}`,
        ],
      ];

      let yPos = 94;
      doc.setFont("helvetica", "normal");
      rows.forEach(([label, basis, amt]) => {
        doc.text(label, 18, yPos);
        doc.text(basis, 88, yPos);
        doc.text(amt, 162, yPos);
        doc.setDrawColor(226, 232, 240);
        doc.line(14, yPos + 2.5, 196, yPos + 2.5);
        yPos += 9;
      });

      doc.setFillColor(15, 23, 42);
      doc.rect(14, yPos - 2, 182, 10, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10.5);
      doc.text("TOTAL DEMAND PAYABLE", 18, yPos + 4.5);
      doc.setTextColor(251, 191, 36);
      doc.text(
        `Rs. ${tax.totalDemandAmount.toLocaleString("en-IN")}`,
        162,
        yPos + 4.5
      );

      // Visual Proof Section
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(11);
      doc.text("2. Side-by-Side AI Visual Proof (Satellite + Street OCR)", 14, yPos + 18);

      try {
        const sat2020Png = await svgUrlToPngDataUrl(
          property.satelliteImg2020,
          560,
          340
        );
        const sat2026Png = await svgUrlToPngDataUrl(
          property.satelliteImg2026,
          560,
          340
        );
        const streetPng = await svgUrlToPngDataUrl(
          property.streetViewImg,
          560,
          340
        );
        doc.addImage(sat2020Png, "PNG", 14, yPos + 22, 58, 36);
        doc.addImage(sat2026Png, "PNG", 76, yPos + 22, 58, 36);
        doc.addImage(streetPng, "PNG", 138, yPos + 22, 58, 36);

        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.text("2020 Satellite Baseline", 14, yPos + 62);
        doc.text("2026 AI Footprint", 76, yPos + 62);
        doc.text(`Street OCR (${property.ocrConfidence}%)`, 138, yPos + 62);
      } catch {
        // ignore image error
      }

      // Payment QR Code Section
      const qrY = yPos + 72;
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(14, qrY, 182, 42, 2, 2, "D");

      if (qrDataUrl) {
        doc.addImage(qrDataUrl, "PNG", 18, qrY + 4, 34, 34);
      }

      doc.setFont("helvetica", "bold");
      doc.setFontSize(10.5);
      doc.text("Scan & Pay via BharatQR / UPI", 58, qrY + 11);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.text("UPI ID: tnpanchayat.kkh@sbi", 58, qrY + 18);
      doc.text(
        `Payable within 15 days to ${property.panchayat} Gram Panchayat Treasury.`,
        58,
        qrY + 24
      );
      doc.text(
        "Digitally signed by Panchayat Secretary via TaxSight AI Platform.",
        58,
        qrY + 33
      );

      doc.save(`TaxSight-Notice-${property.id}.pdf`);
      showToast(`PDF Demand Notice downloaded: TaxSight-Notice-${property.id}.pdf`);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleDispatch = (channel: "WhatsApp" | "SMS") => {
    setDispatchChannel(channel);
    setTimeout(() => {
      const msgId = `${channel === "WhatsApp" ? "WA" : "SMS"}-KKH-${Math.floor(
        100000 + Math.random() * 900000
      )}`;
      setDispatchSuccess(
        `${t(language, "whatsappSentSuccess")} (${channel} -> ${phoneInput} • ID: ${msgId})`
      );
      setDispatchChannel(null);
      showToast(`${channel} notice dispatched to ${phoneInput}`);
    }, 850);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[94vh] flex flex-col overflow-hidden">
        {/* Top Modal Bar */}
        <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <QrCode className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold">
              {t(language, "noticeModalTitle")}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Official Notice Document */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 bg-slate-100 space-y-5">
          <div className="bg-white border-2 border-slate-800 rounded-lg shadow-sm overflow-hidden">
            {/* Official Gov Masthead */}
            <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center gap-4 border-b-4 border-amber-500">
              <img
                src="/assets/tn-seal.svg"
                alt="TN Seal"
                className="w-16 h-16 shrink-0"
              />
              <div className="flex-1">
                <p className="text-xs font-bold tracking-widest text-amber-300 uppercase">
                  {t(language, "noticeHeaderGov")}
                </p>
                <p className="text-xs sm:text-sm text-slate-200 mt-0.5">
                  {t(language, "noticeHeaderDept")}
                </p>
                <h3 className="text-sm sm:text-base font-extrabold text-white mt-1">
                  {property.panchayat.toUpperCase()} GRAM PANCHAYAT •{" "}
                  {t(language, "noticeHeaderDoc")}
                </h3>
              </div>
              <div className="hidden sm:block text-right font-mono text-xs text-slate-300">
                <p>Ref: TN/KKH/{property.id}</p>
                <p>FY: 2026–2027</p>
              </div>
            </div>

            {/* Owner & Property Details */}
            <div className="p-5 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-lg border border-slate-200 text-xs sm:text-sm">
                <div>
                  <p className="text-slate-500">Assessee / Owner</p>
                  <p className="font-bold text-slate-900">
                    {language === "ta" ? property.ownerNameTa : property.ownerName}
                  </p>
                  <p className="text-slate-600 mt-1">
                    Door {property.doorNo}, {property.street}
                  </p>
                </div>
                <div className="sm:text-right">
                  <p className="text-slate-500">Property ID & Ward</p>
                  <p className="font-mono font-bold text-blue-700">
                    {property.id} • {property.ward}
                  </p>
                  <p className="text-slate-600 mt-1">
                    OCR Evidence: &ldquo;{property.ocrText}&rdquo;
                  </p>
                </div>
              </div>

              {/* Tax Differential Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm border border-slate-300">
                  <thead className="bg-slate-800 text-white">
                    <tr>
                      <th className="text-left px-3 py-2">Assessment Component</th>
                      <th className="text-left px-3 py-2">Area & Tariff</th>
                      <th className="text-right px-3 py-2">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    <tr>
                      <td className="px-3 py-2 font-medium">
                        {t(language, "registeredLabel")}
                      </td>
                      <td className="px-3 py-2 text-slate-600">
                        {tax.registeredSqft} sq.ft {property.registeredType} @ ₹
                        {tax.registeredRate}/sq.ft
                      </td>
                      <td className="px-3 py-2 text-right font-mono">
                        {formatINR(tax.currentTax)}/yr
                      </td>
                    </tr>
                    <tr className="bg-blue-50/50">
                      <td className="px-3 py-2 font-medium">
                        {t(language, "recalculatedLabel")}
                      </td>
                      <td className="px-3 py-2 text-slate-700">
                        {tax.actualSqft} sq.ft {property.detectedType} @ ₹
                        {tax.detectedRate}/sq.ft
                      </td>
                      <td className="px-3 py-2 text-right font-mono font-bold">
                        {formatINR(tax.recalculatedBaseTax)}/yr
                      </td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-medium text-emerald-800">
                        {t(language, "differentialLabel")}
                      </td>
                      <td className="px-3 py-2 text-slate-600">
                        Net Annual Reassessment Differential
                      </td>
                      <td className="px-3 py-2 text-right font-mono font-bold text-emerald-700">
                        +{formatINR(tax.taxDifferential)}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-medium text-amber-800">
                        {t(language, "surchargeLabel")}
                      </td>
                      <td className="px-3 py-2 text-slate-600">
                        15% Penalty Surcharge on Arrears
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-amber-700">
                        +{formatINR(tax.penaltyArrears)}
                      </td>
                    </tr>
                    <tr className="bg-slate-900 text-white font-bold">
                      <td className="px-3 py-2.5" colSpan={2}>
                        {t(language, "totalDemandLabel")}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-amber-300 text-base">
                        {formatINR(tax.totalDemandAmount)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Side-by-Side Visual Evidence Strip */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Certified AI Visual Evidence (Satellite GIS + Street-View OCR)
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="border border-slate-200 rounded-lg overflow-hidden">
                    <img
                      src={property.satelliteImg2020}
                      alt="2020 Satellite"
                      className="w-full h-24 object-cover"
                    />
                    <p className="text-[10px] text-center py-1 bg-slate-50 font-mono">
                      2020 ({property.registeredSqft} sq.ft)
                    </p>
                  </div>
                  <div className="border border-slate-200 rounded-lg overflow-hidden">
                    <img
                      src={property.satelliteImg2026}
                      alt="2026 Satellite"
                      className="w-full h-24 object-cover"
                    />
                    <p className="text-[10px] text-center py-1 bg-slate-50 font-mono">
                      2026 ({property.actualSqft} sq.ft)
                    </p>
                  </div>
                  <div className="border border-slate-200 rounded-lg overflow-hidden">
                    <img
                      src={property.streetViewImg}
                      alt="Street OCR"
                      className="w-full h-24 object-cover"
                    />
                    <p className="text-[10px] text-center py-1 bg-slate-50 font-mono">
                      OCR ({property.ocrConfidence}%)
                    </p>
                  </div>
                </div>
              </div>

              {/* UPI QR Payment Footer */}
              <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-50 border border-slate-300 rounded-xl p-4">
                <div className="w-28 h-28 bg-white border border-slate-300 rounded-lg p-1.5 shrink-0 flex items-center justify-center">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt="UPI Payment QR Code"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <QrCode className="w-16 h-16 text-slate-400" />
                  )}
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <span className="inline-block px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[11px] font-bold mb-1">
                    {t(language, "scanToPayUpi")}
                  </span>
                  <p className="text-sm font-bold text-slate-900">
                    UPI ID: <span className="font-mono">tnpanchayat.kkh@sbi</span>
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    Amount pre-filled: <strong>{formatINR(tax.totalDemandAmount)}</strong>{" "}
                    • Instant Treasury Receipt issued upon payment.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* WhatsApp / SMS Dispatch Simulator Box */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-600" />
                <h4 className="text-sm font-bold text-slate-900">
                  {t(language, "whatsappDispatchTitle")}
                </h4>
              </div>
              <span className="text-[11px] font-mono text-slate-500">
                Meta Cloud API + NIC SMS Gateway
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative flex-1">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="+91 98765 43210"
                />
              </div>

              <button
                type="button"
                onClick={() => handleDispatch("WhatsApp")}
                disabled={dispatchChannel !== null}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                {dispatchChannel === "WhatsApp" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {t(language, "whatsappBtn")}
              </button>

              <button
                type="button"
                onClick={() => handleDispatch("SMS")}
                disabled={dispatchChannel !== null}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                {dispatchChannel === "SMS" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <MessageSquare className="w-4 h-4" />
                )}
                {t(language, "smsBtn")}
              </button>
            </div>

            {dispatchSuccess && (
              <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium px-3 py-2 rounded-lg">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{dispatchSuccess}</span>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Print/Download Bar */}
        <div className="bg-white border-t border-slate-200 px-5 py-3.5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 text-sm font-semibold cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isGeneratingPdf}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-600 text-white text-sm font-bold shadow-sm cursor-pointer"
          >
            {isGeneratingPdf ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Printer className="w-4 h-4" />
            )}
            {t(language, "printPdfBtn")}
          </button>
        </div>
      </div>
    </div>
  );
}
