/**
 * Nexus spatial repository — the single source of truth for every page.
 * Sample parcels mirror docs/sample-data.sql; everything else is derived
 * deterministically from the parcel id so all pages agree.
 */

export const DATA_AS_OF = "2024-12-31";

export type County = "Dallas" | "Harris" | "Travis";
export type FloodRisk = "Minimal" | "Moderate" | "High";

export const COUNTIES: { name: County; fips: string; center: [number, number] }[] = [
  { name: "Dallas", fips: "48113", center: [-96.797, 32.7767] },
  { name: "Harris", fips: "48201", center: [-95.3698, 29.7604] },
  { name: "Travis", fips: "48453", center: [-97.7431, 30.2672] },
];

export interface ZoningRule {
  code: string;
  name: string;
  far: number;
  maxHeightFt: number;
  lotCoverage: number;
  setbackFront: number;
  setbackSide: number;
  setbackRear: number;
  unitsPerAcre: number | null;
  uses: string[];
}

export const ZONING_RULES: Record<string, ZoningRule> = {
  "R-1": { code: "R-1", name: "Single-Family Residential", far: 0.4, maxHeightFt: 35, lotCoverage: 0.4, setbackFront: 25, setbackSide: 7, setbackRear: 20, unitsPerAcre: 4, uses: ["Detached homes", "Accessory dwellings"] },
  "R-3": { code: "R-3", name: "Multi-Family Residential", far: 2.0, maxHeightFt: 75, lotCoverage: 0.6, setbackFront: 15, setbackSide: 10, setbackRear: 15, unitsPerAcre: 40, uses: ["Apartments", "Townhomes", "Senior housing"] },
  "C-1": { code: "C-1", name: "Neighborhood Commercial", far: 1.5, maxHeightFt: 60, lotCoverage: 0.6, setbackFront: 10, setbackSide: 5, setbackRear: 10, unitsPerAcre: null, uses: ["Retail", "Restaurants", "Small office"] },
  "C-2": { code: "C-2", name: "General Commercial", far: 2.5, maxHeightFt: 90, lotCoverage: 0.7, setbackFront: 10, setbackSide: 5, setbackRear: 10, unitsPerAcre: null, uses: ["Retail centers", "Hotels", "Office", "Auto services"] },
  "O-1": { code: "O-1", name: "Office", far: 3.0, maxHeightFt: 120, lotCoverage: 0.6, setbackFront: 15, setbackSide: 10, setbackRear: 15, unitsPerAcre: null, uses: ["Office towers", "Corporate campus", "Ground-floor retail"] },
  "I-1": { code: "I-1", name: "Light Industrial", far: 1.0, maxHeightFt: 50, lotCoverage: 0.6, setbackFront: 25, setbackSide: 15, setbackRear: 20, unitsPerAcre: null, uses: ["Warehousing", "Distribution", "Light manufacturing"] },
  "I-2": { code: "I-2", name: "Heavy Industrial", far: 1.2, maxHeightFt: 60, lotCoverage: 0.65, setbackFront: 30, setbackSide: 20, setbackRear: 25, unitsPerAcre: null, uses: ["Manufacturing", "Processing", "Outdoor storage"] },
  MU: { code: "MU", name: "Mixed Use", far: 4.0, maxHeightFt: 120, lotCoverage: 0.8, setbackFront: 0, setbackSide: 0, setbackRear: 5, unitsPerAcre: 60, uses: ["Residential over retail", "Office", "Hotels"] },
  "E-1": { code: "E-1", name: "Entertainment District", far: 2.0, maxHeightFt: 60, lotCoverage: 0.8, setbackFront: 0, setbackSide: 0, setbackRear: 5, unitsPerAcre: null, uses: ["Venues", "Bars and restaurants", "Boutique hotels"] },
  "M-1": { code: "M-1", name: "Medical", far: 3.5, maxHeightFt: 150, lotCoverage: 0.65, setbackFront: 15, setbackSide: 10, setbackRear: 15, unitsPerAcre: null, uses: ["Hospitals", "Clinics", "Medical office", "Research"] },
  CBD: { code: "CBD", name: "Central Business District", far: 8.0, maxHeightFt: 400, lotCoverage: 0.95, setbackFront: 0, setbackSide: 0, setbackRear: 0, unitsPerAcre: 150, uses: ["High-rise office", "Residential towers", "Hotels", "Retail"] },
};

