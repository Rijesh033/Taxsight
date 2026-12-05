"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import initialPropertiesData from "@/data/mockProperties.json";
import { DEMO_SCAN_NEW_PROPERTIES } from "@/data/demoScanQueue";
import { INITIAL_FIELD_SCANS } from "@/data/districtAnalytics";
import {
  FieldScanItem,
  Language,
  PropertyRecord,
  PropertyStatus,
} from "@/types";

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  properties: PropertyRecord[];
  updatePropertyStatus: (id: string, status: PropertyStatus) => void;
  isScanning: boolean;
  scanProgress: number;
  scanStageLabel: string;
  hasRunDemoScan: boolean;
  runDemoAiScan: () => void;
  fieldScans: FieldScanItem[];
  addFieldScan: (item: FieldScanItem) => void;
  syncOfflineScans: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");
  const [properties, setProperties] = useState<PropertyRecord[]>(
    initialPropertiesData as PropertyRecord[]
  );
  const [fieldScans, setFieldScans] = useState<FieldScanItem[]>(INITIAL_FIELD_SCANS);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStageLabel, setScanStageLabel] = useState("");
  const [hasRunDemoScan, setHasRunDemoScan] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4000);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => (prev === "en" ? "ta" : "en"));
  }, []);

  const updatePropertyStatus = useCallback(
    (id: string, status: PropertyStatus) => {
      setProperties((prev) =>
        prev.map((prop) => (prop.id === id ? { ...prop, status } : prop))
      );
    },
    []
  );

  const runDemoAiScan = useCallback(() => {
    if (isScanning) return;
    setIsScanning(true);
    setScanProgress(12);
    setScanStageLabel(
      language === "ta"
        ? "1/4: புவன் / OSM செயற்கைக்கோள் படங்கள் ஏற்றப்படுகின்றன..."
        : "1/4: Fetching Bhuvan / OSM Satellite Tiles..."
    );

    const steps = [
      {
        delay: 650,
        progress: 38,
        en: "2/4: Segmenting 2020 vs 2026 building footprints (U-Net GIS)...",
        ta: "2/4: 2020 vs 2026 கட்டிட அளவுகள் பிரிக்கப்படுகின்றன...",
      },
      {
        delay: 1350,
        progress: 68,
        en: "3/4: Running EasyOCR on geotagged street-view signboards...",
        ta: "3/4: தெருவோர கடைப் பலகைகளில் EasyOCR இயங்குகிறது...",
      },
      {
        delay: 2050,
        progress: 92,
        en: "4/4: Recomputing TN Panchayat tax slabs & 15% arrears...",
        ta: "4/4: தமிழ்நாடு ஊராட்சி வரி & 15% அபராதம் கணக்கிடப்படுகிறது...",
      },
    ];

    steps.forEach((step) => {
      setTimeout(() => {
        setScanProgress(step.progress);
        setScanStageLabel(language === "ta" ? step.ta : step.en);
      }, step.delay);
    });

    setTimeout(() => {
      setScanProgress(100);
      setIsScanning(false);
      setProperties((prev) => {
        const existingIds = new Set(prev.map((p) => p.id));
        const additions = DEMO_SCAN_NEW_PROPERTIES.filter(
          (p) => !existingIds.has(p.id)
        );
        return additions.length > 0 ? [...additions, ...prev] : prev;
      });
      setHasRunDemoScan(true);
      showToast(
        language === "ta"
          ? "AI ஆய்வு முடிந்தது: Azhagappapuram & Suchindram-ல் 2 புதிய முரண்பாடுகள் கண்டறியப்பட்டன!"
          : "AI Scan Complete: 2 new high-value anomalies flagged in Azhagappapuram & Suchindram!"
      );
    }, 2650);
  }, [isScanning, language, showToast]);

  const addFieldScan = useCallback((item: FieldScanItem) => {
    setFieldScans((prev) => [item, ...prev]);
  }, []);

  const syncOfflineScans = useCallback(() => {
    setFieldScans((prev) =>
      prev.map((s) =>
        s.syncStatus === "Offline Queued" ? { ...s, syncStatus: "Syncing" } : s
      )
    );
    setTimeout(() => {
      setFieldScans((prev) =>
        prev.map((s) => ({ ...s, syncStatus: "Synced" }))
      );
      showToast(
        language === "ta"
          ? "அனைத்து ஆஃப்லைன் தெரு பதிவுகளும் DRDA சர்வருடன் ஒத்திசைக்கப்பட்டன!"
          : "All offline street-view scans synced to DRDA Panchayat server!"
      );
    }, 1100);
  }, [language, showToast]);

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        properties,
        updatePropertyStatus,
        isScanning,
        scanProgress,
        scanStageLabel,
        hasRunDemoScan,
        runDemoAiScan,
        fieldScans,
        addFieldScan,
        syncOfflineScans,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used within AppProvider");
  }
  return ctx;
}
