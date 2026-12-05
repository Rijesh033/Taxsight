"use client";

import React, { useEffect, useState } from "react";
import {
  Camera,
  Wifi,
  WifiOff,
  MapPin,
  UploadCloud,
  CheckCircle2,
  Clock,
  Play,
  Pause,
  PlusCircle,
  Smartphone,
  RefreshCw,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { t } from "@/lib/i18n";
import { FieldScanItem } from "@/types";

const SIMULATED_STREET_FRAMES = [
  {
    img: "/assets/street-KKH-RAJ-209.svg",
    ocrText: "SMS Traders - Wholesale Shop",
    confidence: 96,
    panchayat: "Rajakkamangalam",
    street: "Beach Road, Ward 2",
    lat: 8.1218,
    lng: 77.3812,
    bbox: { x: 15, y: 34, width: 70, height: 17 },
  },
  {
    img: "/assets/street-KKH-SUC-118.svg",
    ocrText: "Kanniya Medicals & General Store",
    confidence: 94,
    panchayat: "Suchindram",
    street: "Car Street, Ward 5",
    lat: 8.1554,
    lng: 77.4632,
    bbox: { x: 14, y: 33, width: 72, height: 17 },
  },
  {
    img: "/assets/street-KKH-AGT-402.svg",
    ocrText: "Murugan Supermarket & Cold Storage",
    confidence: 96,
    panchayat: "Agasteeswaram",
    street: "Main Road, Ward 3",
    lat: 8.0883,
    lng: 77.5385,
    bbox: { x: 14, y: 33, width: 72, height: 17 },
  },
  {
    img: "/assets/street-KKH-KOT-315.svg",
    ocrText: "Kumari Diagnostic Lab & Pharmacy",
    confidence: 95,
    panchayat: "Kottaram",
    street: "Cape Road, Ward 4",
    lat: 8.1114,
    lng: 77.5349,
    bbox: { x: 14, y: 33, width: 72, height: 17 },
  },
];

export default function FieldAgentPwaPage() {
  const { language, fieldScans, addFieldScan, syncOfflineScans, showToast } =
    useApp();
  const [isCameraRunning, setIsCameraRunning] = useState(true);
  const [isOnline, setIsOnline] = useState(false);
  const [frameIndex, setFrameIndex] = useState(0);

  useEffect(() => {
    if (!isCameraRunning) return;
    const timer = setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % SIMULATED_STREET_FRAMES.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [isCameraRunning]);

  const activeFrame = SIMULATED_STREET_FRAMES[frameIndex];
  const offlineCount = fieldScans.filter(
    (s) => s.syncStatus === "Offline Queued"
  ).length;

  const handleToggleConnectivity = () => {
    const nextOnline = !isOnline;
    setIsOnline(nextOnline);
    if (nextOnline && offlineCount > 0) {
      syncOfflineScans();
    }
  };

  const handleCaptureFrame = () => {
    const newScan: FieldScanItem = {
      id: `SCN-${Math.floor(910 + Math.random() * 89)}`,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      panchayat: activeFrame.panchayat,
      street: activeFrame.street,
      lat: activeFrame.lat,
      lng: activeFrame.lng,
      ocrText: activeFrame.ocrText,
      confidence: activeFrame.confidence,
      detectedUsage: "Commercial",
      syncStatus: isOnline ? "Synced" : "Offline Queued",
    };
    addFieldScan(newScan);
    showToast(
      isOnline
        ? `Captured & synced: "${activeFrame.ocrText}"`
        : `Saved to offline GPS queue: "${activeFrame.ocrText}"`
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
            <Smartphone className="w-4 h-4" />
            <span>Android Mobile PWA • Zero-Hardware Street Capture</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
            {t(language, "pwaHeader")}
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {t(language, "pwaSubheader")}
          </p>
        </div>

        {/* Network Mode Switcher */}
        <button
          type="button"
          onClick={handleToggleConnectivity}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border shadow-xs cursor-pointer ${
            isOnline
              ? "bg-emerald-50 text-emerald-800 border-emerald-300"
              : "bg-amber-50 text-amber-900 border-amber-300"
          }`}
        >
          {isOnline ? (
            <Wifi className="w-4 h-4 text-emerald-600" />
          ) : (
            <WifiOff className="w-4 h-4 text-amber-600" />
          )}
          <span>
            {isOnline
              ? t(language, "pwaOnlineMode")
              : t(language, "pwaOfflineMode")}
          </span>
        </button>
      </div>

      {/* Main Split: Android Phone Mockup + Offline Upload Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Android Smartphone Viewport Simulator */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="w-full max-w-[380px] rounded-[2.4rem] bg-slate-950 p-3 shadow-2xl border-4 border-slate-800">
            {/* Phone Speaker Notch */}
            <div className="flex items-center justify-between px-5 pt-1 pb-2.5 text-[11px] font-mono text-slate-300">
              <span>9:41 AM</span>
              <div className="w-20 h-4 rounded-full bg-slate-900 border border-slate-800" />
              <span className={isOnline ? "text-emerald-400" : "text-amber-400"}>
                {isOnline ? "4G • GPS" : "OFFLINE"}
              </span>
            </div>

            {/* App Screen */}
            <div className="bg-slate-900 rounded-[1.8rem] overflow-hidden border border-slate-800">
              {/* PWA Top Bar */}
              <div className="bg-slate-950 px-4 py-3 flex items-center justify-between border-b border-slate-800">
                <div>
                  <p className="text-xs font-bold text-white">
                    TaxSight Field Scanner
                  </p>
                  <p className="text-[10px] text-slate-400 font-mono">
                    {activeFrame.panchayat} • {activeFrame.street}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 text-[10px] font-mono font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                  {isCameraRunning ? "LIVE AI" : "PAUSED"}
                </span>
              </div>

              {/* Camera Viewfinder */}
              <div className="relative h-72 bg-black overflow-hidden">
                <img
                  src={activeFrame.img}
                  alt={activeFrame.ocrText}
                  className="w-full h-full object-cover"
                />

                {/* Scanning Reticle Grid */}
                <div className="absolute inset-0 pointer-events-none border-2 border-emerald-400/20" />

                {/* Real-time EasyOCR Bounding Box */}
                <div
                  className="absolute border-2 border-emerald-400 bg-emerald-500/15 rounded-xs shadow-[0_0_16px_rgba(52,211,153,0.6)] transition-all duration-500"
                  style={{
                    left: `${activeFrame.bbox.x}%`,
                    top: `${activeFrame.bbox.y}%`,
                    width: `${activeFrame.bbox.width}%`,
                    height: `${activeFrame.bbox.height}%`,
                  }}
                >
                  <div className="absolute -top-6 left-0 px-2 py-0.5 rounded bg-emerald-400 text-slate-950 font-mono text-[10px] font-extrabold whitespace-nowrap shadow">
                    EasyOCR: &ldquo;{activeFrame.ocrText}&rdquo; [
                    {activeFrame.confidence}%]
                  </div>
                </div>

                {/* Live GPS Telemetry Overlay */}
                <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-slate-950/90 border border-slate-700 rounded-lg px-2.5 py-1.5 flex items-center justify-between text-[10px] font-mono text-slate-200">
                  <span className="inline-flex items-center gap-1 text-emerald-400">
                    <MapPin className="w-3 h-3" />
                    {activeFrame.lat.toFixed(4)}° N,{" "}
                    {activeFrame.lng.toFixed(4)}° E
                  </span>
                  <span className="text-amber-300">Commercial Flag</span>
                </div>
              </div>

              {/* Mobile Capture Controls */}
              <div className="p-4 bg-slate-950 space-y-2.5">
                <button
                  type="button"
                  onClick={handleCaptureFrame}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold shadow cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  {t(language, "pwaCaptureSample")}
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setIsCameraRunning((prev) => !prev)}
                    className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    {isCameraRunning ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        {t(language, "pwaStopScan")}
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        {t(language, "pwaStartScan")}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setFrameIndex(
                        (prev) => (prev + 1) % SIMULATED_STREET_FRAMES.length
                      )
                    }
                    className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    Next Street
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel: Geotagged Upload Queue & Sync Status */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="bg-slate-900 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold">
                Geotagged Street-View Upload Queue
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                {offlineCount > 0
                  ? `${offlineCount} Street Scans Stored Offline → Auto-syncs when network connects`
                  : "All captured street frames synced with DRDA Panchayat Server"}
              </p>
            </div>

            <button
              type="button"
              onClick={syncOfflineScans}
              disabled={offlineCount === 0}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                offlineCount > 0
                  ? "bg-amber-500 hover:bg-amber-400 text-slate-950"
                  : "bg-slate-800 text-slate-400 cursor-not-allowed"
              }`}
            >
              <UploadCloud className="w-4 h-4" />
              {t(language, "pwaSyncNow")} ({offlineCount})
            </button>
          </div>

          <div className="divide-y divide-slate-200">
            {fieldScans.map((scan) => (
              <div
                key={scan.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-slate-50"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {scan.id}
                    </span>
                    <span className="text-xs font-semibold text-slate-900">
                      {scan.panchayat} • {scan.street}
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {scan.timestamp}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-800">
                    EasyOCR: &ldquo;{scan.ocrText}&rdquo;{" "}
                    <span className="text-xs font-mono text-emerald-700">
                      [{scan.confidence}%]
                    </span>
                  </p>
                  <p className="text-xs text-slate-500 font-mono flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {scan.lat.toFixed(4)}° N, {scan.lng.toFixed(4)}° E • Tagged{" "}
                    {scan.detectedUsage}
                  </p>
                </div>

                <div className="shrink-0">
                  {scan.syncStatus === "Synced" ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Synced
                    </span>
                  ) : scan.syncStatus === "Syncing" ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-semibold border border-blue-200">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Syncing...
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-semibold border border-amber-200">
                      <Clock className="w-3.5 h-3.5" />
                      Offline Queued
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