/** Map and badge colour for each land use (brand palette first). */
export const LAND_USE_COLORS: Record<string, string> = {
  Commercial: "#FFB703",
  "Multi-Family": "#D4AF37",
  Industrial: "#3A86FF",
  "Mixed-Use": "#00F5D4",
  Office: "#F8FAFC",
  "Single-Family": "#7DD3A8",
  Medical: "#F472B6",
  Entertainment: "#C084FC",
};

export const FLOOD_COLORS: Record<FloodRisk, string> = {
  Minimal: "#00F5D4",
  Moderate: "#FFB703",
  High: "#EF4444",
};

export interface Envelope {
  lotSqft: number;
  lotSideFt: number;
  footprintSqft: number;
  floors: number;
  maxFloorAreaSqft: number;
  limitedBy: "FAR" | "height and setbacks";
  maxUnits: number | null;
}

/** Maximum buildable envelope for a square lot of the given acreage. */
export function buildableEnvelope(acres: number, rule: ZoningRule): Envelope {
  const lotSqft = acres * 43560;
  const side = Math.sqrt(lotSqft);
  const width = Math.max(0, side - 2 * rule.setbackSide);
  const depth = Math.max(0, side - rule.setbackFront - rule.setbackRear);
  const footprintSqft = Math.min(width * depth, lotSqft * rule.lotCoverage);
  const floors = Math.max(1, Math.floor(rule.maxHeightFt / 12));
  const byFar = lotSqft * rule.far;
  const byMass = footprintSqft * floors;
  return {
    lotSqft,
    lotSideFt: side,
    footprintSqft,
    floors,
    maxFloorAreaSqft: Math.min(byFar, byMass),
    limitedBy: byFar <= byMass ? "FAR" : "height and setbacks",
    maxUnits: rule.unitsPerAcre ? Math.floor(rule.unitsPerAcre * acres) : null,
  };
}

/** Permit velocity factor: 1.0 with no nearby permits, up to 1.5 at ten or more. */
export function permitVelocityFactor(nearbyPermits: number): number {
  return 1 + Math.min(Math.max(nearbyPermits, 0), 10) / 20;
}

/** Underutilization = (land value / total value) x permit velocity factor. */
export function underutilization(landValue: number, totalValue: number, nearbyPermits: number): number {
  if (totalValue <= 0) return 0;
  return (landValue / totalValue) * permitVelocityFactor(nearbyPermits);
}

/** 0-100 score shown in the UI; an index of 1.0 or more is a full score. */
export function opportunityScore(index: number): number {
  return Math.round(Math.min(1, Math.max(0, index)) * 100);
}

export interface Owner {
  name: string;
  entityType: string;
  parent: string;
}

export interface Permit {
  id: string;
  parcelId: string;
  county: County;
  address: string;
  type: string;
  value: number;
  status: "Approved" | "Under Review" | "Pending" | "Final";
  date: string;
  lng: number;
  lat: number;
}

export interface Parcel {
  id: string;
  county: County;
  countyFips: string;
  address: string;
  city: string;
  zip: string;
  landUse: string;
  zoning: string;
  acres: number;
  totalValue: number;
  landValue: number;
  improvementValue: number;
  landShare: number;
  valuePerAcre: number;
  lng: number;
  lat: number;
  opportunityZone: boolean;
  floodRisk: FloodRisk;
  owner: Owner;
  acquiredOn: string;
  salePrice: number;
  history: { year: number; totalValue: number }[];
  appreciation1yr: number;
  appreciation4yr: number;
  permits: Permit[];
  nearbyPermits: number;
  velocityFactor: number;
  underutilization: number;
  score: number;
  polygon: [number, number][];
}

