/**
 * Zoning Analysis - buildable envelope calculator on real parcels
 */

import { motion } from "framer-motion";
import { Link, useSearchParams } from "react-router-dom";
import { Layers, Info, HelpCircle, ChevronRight, Map } from "lucide-react";
import { Layout } from "@/components/Layout";
import { BackButton } from "@/components/BackButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { EnvelopeDiagram } from "@/components/EnvelopeDiagram";
import { LAND_USE_COLORS, PARCELS, ZONING_RULES, buildableEnvelope, getParcel } from "@/lib/nexus";

const codes = Object.keys(ZONING_RULES);

const ZoningAnalysisPage = () => {
  const [params, setParams] = useSearchParams();
  const hidden = (params.get("hide") ?? "").split(",").filter(Boolean);
  const visibleParcels = PARCELS.filter((p) => !hidden.includes(p.zoning));
  const selected = getParcel(params.get("parcel") ?? undefined) ?? visibleParcels[0] ?? PARCELS[0];
  const rule = ZONING_RULES[selected.zoning];
  const envelope = buildableEnvelope(selected.acres, rule);

  const update = (key: string, value: string) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    }, { replace: true });

  const toggle = (code: string) =>
    update("hide", (hidden.includes(code) ? hidden.filter((c) => c !== code) : [...hidden, code]).join(","));

  const stats = [
    ["Zoning", rule.code, "text-primary"],
    ["Max Height", `${rule.maxHeightFt} ft`, ""],
    ["Floor Area Ratio", String(rule.far), ""],
    ["Setbacks F / S / R", `${rule.setbackFront} / ${rule.setbackSide} / ${rule.setbackRear} ft`, ""],
    ["Lot Coverage", `${Math.round(rule.lotCoverage * 100)}%`, ""],
    ["Density", rule.unitsPerAcre ? `${rule.unitsPerAcre} homes/acre` : "Not residential", ""],
    ["Max Floor Area", `${Math.round(envelope.maxFloorAreaSqft).toLocaleString()} sq ft`, "text-accent"],
    ["Homes Allowed", envelope.maxUnits !== null ? envelope.maxUnits.toLocaleString() : "—", ""],
  ];

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <BackButton />

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4">
            <Layers className="h-4 w-4" />
            Zoning Intelligence
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Zoning Analysis</h1>
          <p className="text-muted-foreground">Pick a parcel to see what its zoning allows and how much can be built on it.</p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-4">
            <Card className="glass border-border/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2"><Layers className="h-5 w-5 text-primary" />Zoning Districts</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {codes.map((code) => {
                  const count = PARCELS.filter((p) => p.zoning === code).length;
                  const active = !hidden.includes(code);
                  return (
                    <label key={code} className={`flex items-center justify-between p-3 rounded-lg border transition-colors cursor-pointer ${active ? "border-primary/30 bg-primary/5" : "border-border/30"}`}>
                      <span>
                        <span className="text-sm font-medium">{code}</span>
                        <span className="text-xs text-muted-foreground ml-2">{ZONING_RULES[code].name} · {count}</span>
                      </span>
                      <Switch checked={active} onCheckedChange={() => toggle(code)} aria-label={`Show ${code} parcels`} />
                    </label>
                  );
                })}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <Card className="glass border-border/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center justify-between gap-3">
                  <span>Parcels ({visibleParcels.length})</span>
                  {visibleParcels.length > 0 && (
                    <Button asChild variant="ghost" size="sm" className="text-primary">
                      <Link to={`/map?parcels=${visibleParcels.map((p) => p.id).join(",")}`}><Map className="h-4 w-4 mr-1" />Show on map</Link>
                    </Button>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {visibleParcels.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Every district is switched off. Turn one on to list its parcels.</p>
                ) : (
                  <div className="flex flex-wrap gap-2 max-h-44 overflow-y-auto pr-1">
                    {visibleParcels.map((parcel) => (
                      <button
                        key={parcel.id}
                        type="button"
                        aria-pressed={selected.id === parcel.id}
                        onClick={() => update("parcel", parcel.id)}
                        className={`flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs transition-colors ${selected.id === parcel.id ? "border-primary/60 bg-primary/15 text-primary" : "border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/30"}`}
                      >
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: LAND_USE_COLORS[parcel.landUse] }} />
                        <span className="font-mono">{parcel.id}</span>
                        <span>{parcel.zoning}</span>
                      </button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="glass border-border/50" data-testid="zoning-detail">
              <CardHeader>
                <CardTitle className="flex items-center justify-between gap-3 flex-wrap">
                  <span className="flex items-center gap-2"><Info className="h-5 w-5 text-accent" />{selected.address}, {selected.city}</span>
                  <Button asChild variant="outline" size="sm" className="border-primary/30 text-primary hover:bg-primary/10">
                    <Link to={`/parcel/${selected.id}`}>{selected.id}<ChevronRight className="h-4 w-4 ml-1" /></Link>
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid sm:grid-cols-[auto,1fr] gap-6 items-center">
                  <div>
                    <EnvelopeDiagram rule={rule} envelope={envelope} />
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground mt-2">
                      <span className="flex items-center gap-1"><span className="h-2 w-3 border border-border" />Lot</span>
                      <span className="flex items-center gap-1"><span className="h-0 w-3 border-t border-dashed border-accent" />Setback line</span>
                      <span className="flex items-center gap-1"><span className="h-2 w-3 bg-primary/40 border border-primary" />Max footprint</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {stats.map(([label, value, tone]) => (
                      <div key={label} className="p-3 rounded-lg bg-muted/30">
                        <p className="text-[11px] text-muted-foreground uppercase tracking-wide">{label}</p>
                        <p className={`text-base font-bold ${tone}`}>{value}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                  <div className="flex items-center gap-2 mb-2">
                    <HelpCircle className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium text-primary">Can I build here?</span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {rule.name} ({rule.code}) on this {selected.acres}-acre lot ({Math.round(envelope.lotSqft).toLocaleString()} sq ft) allows a footprint of up to {Math.round(envelope.footprintSqft).toLocaleString()} sq ft and {envelope.floors} floor{envelope.floors === 1 ? "" : "s"} under the {rule.maxHeightFt} ft height limit.
                    The binding limit is {envelope.limitedBy}, which caps total floor area at {Math.round(envelope.maxFloorAreaSqft).toLocaleString()} sq ft
                    {envelope.maxUnits !== null ? `, or up to ${envelope.maxUnits.toLocaleString()} homes` : ""}.
                  </p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {rule.uses.map((use) => <Badge key={use} variant="outline" className="bg-muted/30 border-border/50 text-xs">{use}</Badge>)}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ZoningAnalysisPage;
