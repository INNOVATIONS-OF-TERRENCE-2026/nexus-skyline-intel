import { describe, expect, it } from "vitest";
import { PARCELS, ZONING_RULES, buildableEnvelope, opportunityScore, permitVelocityFactor, underutilization } from "./nexus";
import { confidenceFor, parseQuery, runFilters } from "./nexusQuery";

describe("underutilization index", () => {
  it("is land share times the permit velocity factor", () => {
    expect(underutilization(600_000, 1_000_000, 0)).toBeCloseTo(0.6);
    expect(underutilization(600_000, 1_000_000, 10)).toBeCloseTo(0.9);
  });
  it("caps the velocity factor at ten nearby permits", () => {
    expect(permitVelocityFactor(0)).toBe(1);
    expect(permitVelocityFactor(4)).toBe(1.2);
    expect(permitVelocityFactor(40)).toBe(1.5);
  });
  it("scores an index of 1.0 or more as 100", () => {
    expect(opportunityScore(0.42)).toBe(42);
    expect(opportunityScore(1.2)).toBe(100);
  });
});

describe("buildable envelope", () => {
  it("limits floor area by FAR on a one-acre mixed-use lot", () => {
    const e = buildableEnvelope(1, ZONING_RULES.MU);
    expect(e.lotSqft).toBe(43560);
    expect(e.limitedBy).toBe("FAR");
    expect(e.maxFloorAreaSqft).toBe(174240);
    expect(e.maxUnits).toBe(60);
  });
  it("limits single-family floor area by FAR, not massing", () => {
    const e = buildableEnvelope(1, ZONING_RULES["R-1"]);
    expect(e.floors).toBe(2);
    expect(e.maxFloorAreaSqft).toBeCloseTo(17424);
    expect(e.maxUnits).toBe(4);
  });
});

describe("sample parcels", () => {
  it("has 20 Dallas, 20 Harris and 10 Travis parcels", () => {
    const count = (c: string) => PARCELS.filter((p) => p.county === c).length;
    expect([count("Dallas"), count("Harris"), count("Travis")]).toEqual([20, 20, 10]);
  });
  it("has no overlapping parcel boundaries", () => {
    const box = (p: (typeof PARCELS)[number]) => ({ w: p.polygon[0][0], s: p.polygon[0][1], e: p.polygon[2][0], n: p.polygon[2][1] });
    for (let i = 0; i < PARCELS.length; i++)
      for (let j = i + 1; j < PARCELS.length; j++) {
        const a = box(PARCELS[i]);
        const b = box(PARCELS[j]);
        const overlap = a.w < b.e && b.w < a.e && a.s < b.n && b.s < a.n;
        expect(overlap, `${PARCELS[i].id} vs ${PARCELS[j].id}`).toBe(false);
      }
  });
});

describe("query engine", () => {
  it("reads county, acreage and land use from a question", () => {
    const { filters, intent } = parseQuery("Find all parcels in Travis County over 5 acres with commercial zoning");
    expect(filters.counties).toEqual(["Travis"]);
    expect(filters.minAcres).toBe(5);
    expect(filters.landUses).toEqual(["Commercial"]);
    expect(intent).toBe("search");
    expect(runFilters(filters).map((p) => p.id)).toEqual(["TRA-004"]);
  });
  it("reads a value ceiling, an opportunity zone and a permit window", () => {
    const { filters } = parseQuery("Opportunity zone parcels under $5M with permits in the last 90 days in Houston");
    expect(filters.maxValue).toBe(5_000_000);
    expect(filters.opportunityZone).toBe(true);
    expect(filters.permitDays).toBe(90);
    expect(filters.counties).toEqual(["Harris"]);
  });
  it("ranks by appreciation when asked", () => {
    const { filters, intent } = parseQuery("Which Dallas parcels have the highest appreciation?");
    expect(intent).toBe("ranking");
    const rows = runFilters(filters);
    expect(rows.length).toBe(20);
    expect(rows[0].appreciation1yr).toBeGreaterThanOrEqual(rows[1].appreciation1yr);
  });
  it("gives low confidence when nothing is recognised", () => {
    expect(parseQuery("hello there").intent).toBe("unknown");
    expect(confidenceFor(0)).toBe(0.3);
    expect(confidenceFor(3)).toBeCloseTo(0.9);
    expect(confidenceFor(9)).toBe(0.95);
  });
});
