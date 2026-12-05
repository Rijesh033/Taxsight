import { NextResponse } from "next/server";
import { DEMO_SCAN_NEW_PROPERTIES } from "@/data/demoScanQueue";

export async function POST() {
  return NextResponse.json({
    status: "completed",
    pipeline: [
      "Satellite Polygon Segmentation (Bhuvan / OSM)",
      "Street-View Signboard OCR (EasyOCR)",
      "TN Gram Panchayat Slab Recalculation",
    ],
    newlyFlaggedCount: DEMO_SCAN_NEW_PROPERTIES.length,
    newlyFlagged: DEMO_SCAN_NEW_PROPERTIES,
    timestamp: new Date().toISOString(),
  });
}
