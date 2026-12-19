/**
 * Official county parcel records, read live from each appraisal district's
 * public GIS service for the area in view. Nothing is copied or bulk-loaded.
 */

import { opportunityScore, underutilization, type County } from "./nexus";

/** West, south, east, north in degrees. */
export type Bbox = [number, number, number, number];

export interface RawRecord {
  account: string;
  address: string;
  city: string;
  zip: string;
  owner: string;
  landUse: string;
  classLabel: string;
  statedAcres: number | null;
  landValue: number | null;
  improvementValue: number | null;
  priorValue: number | null;
  taxYear: number | null;
  recordUrl: string | null;
}

export interface LiveParcel extends RawRecord {
  id: string;
  county: County;
  agency: string;
  acres: number;
  totalValue: number | null;
  valuePerAcre: number | null;
  /** Share of appraised value held in the land, 0 to 1. */
  landShare: number | null;
  /** 0-100 underutilization score; null when the county publishes no values. */
  score: number | null;
  /** Number of accounts sharing this boundary (condo units, for example). */
  accounts: number;
  lng: number;
  lat: number;
  geometry: { type: "Polygon" | "MultiPolygon"; coordinates: any };
}

export interface CountySource {
  county: County;
  agency: string;
  url: string;
  extent: Bbox;
  focus: [number, number];
  hasValues: boolean;
  where: string;
  fields: string[];
  /** Most records the county returns for one request. */
  pageSize: number;
  normalize: (p: Record<string, any>) => RawRecord;
}

export const OFFICIAL_LAND_USE_COLORS: Record<string, string> = {
  Commercial: "#FFB703",
  "Multi-Family": "#D4AF37",
  Industrial: "#3A86FF",
  "Single-Family": "#7DD3A8",
  "Vacant Land": "#00F5D4",
  Exempt: "#C084FC",
  Other: "#94A3B8",
};

const clean = (v: unknown): string => String(v ?? "").replace(/\s+/g, " ").trim();
const num = (v: unknown): number | null => {
  const n = typeof v === "number" ? v : parseFloat(String(v ?? ""));
  return Number.isFinite(n) ? n : null;
};

/** Texas Comptroller property classification codes, as used by Harris CAD. */
export function landUseFromStateClass(code: string): string {
  const c = clean(code).toUpperCase();
  if (c.startsWith("A")) return "Single-Family";
  if (c.startsWith("B")) return "Multi-Family";
  if (c.startsWith("C") || c.startsWith("D")) return "Vacant Land";
  if (c === "F2") return "Industrial";
  if (c.startsWith("F")) return "Commercial";
  if (c.startsWith("X")) return "Exempt";
  return "Other";
}

/** Dallas CAD publishes a text class such as "MFR - APARTMENTS". */
export function landUseFromDallasClass(label: string): string {
  const c = clean(label).toUpperCase();
  if (c.includes("VACANT")) return "Vacant Land";
  if (c.startsWith("MFR")) return "Multi-Family";
  if (c.startsWith("SFR") || c.includes("SINGLE FAMILY") || c.includes("MOBILE HOME")) return "Single-Family";
  if (c.startsWith("INDUSTRIAL")) return "Industrial";
  if (c.startsWith("COMMERCIAL")) return "Commercial";
  return "Other";
}

export function normalizeDallas(p: Record<string, any>): RawRecord {
  const account = clean(p.PARCELID);
  const classLabel = clean(p.CLASSDSCRP);
  return {
    account,
    address: clean(p.SITEADDRESS) || "No site address",
    city: "",
    zip: "",
    owner: clean(p.OWNERNME1) || "Not published",
    landUse: landUseFromDallasClass(classLabel),
    classLabel: classLabel || "Unclassified",
    statedAcres: null,
    landValue: num(p.LNDVALUE),
    improvementValue: num(p.IMPVALUE),
    priorValue: num(p.PRVASSDVAL),
    taxYear: num(p.REVALYR),
    recordUrl: account ? `https://www.dallascad.org/AcctDetail.aspx?ID=${account}` : null,
  };
}

