import { NextResponse } from "next/server";
import mockProperties from "@/data/mockProperties.json";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const panchayat = searchParams.get("panchayat");

  let results = mockProperties;

  if (category && category !== "All") {
    results = results.filter((item) => item.anomalyCategory === category);
  }

  if (panchayat) {
    results = results.filter(
      (item) => item.panchayat.toLowerCase() === panchayat.toLowerCase()
    );
  }

  return NextResponse.json({
    district: "Kanniyakumari",
    problemCode: "KKH-17",
    count: results.length,
    properties: results,
  });
}
