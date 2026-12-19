/**
 * Built-in spatial query engine: plain-English question -> filters ->
 * matching parcels, the equivalent SQL, an explanation and an audit entry.
 */
import { DATA_AS_OF, PARCELS, County, FloodRisk, Parcel, daysBeforeAsOf } from "./nexus";

export type SortKey = "value" | "acres" | "appreciation" | "underutilization" | "valuePerAcre";

export interface QueryFilters {
  counties: County[];
  landUses: string[];
  zoningCodes: string[];
  minAcres: number | null;
  maxAcres: number | null;
  minValue: number | null;
  maxValue: number | null;
  opportunityZone: boolean | null;
  floodRisk: FloodRisk[];
  permitDays: number | null;
  sort: SortKey;
  limit: number;
}

export interface AuditEntry {
  id: string;
  at: string;
  query: string;
  intent: "search" | "ranking" | "unknown";
  filters: QueryFilters;
  recognised: string[];
  sql: string;
  resultIds: string[];
  resultCount: number;
  confidence: number;
  explanation: string;
  executionMs: number;
  engine: "Built-in engine" | "Live backend";
}

const COUNTY_WORDS: [RegExp, County][] = [
  [/\b(dallas)\b/i, "Dallas"],
  [/\b(harris|houston|katy|sugar land|woodlands)\b/i, "Harris"],
  [/\b(travis|austin)\b/i, "Travis"],
];

const LAND_USE_WORDS: [RegExp, string][] = [
  [/\bcommercial|retail\b/i, "Commercial"],
  [/\bindustrial|warehouse|logistics\b/i, "Industrial"],
  [/\bmulti[- ]?family|apartment/i, "Multi-Family"],
  [/\bmixed[- ]?use\b/i, "Mixed-Use"],
  [/\boffice\b/i, "Office"],
  [/\bsingle[- ]?family|residential\b/i, "Single-Family"],
  [/\bmedical|hospital\b/i, "Medical"],
  [/\bentertainment\b/i, "Entertainment"],
];

const NUM = "(\\d[\\d,]*\\.?\\d*)";
const MORE = "(?:over|above|more than|greater than|at least|larger than|bigger than|exceeding|>=?|minimum of)";
const LESS = "(?:under|below|less than|smaller than|at most|up to|<=?|maximum of)";

const toNumber = (text: string) => parseFloat(text.replace(/,/g, ""));

function money(amount: string, unit: string | undefined): number {
  const n = toNumber(amount);
  const u = (unit ?? "").toLowerCase();
  if (u.startsWith("b")) return n * 1e9;
  if (u.startsWith("m")) return n * 1e6;
  if (u.startsWith("k") || u.startsWith("thousand")) return n * 1e3;
  return n;
}

