import { describe, expect, it } from "vitest";
import {
  COUNTY_SOURCES, countiesInView, geometryAcres, landUseFromDallasClass, landUseFromStateClass,
  mergeSameAccount, mergeStacked, rankOfficial, snapBbox, toLiveParcel,
} from "./countyRecords";

const square = (lng: number, lat: number, d = 0.0005) => ({
  type: "Polygon" as const,
  coordinates: [[[lng, lat], [lng + d, lat], [lng + d, lat + d], [lng, lat + d], [lng, lat]]],
});
const dallas = COUNTY_SOURCES.find((s) => s.county === "Dallas")!;
const harris = COUNTY_SOURCES.find((s) => s.county === "Harris")!;
const travis = COUNTY_SOURCES.find((s) => s.county === "Travis")!;

describe("official county records", () => {
  it("scores a Dallas record by the share of appraised value held in the land", () => {
    const p = toLiveParcel(dallas, {
      geometry: square(-96.8, 32.78),
      properties: { PARCELID: "00000100714000000", SITEADDRESS: "1404 MAIN ST", CLASSDSCRP: "COMMERCIAL IMPROVEMENTS   ", OWNERNME1: "APAL CO LLC", LNDVALUE: 201880, IMPVALUE: 1704460, PRVASSDVAL: 1806000, REVALYR: 2026 },
    })!;
    expect(p.id).toBe("Dallas:00000100714000000");
    expect(p.totalValue).toBe(1906340);
    expect(p.landShare).toBeCloseTo(0.106, 3);
    expect(p.score).toBe(11);
    expect(p.landUse).toBe("Commercial");
  });

  it("scores land with no improvements at 100", () => {
    const p = toLiveParcel(dallas, { geometry: square(-96.8, 32.78), properties: { PARCELID: "1", CLASSDSCRP: "COMMERCIAL - VACANT PLOTTED LOTS/TRACTS", LNDVALUE: 850500, IMPVALUE: 0 } })!;
    expect(p.score).toBe(100);
    expect(p.landUse).toBe("Vacant Land");
  });

  it("uses the county's stated acreage and computes it from the boundary when none is published", () => {
    const stated = toLiveParcel(harris, { geometry: square(-95.36, 29.75), properties: { HCAD_NUM: "0012610000009", Situs_Address: "1201    FANNIN ST, HOUSTON, TX 77002", acreage_1: 4.0073, land_value: 65459250, impr_value: 47155676, state_class: "F1" } })!;
    expect(stated.acres).toBe(4.007);
    expect(stated.address).toBe("1201 FANNIN ST");
    expect(stated.valuePerAcre).toBe(Math.round(112614926 / 4.007));
    // A 0.0005 degree square at 32.78 N is about 55.3 m by 46.8 m, or 0.64 acres.
    expect(geometryAcres(square(-96.8, 32.78))).toBeCloseTo(0.64, 1);
  });

  it("leaves Travis records unscored because the county publishes no values there", () => {
    const p = toLiveParcel(travis, { geometry: square(-97.74, 30.26), properties: { PROP_ID: 192808, situs_address: "402   CONGRESS AVE   78701", situs_zip: "78701", tcad_acres: 0.338 } })!;
    expect(p.address).toBe("402 CONGRESS AVE");
    expect(p.totalValue).toBeNull();
    expect(p.score).toBeNull();
  });

  it("merges accounts that share one boundary and sums their values", () => {
    const unit = (n: string, land: number, impr: number) =>
      toLiveParcel(harris, { geometry: square(-95.365, 29.757), properties: { HCAD_NUM: n, land_value: land, impr_value: impr, state_class: "Z5" } })!;
    const merged = mergeStacked([unit("1", 76228, 298772), unit("2", 64118, 273344)]);
    expect(merged).toHaveLength(1);
    expect(merged[0].accounts).toBe(2);
    expect(merged[0].totalValue).toBe(712462);
    expect(merged[0].landShare).toBeCloseTo(140346 / 712462, 3);
  });

  it("counts an account drawn as several pieces once, over their combined area", () => {
    const piece = (lng: number) =>
      toLiveParcel(dallas, { geometry: square(lng, 32.78), properties: { PARCELID: "00DART00000000000", LNDVALUE: 1000000, IMPVALUE: 0 } })!;
    const merged = mergeSameAccount([piece(-96.8), piece(-96.79)]);
    expect(merged).toHaveLength(1);
    expect(merged[0].totalValue).toBe(1000000);
    expect(merged[0].acres).toBeCloseTo(1.28, 1);
    expect(merged[0].geometry.type).toBe("MultiPolygon");
  });

  it("ranks by land share and leaves out exempt and unvalued parcels", () => {
    const mk = (id: string, cls: string, land: number, impr: number) =>
      toLiveParcel(harris, { geometry: square(-95.36 + Number(id) / 100, 29.75), properties: { HCAD_NUM: id, land_value: land, impr_value: impr, state_class: cls, acreage_1: Number(id) } })!;
    const list = [mk("1", "F1", 100, 900), mk("2", "C1", 500, 0), mk("3", "X1", 900, 0), mk("4", "F1", 800, 200)];
    expect(rankOfficial(list, { landUse: "all", minAcres: 0 }).map((p) => p.account)).toEqual(["2", "4", "1"]);
    expect(rankOfficial(list, { landUse: "Commercial", minAcres: 2 }).map((p) => p.account)).toEqual(["4"]);
  });

  it("maps county class codes to land uses", () => {
    expect(landUseFromStateClass("A1")).toBe("Single-Family");
    expect(landUseFromStateClass("F2")).toBe("Industrial");
    expect(landUseFromStateClass("X1")).toBe("Exempt");
    expect(landUseFromDallasClass("MFR - APARTMENTS")).toBe("Multi-Family");
    expect(landUseFromDallasClass("SFR - VACANT LOTS/TRACTS")).toBe("Vacant Land");
  });

  it("asks only the counties in view and snaps the box outward", () => {
    expect(countiesInView([-96.81, 32.77, -96.79, 32.79])).toEqual(["Dallas"]);
    expect(countiesInView([-101, 31, -100, 32])).toEqual([]);
    expect(snapBbox([-96.8012, 32.7781, -96.7969, 32.7813])).toEqual([-96.805, 32.775, -96.795, 32.785]);
  });
});