export function normalizeHarris(p: Record<string, any>): RawRecord {
  const code = clean(p.state_class);
  return {
    account: clean(p.HCAD_NUM),
    address: clean(String(p.Situs_Address ?? "").split(",")[0]) || "No site address",
    city: clean(p.site_city),
    zip: clean(p.site_zip),
    owner: clean(p.owner_name_1) || "Not published",
    landUse: landUseFromStateClass(code),
    classLabel: code ? `State class ${code}` : "Unclassified",
    statedAcres: num(p.acreage_1),
    landValue: num(p.land_value),
    improvementValue: num(p.impr_value),
    priorValue: null,
    taxYear: num(p.tax_year),
    recordUrl: null,
  };
}

export function normalizeTravis(p: Record<string, any>): RawRecord {
  const zip = clean(p.situs_zip);
  let address = clean(p.situs_address);
  if (zip && address.endsWith(zip)) address = clean(address.slice(0, -zip.length));
  const url = clean(p.hyperlink);
  return {
    account: clean(p.PROP_ID),
    address: address || "No site address",
    city: clean(p.situs_city),
    zip,
    owner: "Not published",
    landUse: "Other",
    classLabel: "Not published",
    statedAcres: num(p.tcad_acres),
    landValue: null,
    improvementValue: null,
    priorValue: null,
    taxYear: null,
    recordUrl: url.startsWith("https://") ? url : null,
  };
}

export const COUNTY_SOURCES: CountySource[] = [
  {
    county: "Dallas",
    agency: "Dallas Central Appraisal District",
    url: "https://maps.dcad.org/prdwa/rest/services/Property/ParcelQuery/MapServer/4",
    extent: [-97.04, 32.54, -96.51, 33.0],
    focus: [-96.7985, 32.7795],
    hasValues: true,
    // Use code 3 is business personal property (equipment), not land.
    where: "USECD <> '3'",
    fields: ["PARCELID", "SITEADDRESS", "CLASSDSCRP", "OWNERNME1", "LNDVALUE", "IMPVALUE", "PRVASSDVAL", "REVALYR"],
    pageSize: 4000,
    normalize: normalizeDallas,
  },
  {
    county: "Harris",
    agency: "Harris County Appraisal District",
    url: "https://www.gis.hctx.net/arcgishcpid/rest/services/HCAD/Parcels/FeatureServer/0",
    extent: [-95.97, 29.49, -94.9, 30.18],
    focus: [-95.3655, 29.7575],
    hasValues: true,
    where: "1=1",
    fields: ["HCAD_NUM", "Situs_Address", "site_city", "site_zip", "acreage_1", "land_value", "impr_value", "state_class", "owner_name_1", "tax_year"],
    pageSize: 2000,
    normalize: normalizeHarris,
  },
  {
    county: "Travis",
    agency: "Travis Central Appraisal District",
    url: "https://services1.arcgis.com/HGcSYZ5bvjRswoCb/ArcGIS/rest/services/TCAD_Parcels_Dec_2025/FeatureServer/0",
    extent: [-98.18, 30.02, -97.36, 30.63],
    focus: [-97.7431, 30.2672],
    hasValues: false,
    where: "1=1",
    fields: ["PROP_ID", "situs_address", "situs_zip", "situs_city", "tcad_acres", "hyperlink"],
    pageSize: 2000,
    normalize: normalizeTravis,
  },
];

export const sourceFor = (county: County): CountySource => COUNTY_SOURCES.find((s) => s.county === county)!;

/** Counties whose territory overlaps the box. */
export function countiesInView(bbox: Bbox): County[] {
  return COUNTY_SOURCES.filter(
    ({ extent }) => bbox[0] < extent[2] && bbox[2] > extent[0] && bbox[1] < extent[3] && bbox[3] > extent[1],
  ).map((s) => s.county);
}

/** Grow a box outward to a coarse grid so nearby views share one request. */
export function snapBbox(bbox: Bbox, step = 0.005): Bbox {
  const r = (v: number) => Math.round(v * 1e6) / 1e6;
  return [
    r(Math.floor(bbox[0] / step) * step),
    r(Math.floor(bbox[1] / step) * step),
    r(Math.ceil(bbox[2] / step) * step),
    r(Math.ceil(bbox[3] / step) * step),
  ];
}

const outerRings = (g: LiveParcel["geometry"]): number[][][] =>
  g.type === "Polygon" ? [g.coordinates[0]] : g.coordinates.map((poly: number[][][]) => poly[0]);

