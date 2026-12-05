import { PropertyUsage, TaxCalculationResult } from "@/types";

export const TARIFF_RATES: Record<PropertyUsage, number> = {
  Residential: 4.0,
  Commercial: 12.0,
  Industrial: 18.0,
};

export const UNREPORTED_SURCHARGE_RATE = 0.15;

export function getTariffRate(usage: PropertyUsage): number {
  return TARIFF_RATES[usage] ?? TARIFF_RATES.Residential;
}

export function calculatePropertyTax(params: {
  registeredSqft: number;
  actualSqft: number;
  registeredType: PropertyUsage;
  detectedType: PropertyUsage;
  applyPenalty?: boolean;
}): TaxCalculationResult {
  const {
    registeredSqft,
    actualSqft,
    registeredType,
    detectedType,
    applyPenalty = true,
  } = params;

  const registeredRate = getTariffRate(registeredType);
  const detectedRate = getTariffRate(detectedType);

  const currentTax = Math.round(registeredSqft * registeredRate);
  const recalculatedBaseTax = Math.round(actualSqft * detectedRate);
  const taxDifferential = Math.max(0, recalculatedBaseTax - currentTax);

  const hasUnreportedExpansion =
    actualSqft > registeredSqft || registeredType !== detectedType;

  const penaltyArrears =
    applyPenalty && hasUnreportedExpansion && taxDifferential > 0
      ? Math.round(taxDifferential * UNREPORTED_SURCHARGE_RATE)
      : 0;

  const totalDemandAmount = taxDifferential + penaltyArrears;

  return {
    registeredSqft,
    actualSqft,
    registeredRate,
    detectedRate,
    currentTax,
    recalculatedBaseTax,
    taxDifferential,
    penaltyArrears,
    totalDemandAmount,
  };
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function generateUpiString(params: {
  propertyId: string;
  panchayat: string;
  amount: number;
}): string {
  const pn = encodeURIComponent(`${params.panchayat} Gram Panchayat Tax`);
  const tn = encodeURIComponent(`Property Tax Notice ${params.propertyId}`);
  return `upi://pay?pa=tnpanchayat.kkh@sbi&pn=${pn}&am=${params.amount}&cu=INR&tn=${tn}`;
}
