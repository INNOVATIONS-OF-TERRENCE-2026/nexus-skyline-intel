import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { PARCELS } from "../src/lib/nexus";

const BASE_URL = "https://terrencemilliner.store";
// Public discovery pages only: exclude authentication and the query console.
const paths = [
  "/", "/map", "/analytics", "/investors", "/builders",
  "/builders/permits", "/builders/zoning", "/builders/opportunities",
  "/about", "/privacy", "/terms", "/contact", "/data-sources",
  ...PARCELS.map((parcel) => `/parcel/${encodeURIComponent(parcel.id)}`),
];

// No authoritative page-specific modification dates are available.
const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...paths.map((path) => `  <url><loc>${BASE_URL}${path}</loc></url>`),
  "</urlset>",
  "",
].join("\n");

writeFileSync(resolve("public/sitemap.xml"), xml);
console.log(`Sitemap generated with ${paths.length} public pages.`);