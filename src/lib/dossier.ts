import { DATA_AS_OF, Parcel, ZONING_RULES, buildableEnvelope, formatMoney } from "./nexus";

const esc = (text: string) => text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function parcelNarrative(p: Parcel): string {
  const rule = ZONING_RULES[p.zoning];
  const env = rule ? buildableEnvelope(p.acres, rule) : null;
  const landPct = Math.round(p.landShare * 100);
  const parts = [
    `${p.address} is a ${p.acres}-acre ${p.landUse.toLowerCase()} parcel in ${p.city}, ${p.county} County, valued at ${formatMoney(p.totalValue)} (${formatMoney(p.valuePerAcre)} per acre).`,
    `Land accounts for ${landPct}% of that value${landPct >= 55 ? ", which suggests the improvements are light relative to the dirt underneath them" : ", so most of the value sits in the existing improvements"}.`,
    `${p.nearbyPermits} permit${p.nearbyPermits === 1 ? " was" : "s were"} issued within 3 km over the past year, giving a permit velocity factor of ${p.velocityFactor.toFixed(2)} and an underutilization score of ${p.score} out of 100.`,
  ];
  if (rule && env)
    parts.push(`${rule.code} zoning allows up to ${Math.round(env.maxFloorAreaSqft).toLocaleString()} sq ft of floor area across ${env.floors} floor${env.floors === 1 ? "" : "s"}, limited by ${env.limitedBy}${env.maxUnits ? `, or about ${env.maxUnits.toLocaleString()} homes` : ""}.`);
  if (p.floodRisk !== "Minimal") parts.push(`Flood risk is ${p.floodRisk.toLowerCase()} and should be priced into any plan.`);
  if (p.opportunityZone) parts.push("The parcel sits in an opportunity zone.");
  return parts.join(" ");
}

/** Self-contained HTML dossier with boundary sketch, valuation, zoning and narrative. */
export function buildDossierHtml(p: Parcel): string {
  const rule = ZONING_RULES[p.zoning];
  const env = rule ? buildableEnvelope(p.acres, rule) : null;
  const xs = p.polygon.map((c) => c[0]);
  const ys = p.polygon.map((c) => c[1]);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = 200 / Math.max(maxX - minX, maxY - minY);
  const points = p.polygon.map(([x, y]) => `${(20 + (x - minX) * scale).toFixed(1)},${(220 - (y - minY) * scale).toFixed(1)}`).join(" ");
  const row = (label: string, value: string) => `<tr><th>${esc(label)}</th><td>${esc(value)}</td></tr>`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${esc(p.id)} — Nexus Intelligence Dossier</title>
<style>
body{font-family:Georgia,serif;background:#0B0F14;color:#F8FAFC;max-width:820px;margin:0 auto;padding:40px 28px;line-height:1.55}
h1{color:#D4AF37;margin:0 0 4px;font-size:28px}h2{color:#D4AF37;font-size:15px;letter-spacing:.14em;text-transform:uppercase;border-bottom:1px solid #2a3140;padding-bottom:6px;margin-top:32px}
.sub{color:#94A3B8}.seal{letter-spacing:.3em;color:#D4AF37;font-size:11px;margin-bottom:24px}
table{width:100%;border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px}th{text-align:left;color:#94A3B8;font-weight:normal;padding:6px 0;width:42%}td{padding:6px 0;border-bottom:1px solid #1c2330}
.grid{display:flex;gap:28px;align-items:flex-start}.note{color:#94A3B8;font-size:12px;margin-top:36px;font-family:Arial,sans-serif}
@media print{body{background:#fff;color:#111}td{border-color:#ddd}h1,h2,.seal{color:#8a6d12}}
</style></head><body>
<div class="seal">NEXUS REALTY INTELLIGENCE · INTELLIGENCE DOSSIER</div>
<h1>${esc(p.address)}</h1>
<div class="sub">${esc(`${p.city}, TX ${p.zip} · ${p.county} County · Parcel ${p.id}`)}</div>
<h2>Assessment</h2><p>${esc(parcelNarrative(p))}</p>
<h2>Boundary</h2>
<div class="grid"><svg width="240" height="240" viewBox="0 0 240 240" role="img" aria-label="Parcel boundary"><rect width="240" height="240" fill="#111827"/><polygon points="${points}" fill="rgba(212,175,55,.18)" stroke="#D4AF37" stroke-width="2"/></svg>
<table>${row("Centroid", `${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}`)}${row("Land area", `${p.acres} acres (${Math.round(p.acres * 43560).toLocaleString()} sq ft)`)}${row("Land use", p.landUse)}${row("Flood risk", p.floodRisk)}${row("Opportunity zone", p.opportunityZone ? "Yes" : "No")}${row("Owner", `${p.owner.name} (${p.owner.parent})`)}</table></div>
<h2>Valuation history</h2>
<table>${p.history.map((h) => row(String(h.year), `$${h.totalValue.toLocaleString()}`)).join("")}${row("Land / improvements (2024)", `$${p.landValue.toLocaleString()} / $${p.improvementValue.toLocaleString()}`)}${row("1-year appreciation", `${p.appreciation1yr}%`)}</table>
<h2>Zoning parameters</h2>
<table>${rule && env ? [
    row("District", `${rule.code} — ${rule.name}`),
    row("Floor area ratio", String(rule.far)),
    row("Maximum height", `${rule.maxHeightFt} ft (${env.floors} floors)`),
    row("Setbacks (front / side / rear)", `${rule.setbackFront} / ${rule.setbackSide} / ${rule.setbackRear} ft`),
    row("Maximum lot coverage", `${Math.round(rule.lotCoverage * 100)}%`),
    row("Maximum floor area", `${Math.round(env.maxFloorAreaSqft).toLocaleString()} sq ft (limited by ${env.limitedBy})`),
    row("Permitted uses", rule.uses.join(", ")),
  ].join("") : row("District", p.zoning)}</table>
<h2>Permits</h2>
<table>${p.permits.length ? p.permits.map((pm) => row(`${pm.date} · ${pm.id}`, `${pm.type} — $${pm.value.toLocaleString()} (${pm.status})`)).join("") : row("Permits on record", "None")}</table>
<p class="note">Sample dataset as of ${DATA_AS_OF}. Figures are illustrative and not an appraisal or legal zoning determination.</p>
</body></html>`;
}