function ringSqMeters(ring: number[][]): number {
  if (!ring || ring.length < 4) return 0;
  const lat0 = (ring[0][1] * Math.PI) / 180;
  const kx = 111320 * Math.cos(lat0);
  const ky = 110540;
  let sum = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    sum += ring[i][0] * kx * (ring[i + 1][1] * ky) - ring[i + 1][0] * kx * (ring[i][1] * ky);
  }
  return Math.abs(sum) / 2;
}

/** Area of the boundary in acres, less any holes. */
export function geometryAcres(g: LiveParcel["geometry"]): number {
  const polys: number[][][][] = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  const sqm = polys.reduce(
    (total, rings) => total + ringSqMeters(rings[0]) - rings.slice(1).reduce((s, hole) => s + ringSqMeters(hole), 0),
    0,
  );
  return sqm / 4046.8564224;
}

/** Fill in the figures that follow from the county's own numbers. */
export function withDerived<T extends { acres: number; landValue: number | null; improvementValue: number | null }>(p: T) {
  const hasValues = p.landValue !== null || p.improvementValue !== null;
  const totalValue = hasValues ? (p.landValue ?? 0) + (p.improvementValue ?? 0) : null;
  const scored = totalValue !== null && totalValue > 0 && p.landValue !== null;
  // No permit feed is connected for official records yet, so the velocity factor stays at 1.0.
  const index = scored ? underutilization(p.landValue!, totalValue!, 0) : null;
  return {
    ...p,
    totalValue,
    valuePerAcre: totalValue !== null && totalValue > 0 && p.acres > 0 ? Math.round(totalValue / p.acres) : null,
    landShare: index === null ? null : Math.round(index * 1000) / 1000,
    score: index === null ? null : opportunityScore(index),
  };
}

export function toLiveParcel(source: CountySource, feature: { geometry: any; properties: Record<string, any> }): LiveParcel | null {
  const g = feature.geometry;
  if (!g || (g.type !== "Polygon" && g.type !== "MultiPolygon")) return null;
  const raw = source.normalize(feature.properties ?? {});
  if (!raw.account) return null;
  const pts = outerRings(g).flat();
  if (!pts.length) return null;
  const lngs = pts.map((c) => c[0]);
  const lats = pts.map((c) => c[1]);
  const acres = raw.statedAcres && raw.statedAcres > 0 ? raw.statedAcres : geometryAcres(g);
  return withDerived({
    ...raw,
    id: `${source.county}:${raw.account}`,
    county: source.county,
    agency: source.agency,
    acres: Math.round(acres * 1000) / 1000,
    accounts: 1,
    lng: (Math.min(...lngs) + Math.max(...lngs)) / 2,
    lat: (Math.min(...lats) + Math.max(...lats)) / 2,
    geometry: g,
  });
}

const centre = (g: LiveParcel["geometry"]): [number, number] => {
  const pts = outerRings(g).flat();
  const lngs = pts.map((c) => c[0]);
  const lats = pts.map((c) => c[1]);
  return [(Math.min(...lngs) + Math.max(...lngs)) / 2, (Math.min(...lats) + Math.max(...lats)) / 2];
};

/** One account drawn as several pieces becomes one parcel, so its value is counted once. */
export function mergeSameAccount(parcels: LiveParcel[]): LiveParcel[] {
  const groups = new Map<string, LiveParcel[]>();
  parcels.forEach((p) => groups.set(p.id, [...(groups.get(p.id) ?? []), p]));
  return [...groups.values()].map((group) => {
    if (group.length === 1) return group[0];
    const first = group[0];
    const geometry = {
      type: "MultiPolygon" as const,
      coordinates: group.flatMap((p) => (p.geometry.type === "Polygon" ? [p.geometry.coordinates] : p.geometry.coordinates)),
    };
    const [lng, lat] = centre(geometry);
    const acres = first.statedAcres && first.statedAcres > 0 ? first.acres : Math.round(geometryAcres(geometry) * 1000) / 1000;
    return withDerived({ ...first, geometry, lng, lat, acres });
  });
}

const add = (a: number | null, b: number | null): number | null => (a === null && b === null ? null : (a ?? 0) + (b ?? 0));

