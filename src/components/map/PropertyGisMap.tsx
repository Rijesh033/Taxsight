"use client";

import React, { useEffect, useRef, useState } from "react";
import { PropertyRecord } from "@/types";
import { Layers } from "lucide-react";

interface PropertyGisMapProps {
  property: PropertyRecord;
  registeredLabel: string;
  actualLabel: string;
}

export function PropertyGisMap({
  property,
  registeredLabel,
  actualLabel,
}: PropertyGisMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const [tileMode, setTileMode] = useState<"satellite" | "street">("satellite");

  useEffect(() => {
    let isMounted = true;
    let mapInstance: import("leaflet").Map | null = null;

    async function initMap() {
      if (!containerRef.current) return;
      const L = (await import("leaflet")).default;
      if (!isMounted || !containerRef.current) return;

      // Clear any previous instance cleanly
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }

      mapInstance = L.map(containerRef.current, {
        center: [property.lat, property.lng],
        zoom: 19,
        zoomControl: true,
        attributionControl: false,
      });

      const tileUrl =
        tileMode === "satellite"
          ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

      L.tileLayer(tileUrl, {
        maxZoom: 20,
      }).addTo(mapInstance);

      // Convert GeoJSON [lng, lat] to Leaflet [lat, lng]
      const actualCoords = property.actualPolygon.coordinates[0].map(
        ([lng, lat]) => [lat, lng] as [number, number]
      );
      const regCoords = property.registeredPolygon.coordinates[0].map(
        ([lng, lat]) => [lat, lng] as [number, number]
      );

      // Red Polygon: AI-Detected Actual Footprint
      L.polygon(actualCoords, {
        color: "#ef4444",
        weight: 3,
        fillColor: "#ef4444",
        fillOpacity: 0.35,
      })
        .bindPopup(
          `<strong>${actualLabel}</strong><br/>${property.actualSqft} sq.ft (${property.actualFloors}F) • ${property.detectedType}`
        )
        .addTo(mapInstance);

      // Blue Polygon: Legacy Registered Footprint
      if (property.registeredSqft > 0) {
        L.polygon(regCoords, {
          color: "#38bdf8",
          weight: 2.5,
          dashArray: "6, 4",
          fillColor: "#0284c7",
          fillOpacity: 0.35,
        })
          .bindPopup(
            `<strong>${registeredLabel}</strong><br/>${property.registeredSqft} sq.ft (${property.registeredFloors}F) • ${property.registeredType}`
          )
          .addTo(mapInstance);
      }

      const marker = L.circleMarker([property.lat, property.lng], {
        radius: 5,
        color: "#ffffff",
        weight: 2,
        fillColor: "#f59e0b",
        fillOpacity: 1,
      }).addTo(mapInstance);
      marker.bindTooltip(`${property.id} • ${property.ownerName}`, {
        direction: "top",
      });

      mapRef.current = mapInstance;
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [property, tileMode, registeredLabel, actualLabel]);

  return (
    <div className="relative w-full h-64 rounded-lg overflow-hidden border border-slate-700 bg-slate-900">
      {/* Subtle GIS grid fallback underneath tiles if offline */}
      <div
        className="absolute inset-0 opacity-25 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(to right, #334155 1px, transparent 1px), linear-gradient(to bottom, #334155 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div ref={containerRef} className="w-full h-full" />

      {/* Tile Mode Toggle */}
      <button
        type="button"
        onClick={() =>
          setTileMode((prev) => (prev === "satellite" ? "street" : "satellite"))
        }
        className="absolute top-2.5 right-2.5 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-950/90 hover:bg-slate-900 text-white text-[11px] font-medium border border-slate-700 shadow cursor-pointer"
      >
        <Layers className="w-3.5 h-3.5 text-amber-400" />
        <span>{tileMode === "satellite" ? "OSM Street" : "Satellite"}</span>
      </button>

      {/* Polygon Legend Overlay */}
      <div className="absolute bottom-2.5 left-2.5 z-20 flex flex-wrap items-center gap-3 bg-slate-950/90 text-white px-2.5 py-1.5 rounded border border-slate-700 text-[11px]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-sky-500/50 border-2 border-dashed border-sky-400 inline-block" />
          {registeredLabel} ({property.registeredSqft} sq.ft)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-red-500/50 border-2 border-red-500 inline-block" />
          {actualLabel} ({property.actualSqft} sq.ft)
        </span>
      </div>
    </div>
  );
}