type Raw = [string, County, string, string, string, string, string, number, number, number, number];

const RAW: Raw[] = [
  ["DAL-001", "Dallas", "1234 Commerce St", "Dallas", "75201", "Commercial", "C-1", 2.45, 4250000, -96.797, 32.7767],
  ["DAL-002", "Dallas", "5678 Main St", "Dallas", "75202", "Commercial", "C-2", 1.8, 2890000, -96.7998, 32.781],
  ["DAL-003", "Dallas", "910 Oak Lawn Ave", "Dallas", "75219", "Multi-Family", "R-3", 3.2, 5600000, -96.8102, 32.8121],
  ["DAL-004", "Dallas", "2345 Industrial Blvd", "Dallas", "75207", "Industrial", "I-1", 8.5, 3200000, -96.8234, 32.7654],
  ["DAL-005", "Dallas", "6789 Preston Rd", "Dallas", "75230", "Commercial", "C-1", 1.2, 1850000, -96.8012, 32.889],
  ["DAL-006", "Dallas", "1111 Mockingbird Ln", "Dallas", "75206", "Single-Family", "R-1", 0.45, 890000, -96.7856, 32.8345],
  ["DAL-007", "Dallas", "2222 Greenville Ave", "Dallas", "75206", "Mixed-Use", "MU", 1.8, 3400000, -96.7701, 32.8401],
  ["DAL-008", "Dallas", "3333 Harry Hines Blvd", "Dallas", "75235", "Industrial", "I-2", 12.0, 4500000, -96.8456, 32.8123],
  ["DAL-009", "Dallas", "4444 Ross Ave", "Dallas", "75204", "Commercial", "C-1", 0.95, 2100000, -96.7823, 32.7912],
  ["DAL-010", "Dallas", "5555 Belt Line Rd", "Dallas", "75254", "Commercial", "C-2", 4.2, 6700000, -96.8234, 32.9456],
  ["DAL-011", "Dallas", "6666 LBJ Fwy", "Dallas", "75240", "Office", "O-1", 3.8, 8900000, -96.789, 32.9234],
  ["DAL-012", "Dallas", "7777 Stemmons Fwy", "Dallas", "75247", "Industrial", "I-1", 15.0, 5200000, -96.8567, 32.8234],
  ["DAL-013", "Dallas", "8888 Northwest Hwy", "Dallas", "75225", "Commercial", "C-1", 2.1, 4100000, -96.7945, 32.8678],
  ["DAL-014", "Dallas", "9999 Inwood Rd", "Dallas", "75209", "Multi-Family", "R-3", 2.8, 4800000, -96.8234, 32.8345],
  ["DAL-015", "Dallas", "1010 Cedar Springs Rd", "Dallas", "75201", "Mixed-Use", "MU", 1.5, 5500000, -96.8045, 32.7989],
  ["DAL-016", "Dallas", "1212 Maple Ave", "Dallas", "75201", "Commercial", "C-1", 0.8, 1600000, -96.8078, 32.7934],
  ["DAL-017", "Dallas", "1313 McKinney Ave", "Dallas", "75204", "Mixed-Use", "MU", 2.2, 6200000, -96.7912, 32.7978],
  ["DAL-018", "Dallas", "1414 Deep Ellum", "Dallas", "75226", "Entertainment", "E-1", 1.1, 2800000, -96.7734, 32.7845],
  ["DAL-019", "Dallas", "1515 Design District", "Dallas", "75207", "Commercial", "C-2", 3.5, 4900000, -96.8189, 32.7878],
  ["DAL-020", "Dallas", "1616 Victory Park", "Dallas", "75219", "Mixed-Use", "MU", 5.0, 12000000, -96.8112, 32.7901],
  ["HAR-001", "Harris", "1000 Main St", "Houston", "77002", "Commercial", "C-1", 1.5, 8500000, -95.3698, 29.7604],
  ["HAR-002", "Harris", "2000 Post Oak Blvd", "Houston", "77056", "Office", "O-1", 2.8, 15000000, -95.4612, 29.7512],
  ["HAR-003", "Harris", "3000 Westheimer Rd", "Houston", "77027", "Commercial", "C-2", 3.2, 6700000, -95.4234, 29.7401],
  ["HAR-004", "Harris", "4000 Washington Ave", "Houston", "77007", "Mixed-Use", "MU", 2.1, 4200000, -95.3945, 29.7689],
  ["HAR-005", "Harris", "5000 Heights Blvd", "Houston", "77008", "Multi-Family", "R-3", 1.8, 3100000, -95.3978, 29.7934],
  ["HAR-006", "Harris", "6000 Kirby Dr", "Houston", "77030", "Commercial", "C-1", 1.2, 4800000, -95.4145, 29.7234],
  ["HAR-007", "Harris", "7000 Memorial Dr", "Houston", "77024", "Single-Family", "R-1", 2.5, 2900000, -95.4567, 29.7656],
  ["HAR-008", "Harris", "8000 Gulf Fwy", "Houston", "77017", "Industrial", "I-1", 18.0, 4100000, -95.3123, 29.6789],
  ["HAR-009", "Harris", "9000 I-10 East", "Houston", "77029", "Industrial", "I-2", 25.0, 5500000, -95.2789, 29.7456],
  ["HAR-010", "Harris", "1001 Energy Corridor", "Houston", "77079", "Office", "O-1", 8.5, 22000000, -95.5623, 29.7678],
  ["HAR-011", "Harris", "1102 Galleria Area", "Houston", "77057", "Commercial", "C-1", 2.0, 9800000, -95.4589, 29.7389],
  ["HAR-012", "Harris", "1203 Medical Center", "Houston", "77030", "Medical", "M-1", 4.5, 18000000, -95.3978, 29.7089],
  ["HAR-013", "Harris", "1304 Midtown", "Houston", "77004", "Mixed-Use", "MU", 1.6, 5200000, -95.3789, 29.7456],
  ["HAR-014", "Harris", "1405 Montrose", "Houston", "77006", "Multi-Family", "R-3", 1.4, 2800000, -95.3912, 29.7512],
  ["HAR-015", "Harris", "1506 River Oaks", "Houston", "77019", "Single-Family", "R-1", 1.8, 4500000, -95.4234, 29.7534],
  ["HAR-016", "Harris", "1607 Ship Channel", "Houston", "77015", "Industrial", "I-1", 45.0, 8900000, -95.2345, 29.7234],
  ["HAR-017", "Harris", "1708 Spring Branch", "Houston", "77055", "Commercial", "C-2", 3.8, 4100000, -95.4789, 29.7889],
  ["HAR-018", "Harris", "1809 Sugar Land", "Sugar Land", "77478", "Commercial", "C-1", 5.2, 6700000, -95.6234, 29.6189],
  ["HAR-019", "Harris", "1910 The Woodlands", "The Woodlands", "77380", "Mixed-Use", "MU", 8.0, 12500000, -95.4912, 30.1578],
  ["HAR-020", "Harris", "2011 Katy Fwy", "Katy", "77494", "Commercial", "C-2", 12.0, 8200000, -95.7567, 29.7856],
  ["TRA-001", "Travis", "100 Congress Ave", "Austin", "78701", "Commercial", "CBD", 0.8, 12000000, -97.7431, 30.2672],
  ["TRA-002", "Travis", "200 6th St", "Austin", "78701", "Entertainment", "E-1", 0.45, 5800000, -97.7412, 30.2678],
  ["TRA-003", "Travis", "300 S Lamar Blvd", "Austin", "78704", "Mixed-Use", "MU", 2.2, 7500000, -97.7656, 30.2534],
  ["TRA-004", "Travis", "400 Domain Dr", "Austin", "78758", "Commercial", "C-1", 5.5, 18000000, -97.7234, 30.4012],
  ["TRA-005", "Travis", "500 E Riverside Dr", "Austin", "78741", "Multi-Family", "R-3", 8.0, 22000000, -97.7234, 30.2389],
  ["TRA-006", "Travis", "600 Research Blvd", "Austin", "78759", "Office", "O-1", 12.0, 28000000, -97.7456, 30.3856],
  ["TRA-007", "Travis", "700 S Congress Ave", "Austin", "78704", "Commercial", "C-2", 1.8, 4200000, -97.7489, 30.2478],
  ["TRA-008", "Travis", "800 E 7th St", "Austin", "78702", "Mixed-Use", "MU", 1.2, 3800000, -97.7289, 30.2645],
  ["TRA-009", "Travis", "900 Mueller Blvd", "Austin", "78723", "Mixed-Use", "MU", 15.0, 35000000, -97.7012, 30.2989],
  ["TRA-010", "Travis", "1000 Tesla Way", "Austin", "78725", "Industrial", "I-1", 50.0, 45000000, -97.6123, 30.2234],
];

