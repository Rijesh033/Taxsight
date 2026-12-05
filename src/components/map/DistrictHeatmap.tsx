"use client";

import React, { useEffect, useRef } from "react";
import { TOP_LEAKAGE_PANCHAYATS } from "@/data/districtAnalytics";
import { PanchayatLeakage } from "@/types";

interface DistrictHeatmapProps {
  selectedPanchayat?: string | null;
  onSelectPanchayat?: (name: string) => void;
}

function getSeverityColor(severity: PanchayatLeakage["severity"]): string {
  switch (severity) {
    case "Critical":
      return "#991b1b"; // dark red
    case "High":
      return "#dc2626"; // red
    case "Moderate":
      return "#d97706"; // amber
    default:
      return "#16a34a"; // green
  }
}

export function DistrictHeatmap({
  selectedPanchayat,
  onSelectPanchayat,
}: DistrictHeatmapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function initMap() {
      if (!containerRef.current) return;
      const L = (await import("leaflet")).default;
      if (!isMounted || !containerRef.current) return;

      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }

      const map = L.map(containerRef.current, {
        center: [8.165, 77.465],
        zoom: 11,
        zoomControl: true,
        attributionControl: false,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
      }).addTo(map);

      TOP_LEAKAGE_PANCHAYATS.forEach((p) => {
        const color = getSeverityColor(p.severity);
        const isSelected = selectedPanchayat === p.name;

        const poly = L.polygon(p.polygon as [number, number][], {
          color: isSelected ? "#0f172a" : color,
          weight: isSelected ? 3.5 : 2,
          fillColor: color,
          fillOpacity: isSelected ? 0.65 : 0.45,
        }).addTo(map);

        poly.bindPopup(`
          <div style="font-family: system-ui, sans-serif; min-width: 170px;">
            <strong style="font-size: 13px;">${p.name} GP</strong><br/>
            <span style="font-size: 11px; color: #475569;">Block: ${p.block} • ${p.status}</span>
            <hr style="margin: 6px 0; border-color: #e2e8f0;" />
            <div style="font-size: 12px;">
              Leakage: <strong style="color: ${color};">₹${p.recoverableLakhs} Lakhs</strong><br/>
              Flagged: <strong>${p.flaggedCount.toLocaleString("en-IN")}</strong> / ${p.totalProperties.toLocaleString("en-IN")}
            </div>
          </div>
        `);

        poly.on("click", () => {
          onSelectPanchayat?.(p.name);
        });

        L.circleMarker([p.lat, p.lng], {
          radius: 5,
          color: "#ffffff",
          weight: 1.5,
          fillColor: color,
          fillOpacity: 1,
        })
          .bindTooltip(`${p.name}: ₹${p.recoverableLakhs}L`, {
            direction: "top",
          })
          .addTo(map);
      });

      mapRef.current = map;
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [selectedPanchayat, onSelectPanchayat]);

  return (
    <div className="relative w-full h-80 sm:h-96 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
      <div ref={containerRef} className="w-full h-full" />

      {/* Severity Legend */}
      <div className="absolute bottom-3 left-3 z-20 bg-slate-950/90 text-white px-3 py-2 rounded-lg border border-slate-700 text-[11px] flex flex-wrap items-center gap-3 shadow">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-red-900 border border-red-400 inline-block" />
          Critical (&gt;₹1.2 Cr)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-red-600 inline-block" />
          High (₹90L–1.2 Cr)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-amber-600 inline-block" />
          Moderate (₹60L–90L)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-green-600 inline-block" />
          Low (&lt;₹60L)
        </span>
      </div>
    </div>
  );
}
