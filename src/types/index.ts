export type Language = "en" | "ta";

export type PropertyUsage = "Residential" | "Commercial" | "Industrial";

export type AnomalyCategory =
  | "Floor Expansion"
  | "Commercial Misclassification"
  | "Unregistered Building";

export type PropertyStatus =
  | "Pending Approval"
  | "Notice Approved"
  | "Re-inspection Assigned"
  | "Dismissed";

export interface GeoJsonPolygon {
  type: "Polygon";
  coordinates: number[][][];
}

export interface OcrDetection {
  text: string;
  confidence: number;
  category: string;
  bbox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface PropertyRecord {
  id: string;
  ownerName: string;
  ownerNameTa: string;
  doorNo: string;
  street: string;
  panchayat: string;
  panchayatTa: string;
  block: "Agasteeswaram" | "Suchindram" | "Thovalai" | "Rajakkamangalam";
  ward: string;
  registeredSqft: number;
  actualSqft: number;
  registeredFloors: number;
  actualFloors: number;
  registeredType: PropertyUsage;
  detectedType: PropertyUsage;
  currentTax: number;
  recalculatedTax: number;
  taxDue: number;
  penaltyArrears: number;
  totalDemandAmount: number;
  anomalyCategory: AnomalyCategory;
  anomalyType: string;
  ocrText: string;
  ocrConfidence: number;
  ocrDetections: OcrDetection[];
  lat: number;
  lng: number;
  registeredPolygon: GeoJsonPolygon;
  actualPolygon: GeoJsonPolygon;
  satelliteImg2020: string;
  satelliteImg2026: string;
  streetViewImg: string;
  status: PropertyStatus;
  phone: string;
  detectedAt: string;
  aiConfidence: number;
  notes: string;
}

export interface TaxCalculationResult {
  registeredSqft: number;
  actualSqft: number;
  registeredRate: number;
  detectedRate: number;
  currentTax: number;
  recalculatedBaseTax: number;
  taxDifferential: number;
  penaltyArrears: number;
  totalDemandAmount: number;
}

export interface PanchayatLeakage {
  name: string;
  nameTa: string;
  block: string;
  recoverableLakhs: number;
  flaggedCount: number;
  totalProperties: number;
  status: "Audited" | "In Progress" | "Pending";
  severity: "Critical" | "High" | "Moderate" | "Low";
  lat: number;
  lng: number;
  polygon: number[][];
}

export interface FieldScanItem {
  id: string;
  timestamp: string;
  panchayat: string;
  street: string;
  lat: number;
  lng: number;
  ocrText: string;
  confidence: number;
  detectedUsage: PropertyUsage;
  syncStatus: "Synced" | "Offline Queued" | "Syncing";
  matchedPropertyId?: string;
}