const OWNERS: Owner[] = [
  { name: "Lone Star Land Partners LLC", entityType: "Limited Liability Company", parent: "Lone Star Capital Group" },
  { name: "LSC Industrial Holdings LP", entityType: "Limited Partnership", parent: "Lone Star Capital Group" },
  { name: "LSC Urban Fund II LLC", entityType: "Limited Liability Company", parent: "Lone Star Capital Group" },
  { name: "Trinity River Holdings LLC", entityType: "Limited Liability Company", parent: "Trinity Meridian Partners" },
  { name: "Meridian Commerce Trust", entityType: "Trust", parent: "Trinity Meridian Partners" },
  { name: "Bayou City Development Co", entityType: "Corporation", parent: "Bayou City Group" },
  { name: "BCG Logistics Realty LP", entityType: "Limited Partnership", parent: "Bayou City Group" },
  { name: "Hill Country Assets LLC", entityType: "Limited Liability Company", parent: "Hill Country Ventures" },
  { name: "HCV Riverside Holdings LLC", entityType: "Limited Liability Company", parent: "Hill Country Ventures" },
  { name: "Pecan Street Family Trust", entityType: "Trust", parent: "Pecan Street Family Trust" },
  { name: "Caprock Realty Inc", entityType: "Corporation", parent: "Caprock Realty Inc" },
  { name: "Brazos Valley Investments LLC", entityType: "Limited Liability Company", parent: "Brazos Valley Investments LLC" },
];