/** Accounts that share one boundary (condo units) become a single parcel with summed values. */
export function mergeStacked(parcels: LiveParcel[]): LiveParcel[] {
  const groups = new Map<string, LiveParcel[]>();
  parcels.forEach((p) => {
    const key = `${p.lng.toFixed(6)},${p.lat.toFixed(6)}`;
    groups.set(key, [...(groups.get(key) ?? []), p]);
  });
  return [...groups.values()].map((group) => {
    if (group.length === 1) return group[0];
    const first = group[0];
    return withDerived({
      ...first,
      accounts: group.length,
      owner: `${group.length} accounts`,
      landValue: group.reduce<number | null>((s, p) => add(s, p.landValue), null),
      improvementValue: group.reduce<number | null>((s, p) => add(s, p.improvementValue), null),
      priorValue: group.reduce<number | null>((s, p) => add(s, p.priorValue), null),
    });
  });
}

export interface CountyResult {
  parcels: LiveParcel[];
  /** True when the county returned its maximum and more records exist in the box. */
  truncated: boolean;
}

export async function fetchCountyParcels(county: County, bbox: Bbox, opts: { signal?: AbortSignal } = {}): Promise<CountyResult> {
  const source = sourceFor(county);
  const query = new URLSearchParams({
    where: source.where,
    geometry: bbox.join(","),
    geometryType: "esriGeometryEnvelope",
    inSR: "4326",
    outSR: "4326",
    spatialRel: "esriSpatialRelIntersects",
    outFields: source.fields.join(","),
    returnGeometry: "true",
    geometryPrecision: "6",
    resultRecordCount: String(source.pageSize),
    f: "geojson",
  });
  const response = await fetch(`${source.url}/query?${query}`, { signal: opts.signal });
  if (!response.ok) throw new Error(`${source.agency} answered ${response.status}`);
  const body = await response.json();
  if (body.error || !Array.isArray(body.features)) throw new Error(`${source.agency} did not return parcel records`);
  const parcels = body.features.map((f: any) => toLiveParcel(source, f)).filter(Boolean) as LiveParcel[];
  return {
    parcels: mergeStacked(mergeSameAccount(parcels)),
    truncated: Boolean(body.exceededTransferLimit ?? body.properties?.exceededTransferLimit),
  };
}

export function officialGeoJSON(parcels: LiveParcel[]) {
  return {
    type: "FeatureCollection" as const,
    features: parcels.map((p) => ({
      type: "Feature" as const,
      properties: {
        id: p.id,
        landUse: p.landUse,
        ...(p.valuePerAcre !== null ? { valuePerAcre: p.valuePerAcre } : {}),
        ...(p.score !== null ? { score: p.score } : {}),
      },
      geometry: p.geometry,
    })),
  };
}

export interface OpportunityArea {
  id: string;
  label: string;
  bbox: Bbox;
}

/** Search areas for the opportunity finder; each is small enough for one county request. */
export const OPPORTUNITY_AREAS: Partial<Record<County, OpportunityArea[]>> = {
  Dallas: [
    { id: "downtown", label: "Downtown Dallas", bbox: [-96.81, 32.774, -96.79, 32.788] },
    { id: "deep-ellum", label: "Deep Ellum", bbox: [-96.79, 32.778, -96.77, 32.792] },
    { id: "design-district", label: "Design District", bbox: [-96.835, 32.784, -96.815, 32.8] },
    { id: "bishop-arts", label: "Bishop Arts", bbox: [-96.838, 32.74, -96.818, 32.755] },
  ],
  Harris: [
    { id: "downtown", label: "Downtown Houston", bbox: [-95.375, 29.75, -95.355, 29.765] },
    { id: "eado", label: "East Downtown", bbox: [-95.357, 29.74, -95.337, 29.755] },
    { id: "midtown", label: "Midtown", bbox: [-95.39, 29.732, -95.37, 29.748] },
    { id: "heights", label: "The Heights", bbox: [-95.408, 29.787, -95.388, 29.802] },
  ],
};

export interface OpportunityFilters {
  landUse: string;
  minAcres: number;
}

/** Rank by land share, highest first; larger land value breaks ties. Tax-exempt and unvalued parcels are left out. */
export function rankOfficial(parcels: LiveParcel[], filters: OpportunityFilters): LiveParcel[] {
  return parcels
    .filter((p) => p.landShare !== null && p.landUse !== "Exempt")
    .filter((p) => filters.landUse === "all" || p.landUse === filters.landUse)
    .filter((p) => p.acres >= filters.minAcres)
    .sort((a, b) => b.landShare! - a.landShare! || (b.landValue ?? 0) - (a.landValue ?? 0));
}
