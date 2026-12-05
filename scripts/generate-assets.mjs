import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assetDir = path.join(rootDir, "public", "assets");
fs.mkdirSync(assetDir, { recursive: true });

const mockProps = JSON.parse(
  fs.readFileSync(path.join(rootDir, "src", "data", "mockProperties.json"), "utf8")
);

const extraProps = [
  {
    id: "KKH-AZH-712",
    ownerName: "T. Balasubramanian",
    panchayat: "Azhagappapuram",
    registeredSqft: 600,
    actualSqft: 1650,
    registeredFloors: 1,
    actualFloors: 3,
    detectedType: "Commercial",
    ocrText: "Azhagappa Hardware & Paints",
    lat: 8.1652,
    lng: 77.5421,
  },
  {
    id: "KKH-SUC-884",
    ownerName: "N. Rajalakshmi",
    panchayat: "Suchindram",
    registeredSqft: 550,
    actualSqft: 920,
    registeredFloors: 1,
    actualFloors: 2,
    detectedType: "Commercial",
    ocrText: "Temple View Silk & Saree Emporium",
    lat: 8.1561,
    lng: 77.4648,
  },
];

function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function makeSatSvg(prop, year) {
  const pid = prop.id;
  const lat = Number(prop.lat);
  const lng = Number(prop.lng);
  const is2026 = year === 2026;
  const regSqft = prop.registeredSqft;
  const actSqft = prop.actualSqft;
  const regFloors = prop.registeredFloors;
  const actFloors = prop.actualFloors;
  const hasReg = regSqft > 0;

  const title = is2026
    ? "TAXSIGHT AI SAT • 2026 CAPTURE"
    : "BHUVAN / OSM SAT • 2020 BASELINE";
  const sqftLabel = is2026
    ? `${actSqft} sq.ft • ${actFloors} Floor(s)`
    : hasReg
    ? `${regSqft} sq.ft • ${regFloors} Floor(s)`
    : "VACANT PARCEL (0 sq.ft)";

  let buildingSvg = "";
  if (!is2026) {
    if (hasReg) {
      buildingSvg = `
      <rect x="208" y="128" width="118" height="86" rx="3" fill="#0f172a" opacity="0.38" />
      <rect x="200" y="120" width="118" height="86" rx="3" fill="#a8553a" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="6 3" />
      <line x1="200" y1="163" x2="318" y2="163" stroke="#7c2d12" stroke-width="2" />
      <rect x="210" y="130" width="98" height="24" fill="#c26d51" opacity="0.65" />
      <text x="259" y="167" text-anchor="middle" fill="#f8fafc" font-size="11" font-family="monospace" font-weight="bold">${regSqft} SQ.FT</text>`;
    } else {
      buildingSvg = `
      <rect x="180" y="105" width="160" height="115" rx="4" fill="#4d6b3c" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6 4" opacity="0.7" />
      <circle cx="220" cy="145" r="14" fill="#2f5226" opacity="0.8" />
      <circle cx="290" cy="175" r="16" fill="#274720" opacity="0.8" />
      <text x="260" y="162" text-anchor="middle" fill="#e2e8f0" font-size="11" font-family="monospace" font-weight="bold">VACANT PLOT</text>`;
    }
  } else {
    const shadowOffset = 10 + actFloors * 5;
    const regOutline = hasReg
      ? '<rect x="200" y="120" width="118" height="86" rx="2" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="6 3" />'
      : "";
    buildingSvg = `
    <rect x="${182 + shadowOffset}" y="${98 + shadowOffset}" width="186" height="128" rx="4" fill="#020617" opacity="0.52" />
    <rect x="182" y="98" width="186" height="128" rx="4" fill="#cbd5e1" stroke="#ef4444" stroke-width="3" />
    <rect x="192" y="108" width="166" height="108" rx="2" fill="#94a3b8" stroke="#64748b" stroke-width="1" />
    <rect x="206" y="118" width="26" height="18" rx="2" fill="#0284c7" />
    <rect x="322" y="182" width="24" height="22" rx="2" fill="#475569" />
    <rect x="248" y="122" width="52" height="28" rx="2" fill="#e2e8f0" opacity="0.75" />
    ${regOutline}
    <circle cx="182" cy="98" r="4" fill="#ef4444" />
    <circle cx="368" cy="98" r="4" fill="#ef4444" />
    <circle cx="368" cy="226" r="4" fill="#ef4444" />
    <circle cx="182" cy="226" r="4" fill="#ef4444" />
    <rect x="204" y="152" width="142" height="24" rx="4" fill="#0f172a" opacity="0.86" />
    <text x="275" y="168" text-anchor="middle" fill="#fca5a5" font-size="11" font-family="monospace" font-weight="bold">AI: ${actSqft} SQ.FT (${actFloors}F)</text>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 340" width="560" height="340">
  <defs><pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M 28 0 L 0 0 0 28" fill="none" stroke="#334155" stroke-width="0.6" opacity="0.35" /></pattern></defs>
  <rect width="560" height="340" fill="#293827" />
  <rect width="560" height="340" fill="url(#grid)" />
  <rect x="18" y="24" width="135" height="210" rx="4" fill="#354b31" stroke="#475569" stroke-width="1" />
  <rect x="405" y="24" width="138" height="210" rx="4" fill="#31442c" stroke="#475569" stroke-width="1" />
  <rect x="165" y="24" width="225" height="215" rx="4" fill="#3e5138" stroke="#64748b" stroke-width="1.2" />
  <rect x="44" y="65" width="76" height="58" rx="2" fill="#8b4d3b" opacity="0.85" />
  <rect x="430" y="92" width="84" height="62" rx="2" fill="#9ca3af" opacity="0.8" />
  <circle cx="88" cy="185" r="20" fill="#1e4620" opacity="0.9" />
  <circle cx="122" cy="198" r="16" fill="#235425" opacity="0.85" />
  <circle cx="472" cy="52" r="19" fill="#1f4921" opacity="0.9" />
  <rect x="0" y="254" width="560" height="54" fill="#1e293b" />
  <line x1="0" y1="281" x2="560" y2="281" stroke="#fbbf24" stroke-width="2" stroke-dasharray="14 10" opacity="0.7" />
  ${buildingSvg}
  <rect x="12" y="12" width="286" height="26" rx="4" fill="#0f172a" opacity="0.88" />
  <circle cx="25" cy="25" r="5" fill="${is2026 ? "#ef4444" : "#38bdf8"}" />
  <text x="36" y="29" fill="#f8fafc" font-size="11" font-family="monospace" font-weight="bold">${title}</text>
  <rect x="346" y="12" width="202" height="26" rx="4" fill="#0f172a" opacity="0.88" />
  <text x="447" y="29" text-anchor="middle" fill="#cbd5e1" font-size="10.5" font-family="monospace">${pid} • ${lat.toFixed(4)}N, ${lng.toFixed(4)}E</text>
  <rect x="12" y="304" width="248" height="24" rx="4" fill="#0f172a" opacity="0.88" />
  <text x="22" y="320" fill="#e2e8f0" font-size="11" font-family="monospace">${esc(sqftLabel)}</text>
</svg>`;
}

function makeStreetSvg(prop) {
  const pid = prop.id;
  const ocr = prop.ocrText;
  const usage = prop.detectedType;
  const floors = prop.actualFloors;
  const panchayat = prop.panchayat;
  const boardBg =
    usage === "Commercial" ? "#1e3a8a" : usage === "Industrial" ? "#7c2d12" : "#334155";
  const boardAccent =
    usage === "Commercial" ? "#fbbf24" : usage === "Industrial" ? "#fdba74" : "#94a3b8";
  const shutterFill =
    usage === "Commercial" ? "#475569" : usage === "Industrial" ? "#334155" : "#64748b";

  let upperFloors = "";
  if (floors >= 2) {
    upperFloors += `
    <rect x="78" y="42" width="404" height="72" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2" />
    <rect x="115" y="56" width="52" height="38" rx="2" fill="#1e293b" stroke="#64748b" stroke-width="2" />
    <rect x="254" y="56" width="52" height="38" rx="2" fill="#1e293b" stroke="#64748b" stroke-width="2" />
    <rect x="393" y="56" width="52" height="38" rx="2" fill="#1e293b" stroke="#64748b" stroke-width="2" />`;
  }
  if (floors >= 3) {
    upperFloors += `
    <rect x="86" y="10" width="388" height="34" fill="#cbd5e1" stroke="#94a3b8" stroke-width="2" />
    <rect x="130" y="18" width="40" height="20" rx="2" fill="#334155" />
    <rect x="390" y="18" width="40" height="20" rx="2" fill="#334155" />`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 340" width="560" height="340">
  <rect width="560" height="260" fill="#bae6fd" />
  <rect x="0" y="260" width="560" height="80" fill="#334155" />
  <rect x="0" y="252" width="560" height="12" fill="#94a3b8" />
  <circle cx="40" cy="180" r="36" fill="#15803d" opacity="0.85" />
  <circle cx="520" cy="175" r="40" fill="#166534" opacity="0.85" />
  ${upperFloors}
  <rect x="78" y="114" width="404" height="140" fill="#f1f5f9" stroke="#64748b" stroke-width="2" />
  <rect x="92" y="122" width="376" height="48" rx="4" fill="${boardBg}" stroke="${boardAccent}" stroke-width="2.5" />
  <text x="280" y="151" text-anchor="middle" fill="#ffffff" font-size="14" font-family="sans-serif" font-weight="bold">${esc(ocr.slice(0, 34))}</text>
  <rect x="108" y="180" width="155" height="74" fill="${shutterFill}" stroke="#1e293b" stroke-width="2" />
  <line x1="108" y1="198" x2="263" y2="198" stroke="#94a3b8" stroke-width="1.5" />
  <line x1="108" y1="216" x2="263" y2="216" stroke="#94a3b8" stroke-width="1.5" />
  <line x1="108" y1="234" x2="263" y2="234" stroke="#94a3b8" stroke-width="1.5" />
  <rect x="296" y="180" width="155" height="74" fill="#0f172a" stroke="#1e293b" stroke-width="2" />
  <rect x="306" y="190" width="135" height="54" fill="#e0f2fe" opacity="0.82" />
  <circle cx="155" cy="252" r="10" fill="#0f172a" />
  <circle cx="195" cy="252" r="10" fill="#0f172a" />
  <path d="M 155 252 L 172 232 L 195 252" stroke="#dc2626" stroke-width="3" fill="none" />
  <rect x="12" y="294" width="320" height="32" rx="4" fill="#0f172a" opacity="0.88" />
  <text x="22" y="314" fill="#f8fafc" font-size="11" font-family="monospace">GPS: ${Number(prop.lat).toFixed(4)}°N, ${Number(prop.lng).toFixed(4)}°E • ${esc(panchayat)}</text>
  <rect x="410" y="294" width="138" height="32" rx="4" fill="#0f172a" opacity="0.88" />
  <text x="479" y="314" text-anchor="middle" fill="#4ade80" font-size="11" font-family="monospace" font-weight="bold">${pid}</text>
</svg>`;
}

const sealSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <circle cx="60" cy="60" r="56" fill="#0f172a" stroke="#d97706" stroke-width="4" />
  <circle cx="60" cy="60" r="47" fill="none" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="3 2" />
  <polygon points="60,22 44,44 76,44" fill="#fbbf24" />
  <rect x="46" y="45" width="28" height="14" fill="#f59e0b" />
  <rect x="40" y="60" width="40" height="18" fill="#fbbf24" />
  <rect x="54" y="64" width="12" height="14" fill="#0f172a" />
  <text x="60" y="94" text-anchor="middle" fill="#f8fafc" font-size="8.5" font-family="sans-serif" font-weight="bold">TN PANCHAYAT</text>
  <text x="60" y="105" text-anchor="middle" fill="#fbbf24" font-size="7.5" font-family="monospace">KKH-17 • DRDA</text>
</svg>`;

fs.writeFileSync(path.join(assetDir, "tn-seal.svg"), sealSvg);
for (const p of [...mockProps, ...extraProps]) {
  fs.writeFileSync(path.join(assetDir, `sat-2020-${p.id}.svg`), makeSatSvg(p, 2020));
  fs.writeFileSync(path.join(assetDir, `sat-2026-${p.id}.svg`), makeSatSvg(p, 2026));
  fs.writeFileSync(path.join(assetDir, `street-${p.id}.svg`), makeStreetSvg(p));
}
console.log(`Generated ${([...mockProps, ...extraProps].length * 3) + 1} SVG assets.`);