const PERMIT_TYPES: Record<string, string[]> = {
  Commercial: ["Commercial Renovation", "New Construction", "Tenant Improvement"],
  Industrial: ["Industrial Expansion", "New Construction", "Site Work"],
  "Multi-Family": ["Multi-Family", "New Construction", "Renovation"],
  "Mixed-Use": ["Mixed Use", "New Construction", "Tenant Improvement"],
  Office: ["Tenant Improvement", "Commercial Renovation", "New Construction"],
  "Single-Family": ["Residential Addition", "Renovation", "New Construction"],
  Medical: ["Medical Fit-Out", "New Construction", "Commercial Renovation"],
  Entertainment: ["Tenant Improvement", "Commercial Renovation", "Change of Use"],
};
const PERMIT_STATUSES: Permit["status"][] = ["Approved", "Under Review", "Pending", "Final"];

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
const rand = (id: string, salt: string) => hash(`${id}:${salt}`) / 4294967296;

export function distanceKm(a: { lng: number; lat: number }, b: { lng: number; lat: number }): number {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(s));
}

function polygonFor(id: string, acres: number, lng: number, lat: number): [number, number][] {
  const side = Math.sqrt(acres * 4046.86);
  const aspect = 0.75 + rand(id, "aspect") * 0.5;
  const halfW = (side * Math.sqrt(aspect)) / 2;
  const halfH = side / Math.sqrt(aspect) / 2;
  const dLat = halfH / 111320;
  const dLng = halfW / (111320 * Math.cos((lat * Math.PI) / 180));
  return [
    [lng - dLng, lat - dLat],
    [lng + dLng, lat - dLat],
    [lng + dLng, lat + dLat],
    [lng - dLng, lat + dLat],
    [lng - dLng, lat - dLat],
  ];
}