export function parseQuery(text: string): { filters: QueryFilters; recognised: string[]; intent: AuditEntry["intent"] } {
  const q = text.toLowerCase();
  const recognised: string[] = [];
  const filters: QueryFilters = {
    counties: [], landUses: [], zoningCodes: [], minAcres: null, maxAcres: null, minValue: null,
    maxValue: null, opportunityZone: null, floodRisk: [], permitDays: null, sort: "value", limit: 50,
  };

  COUNTY_WORDS.forEach(([re, county]) => {
    if (re.test(q) && !filters.counties.includes(county)) filters.counties.push(county);
  });
  if (filters.counties.length) recognised.push(`County: ${filters.counties.join(", ")}`);

  LAND_USE_WORDS.forEach(([re, use]) => {
    if (re.test(q) && !filters.landUses.includes(use)) filters.landUses.push(use);
  });
  if (filters.landUses.length) recognised.push(`Land use: ${filters.landUses.join(", ")}`);

  const codes = text.toUpperCase().match(/\b(?:[RCIOEM]-\d|MU|CBD)\b/g);
  if (codes) {
    filters.zoningCodes = [...new Set(codes)];
    recognised.push(`Zoning: ${filters.zoningCodes.join(", ")}`);
  }

  const between = q.match(new RegExp(`between ${NUM} and ${NUM} acres?`));
  const minA = q.match(new RegExp(`${MORE} ${NUM}\\+? ?acres?`)) ?? q.match(new RegExp(`${NUM}\\+ ?acres?`));
  const maxA = q.match(new RegExp(`${LESS} ${NUM} ?acres?`));
  if (between) {
    filters.minAcres = toNumber(between[1]);
    filters.maxAcres = toNumber(between[2]);
  } else {
    if (minA) filters.minAcres = toNumber(minA[1]);
    if (maxA) filters.maxAcres = toNumber(maxA[1]);
  }
  if (filters.minAcres !== null) recognised.push(`Min acres: ${filters.minAcres}`);
  if (filters.maxAcres !== null) recognised.push(`Max acres: ${filters.maxAcres}`);

  const unit = "(k|m|b|thousand|million|billion)?";
  const minV = q.match(new RegExp(`${MORE} \\$ ?${NUM} ?${unit}`));
  const maxV = q.match(new RegExp(`${LESS} \\$ ?${NUM} ?${unit}`));
  if (minV) {
    filters.minValue = money(minV[1], minV[2]);
    recognised.push(`Min value: $${filters.minValue.toLocaleString()}`);
  }
  if (maxV) {
    filters.maxValue = money(maxV[1], maxV[2]);
    recognised.push(`Max value: $${filters.maxValue.toLocaleString()}`);
  }

  if (/opportunity zone/.test(q)) {
    filters.opportunityZone = !/\b(not|outside|excluding|no)\b[^.]*opportunity zone/.test(q);
    recognised.push(`Opportunity zone: ${filters.opportunityZone ? "yes" : "no"}`);
  }

  if (/flood/.test(q)) {
    filters.floodRisk = /\b(low|minimal|no|outside|without|avoid)\b[^.]*flood/.test(q) ? ["Minimal"] : ["Moderate", "High"];
    recognised.push(`Flood risk: ${filters.floodRisk.join(" or ")}`);
  }

  if (/permit/.test(q)) {
    const days = q.match(/(?:last|past) (\d+) ?(day|week|month|year)/);
    const perUnit: Record<string, number> = { day: 1, week: 7, month: 30, year: 365 };
    filters.permitDays = days ? parseInt(days[1], 10) * perUnit[days[2]] : 365;
    recognised.push(`Permits issued in the last ${filters.permitDays} days`);
  }

  let ranking = false;
  if (/appreciat|fastest[- ]growing/.test(q)) { filters.sort = "appreciation"; ranking = true; }
  else if (/underutili[sz]ed|undervalued|opportunit(y|ies)\b(?! zone)|redevelop/.test(q)) { filters.sort = "underutilization"; ranking = true; }
  else if (/largest|biggest|most acre/.test(q)) { filters.sort = "acres"; ranking = true; }
  else if (/per acre/.test(q)) { filters.sort = "valuePerAcre"; ranking = true; }
  else if (/highest value|most valuable|most expensive/.test(q)) { filters.sort = "value"; ranking = true; }
  if (ranking) recognised.push(`Ranked by: ${SORT_LABEL[filters.sort]}`);

  const top = q.match(/\btop (\d+)\b/);
  if (top) {
    filters.limit = Math.max(1, Math.min(50, parseInt(top[1], 10)));
    recognised.push(`Limit: ${filters.limit}`);
  }

  const intent = recognised.length === 0 ? "unknown" : ranking ? "ranking" : "search";
  return { filters, recognised, intent };
}

export const SORT_LABEL: Record<SortKey, string> = {
  value: "market value",
  acres: "acreage",
  appreciation: "1-year appreciation",
  underutilization: "underutilization index",
  valuePerAcre: "value per acre",
};

const SORT_FN: Record<SortKey, (p: Parcel) => number> = {
  value: (p) => p.totalValue,
  acres: (p) => p.acres,
  appreciation: (p) => p.appreciation1yr,
  underutilization: (p) => p.underutilization,
  valuePerAcre: (p) => p.valuePerAcre,
};

export function runFilters(f: QueryFilters, parcels: Parcel[] = PARCELS): Parcel[] {
  return parcels
    .filter((p) => !f.counties.length || f.counties.includes(p.county))
    .filter((p) => !f.landUses.length || f.landUses.includes(p.landUse))
    .filter((p) => !f.zoningCodes.length || f.zoningCodes.includes(p.zoning))
    .filter((p) => f.minAcres === null || p.acres >= f.minAcres)
    .filter((p) => f.maxAcres === null || p.acres <= f.maxAcres)
    .filter((p) => f.minValue === null || p.totalValue >= f.minValue)
    .filter((p) => f.maxValue === null || p.totalValue <= f.maxValue)
    .filter((p) => f.opportunityZone === null || p.opportunityZone === f.opportunityZone)
    .filter((p) => !f.floodRisk.length || f.floodRisk.includes(p.floodRisk))
    .filter((p) => f.permitDays === null || p.permits.some((pm) => daysBeforeAsOf(pm.date) <= f.permitDays!))
    .sort((a, b) => SORT_FN[f.sort](b) - SORT_FN[f.sort](a))
    .slice(0, f.limit);
}

