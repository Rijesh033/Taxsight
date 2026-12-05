"use client";

import React, { useState } from "react";
import { SlidersHorizontal } from "lucide-react";

interface TimeMachineSliderProps {
  img2020: string;
  img2026: string;
  year2020Label: string;
  year2026Label: string;
  registeredSqft: number;
  actualSqft: number;
}

export function TimeMachineSlider({
  img2020,
  img2026,
  year2020Label,
  year2026Label,
  registeredSqft,
  actualSqft,
}: TimeMachineSliderProps) {
  const [splitPercent, setSplitPercent] = useState(52);

  return (
    <div className="space-y-2">
      <div className="relative w-full h-60 rounded-lg overflow-hidden border border-slate-700 bg-slate-950 select-none">
        {/* Base Layer: 2026 Actual Capture */}
        <img
          src={img2026}
          alt={year2026Label}
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Clipped Layer: 2020 Baseline */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
        >
          <img
            src={img2020}
            alt={year2020Label}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Vertical Divider Line */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)] pointer-events-none"
          style={{ left: `${splitPercent}%` }}
        >
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg border-2 border-white">
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Corner Badges */}
        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-sky-950/90 text-sky-300 border border-sky-500/40 text-[11px] font-mono font-semibold">
          {year2020Label} • {registeredSqft} sq.ft
        </span>
        <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-red-950/90 text-red-300 border border-red-500/40 text-[11px] font-mono font-semibold">
          {year2026Label} • {actualSqft} sq.ft
        </span>
      </div>

      {/* Interactive Range Scrub Control */}
      <div className="flex items-center gap-3 px-1">
        <span className="text-[11px] font-mono text-sky-700 font-semibold whitespace-nowrap">
          2020
        </span>
        <input
          type="range"
          min={5}
          max={95}
          value={splitPercent}
          onChange={(e) => setSplitPercent(Number(e.target.value))}
          aria-label="Satellite Time-Machine Year Slider"
          className="w-full accent-blue-600 cursor-pointer"
        />
        <span className="text-[11px] font-mono text-red-700 font-semibold whitespace-nowrap">
          2026
        </span>
      </div>
    </div>
  );
}