function dayOf2024(n: number): string {
  const d = new Date(Date.UTC(2024, 0, 1 + n));
  return d.toISOString().slice(0, 10);
}

function build(): Parcel[] {
  const base = RAW.map(([id, county, address, city, zip, landUse, zoning, acres, totalValue, lng, lat]) => {
    const landShare = Math.round((0.25 + rand(id, "land") * 0.55) * 100) / 100;
    const landValue = Math.round(totalValue * landShare);
    const growth = 0.05 + rand(id, "growth") * 0.09;
    const history = [0, 1, 2, 3, 4].map((back) => ({
      year: 2024 - back,
      totalValue: Math.round(totalValue / (1 + growth) ** back / 1000) * 1000,
    }));
    const floodRoll = rand(id, "flood") + (county === "Harris" ? 0.2 : 0);
    const floodRisk: FloodRisk = floodRoll > 0.95 ? "High" : floodRoll > 0.65 ? "Moderate" : "Minimal";
    const permitCount = Math.floor(rand(id, "pn") * 4);
    const types = PERMIT_TYPES[landUse] ?? PERMIT_TYPES.Commercial;
    const permits: Permit[] = Array.from({ length: permitCount }, (_, i) => ({
      id: `P-24-${id.replace("-", "")}-${i + 1}`,
      parcelId: id,
      county,
      address: `${address}, ${city}`,
      type: types[Math.floor(rand(id, `pt${i}`) * types.length)],
      value: Math.round((totalValue * (0.02 + rand(id, `pv${i}`) * 0.25)) / 1000) * 1000,
      status: PERMIT_STATUSES[Math.floor(rand(id, `ps${i}`) * PERMIT_STATUSES.length)],
      date: dayOf2024(Math.floor(rand(id, `pd${i}`) * 366)),
      lng,
      lat,
    })).sort((a, b) => b.date.localeCompare(a.date));
    const acquiredYear = 2013 + Math.floor(rand(id, "acq") * 9);
    return {
      id,
      county,
      countyFips: COUNTIES.find((c) => c.name === county)!.fips,
      address,
      city,
      zip,
      landUse,
      zoning,
      acres,
      totalValue,
      landValue,
      improvementValue: totalValue - landValue,
      landShare,
      valuePerAcre: Math.round(totalValue / acres),
      lng,
      lat,
      opportunityZone: rand(id, "oz") < 0.22,
      floodRisk,
      owner: OWNERS[Math.floor(rand(id, "owner") * OWNERS.length)],
      acquiredOn: `${acquiredYear}-${String(1 + Math.floor(rand(id, "acqm") * 12)).padStart(2, "0")}-15`,
      salePrice: Math.round((totalValue * (0.45 + rand(id, "sale") * 0.3)) / 1000) * 1000,
      history,
      appreciation1yr: Math.round(growth * 1000) / 10,
      appreciation4yr: Math.round((totalValue / history[4].totalValue - 1) * 1000) / 10,
      permits,
      polygon: polygonFor(id, acres, lng, lat),
    };
  });

  return base.map((p) => {
    const nearbyPermits = base
      .filter((o) => distanceKm(p, o) <= 3)
      .reduce((sum, o) => sum + o.permits.length, 0);
    const index = underutilization(p.landValue, p.totalValue, nearbyPermits);
    return {
      ...p,
      nearbyPermits,
      velocityFactor: permitVelocityFactor(nearbyPermits),
      underutilization: Math.round(index * 1000) / 1000,
      score: opportunityScore(index),
    };
  });
}

export const PARCELS: Parcel[] = build();
export const PERMITS: Permit[] = PARCELS.flatMap((p) => p.permits).sort((a, b) => b.date.localeCompare(a.date));

export const getParcel = (id: string | undefined): Parcel | undefined =>
  id ? PARCELS.find((p) => p.id.toLowerCase() === id.toLowerCase()) : undefined;

export const rankedOpportunities = (): Parcel[] =>
  [...PARCELS].sort((a, b) => b.underutilization - a.underutilization || b.totalValue - a.totalValue);