const SORT_SQL: Record<SortKey, string> = {
  value: "p.market_value",
  acres: "p.acreage",
  appreciation: "v.yoy_appreciation",
  underutilization: "(v.land_value / v.market_value) * d.permit_velocity_factor",
  valuePerAcre: "p.market_value / p.acreage",
};

const sqlList = (items: string[]) => items.map((i) => `'${i.replace(/'/g, "''")}'`).join(", ");

export function buildSql(f: QueryFilters): string {
  const where: string[] = [];
  if (f.counties.length) where.push(`p.county IN (${sqlList(f.counties)})`);
  if (f.landUses.length) where.push(`p.land_use IN (${sqlList(f.landUses)})`);
  if (f.zoningCodes.length) where.push(`p.zoning IN (${sqlList(f.zoningCodes)})`);
  if (f.minAcres !== null) where.push(`p.acreage >= ${f.minAcres}`);
  if (f.maxAcres !== null) where.push(`p.acreage <= ${f.maxAcres}`);
  if (f.minValue !== null) where.push(`p.market_value >= ${f.minValue}`);
  if (f.maxValue !== null) where.push(`p.market_value <= ${f.maxValue}`);
  if (f.opportunityZone !== null) where.push(`p.opportunity_zone = ${f.opportunityZone}`);
  if (f.floodRisk.length) where.push(`p.flood_risk IN (${sqlList(f.floodRisk)})`);
  if (f.permitDays !== null)
    where.push(
      `EXISTS (\n    SELECT 1 FROM nexus.permits pm\n    WHERE pm.parcel_id = p.parcel_id\n      AND pm.issue_date >= DATE '${DATA_AS_OF}' - INTERVAL '${f.permitDays} days'\n  )`,
    );
  const joins: string[] = [];
  if (f.sort === "appreciation" || f.sort === "underutilization")
    joins.push("JOIN nexus.valuations v ON v.parcel_id = p.parcel_id AND v.tax_year = 2024");
  if (f.sort === "underutilization") joins.push("JOIN nexus.development_scores d ON d.parcel_id = p.parcel_id");
  return [
    "SELECT p.parcel_id, p.situs_address, p.county, p.zoning, p.acreage, p.market_value",
    "FROM nexus.parcels p",
    ...joins,
    ...(where.length ? [`WHERE ${where.join("\n  AND ")}`] : []),
    `ORDER BY ${SORT_SQL[f.sort]} DESC`,
    `LIMIT ${f.limit};`,
  ].join("\n");
}

/** Confidence rises with each part of the question the engine recognised. */
export function confidenceFor(recognisedCount: number): number {
  if (recognisedCount === 0) return 0.3;
  return Math.min(0.95, 0.6 + recognisedCount * 0.1);
}

export function executeQuery(query: string): AuditEntry {
  const started = performance.now();
  const { filters, recognised, intent } = parseQuery(query);
  const results = runFilters(filters);
  const top = results[0];
  const explanation =
    intent === "unknown"
      ? `I could not find a county, land use, size, value, permit or flood condition in that question, so I returned all ${results.length} sample parcels ranked by market value. Try naming a county or a land use.`
      : results.length === 0
        ? `I read this as: ${recognised.join("; ")}. No sample parcels meet all of those conditions together. Loosening one of them should surface matches.`
        : `I read this as: ${recognised.join("; ")}. ${results.length} sample parcel${results.length === 1 ? "" : "s"} match${results.length === 1 ? "es" : ""}, ranked by ${SORT_LABEL[filters.sort]}. The top result is ${top.address}, ${top.city} (${top.id}) at ${top.acres} acres and $${top.totalValue.toLocaleString()}.`;
  return {
    id: `q_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    at: new Date().toISOString(),
    query,
    intent,
    filters,
    recognised,
    sql: buildSql(filters),
    resultIds: results.map((p) => p.id),
    resultCount: results.length,
    confidence: confidenceFor(recognised.length),
    explanation,
    executionMs: Math.max(1, Math.round(performance.now() - started)),
    engine: "Built-in engine",
  };
}

const AUDIT_KEY = "nexus.audit.v1";

export function loadAudit(): AuditEntry[] {
  try {
    return JSON.parse(sessionStorage.getItem(AUDIT_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function saveAudit(entries: AuditEntry[]) {
  try {
    sessionStorage.setItem(AUDIT_KEY, JSON.stringify(entries.slice(0, 50)));
  } catch {
    /* storage unavailable: the log stays in memory for this page */
  }
}