export function daysBeforeAsOf(date: string): number {
  return Math.round((Date.parse(DATA_AS_OF) - Date.parse(date)) / 86400000);
}

export function median(values: number[]): number {
  if (!values.length) return 0;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

export interface CountySummary {
  county: County;
  parcels: number;
  totalValue: number;
  acres: number;
  medianValuePerAcre: number;
  avgAppreciation: number;
  permits: number;
  permitValue: number;
}

export function countySummaries(): CountySummary[] {
  return COUNTIES.map(({ name }) => {
    const list = PARCELS.filter((p) => p.county === name);
    const permits = list.flatMap((p) => p.permits);
    return {
      county: name,
      parcels: list.length,
      totalValue: list.reduce((s, p) => s + p.totalValue, 0),
      acres: Math.round(list.reduce((s, p) => s + p.acres, 0) * 10) / 10,
      medianValuePerAcre: Math.round(median(list.map((p) => p.valuePerAcre))),
      avgAppreciation: Math.round((list.reduce((s, p) => s + p.appreciation1yr, 0) / list.length) * 10) / 10,
      permits: permits.length,
      permitValue: permits.reduce((s, p) => s + p.value, 0),
    };
  });
}

export interface Portfolio {
  parent: string;
  entities: string[];
  parcels: Parcel[];
  totalValue: number;
  acres: number;
  counties: County[];
  avgLandShare: number;
}

/** Holdings rolled up by parent organisation, largest first. */
export function ownerPortfolios(): Portfolio[] {
  const groups = new Map<string, Parcel[]>();
  PARCELS.forEach((p) => groups.set(p.owner.parent, [...(groups.get(p.owner.parent) ?? []), p]));
  return [...groups.entries()]
    .map(([parent, parcels]) => ({
      parent,
      entities: [...new Set(parcels.map((p) => p.owner.name))],
      parcels,
      totalValue: parcels.reduce((s, p) => s + p.totalValue, 0),
      acres: Math.round(parcels.reduce((s, p) => s + p.acres, 0) * 10) / 10,
      counties: [...new Set(parcels.map((p) => p.county))],
      avgLandShare: Math.round((parcels.reduce((s, p) => s + p.landShare, 0) / parcels.length) * 100) / 100,
    }))
    .sort((a, b) => b.totalValue - a.totalValue);
}

export const formatMoney = (value: number): string =>
  value >= 1e9 ? `$${(value / 1e9).toFixed(2)}B` : value >= 1e6 ? `$${(value / 1e6).toFixed(2)}M` : value >= 1e3 ? `$${Math.round(value / 1e3)}K` : `$${Math.round(value)}`;

export function parcelsGeoJSON(kind: "polygon" | "point") {
  return {
    type: "FeatureCollection" as const,
    features: PARCELS.map((p) => ({
      type: "Feature" as const,
      id: p.id,
      properties: {
        id: p.id,
        address: p.address,
        county: p.county,
        landUse: p.landUse,
        zoning: p.zoning,
        valuePerAcre: p.valuePerAcre,
        floodRisk: p.floodRisk,
        score: p.score,
      },
      geometry:
        kind === "polygon"
          ? { type: "Polygon" as const, coordinates: [p.polygon] }
          : { type: "Point" as const, coordinates: [p.lng, p.lat] },
    })),
  };
}

export function permitsGeoJSON() {
  return {
    type: "FeatureCollection" as const,
    features: PERMITS.map((p) => ({
      type: "Feature" as const,
      properties: { id: p.id, value: p.value },
      geometry: { type: "Point" as const, coordinates: [p.lng, p.lat] },
    })),
  };
}

export function boundsOf(parcels: Parcel[]): [[number, number], [number, number]] | null {
  if (!parcels.length) return null;
  const pts = parcels.flatMap((p) => p.polygon);
  return [
    [Math.min(...pts.map((c) => c[0])), Math.min(...pts.map((c) => c[1]))],
    [Math.max(...pts.map((c) => c[0])), Math.max(...pts.map((c) => c[1]))],
  ];
}
