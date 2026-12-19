/**
 * Opportunity ranking over official county appraisal records, loaded live for one search area.
 */

import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { MapPin, Zap, ChevronRight, Brain, Filter, ExternalLink, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatMoney, type County } from "@/lib/nexus";
import { OFFICIAL_LAND_USE_COLORS, OPPORTUNITY_AREAS, fetchCountyParcels, rankOfficial, sourceFor, type LiveParcel } from "@/lib/countyRecords";

const VALUE_COUNTIES = Object.keys(OPPORTUNITY_AREAS) as County[];
const LAND_USES = Object.keys(OFFICIAL_LAND_USE_COLORS).filter((u) => u !== "Exempt");
const SIZES = [
  { value: "0", label: "Any size" },
  { value: "0.25", label: "0.25 acres or more" },
  { value: "1", label: "1 acre or more" },
  { value: "5", label: "5 acres or more" },
];
const SHOWN = 50;

const reasoningFor = (p: LiveParcel): string => {
  const share = Math.round(p.landShare! * 100);
  const change = p.priorValue && p.totalValue ? ((p.totalValue / p.priorValue - 1) * 100).toFixed(1) : null;
  return `${p.agency} appraises the land at ${formatMoney(p.landValue ?? 0)} and the improvements at ${formatMoney(p.improvementValue ?? 0)}, so land is ${share}% of the ${formatMoney(p.totalValue!)} total.${change ? ` The total is ${Number(change) >= 0 ? "up" : "down"} ${Math.abs(Number(change))}% on the prior appraisal.` : ""} Permit activity is not connected for official records yet, so the score is the land share alone.`;
};

export const OfficialOpportunities = () => {
  const [params, setParams] = useSearchParams();
  const county = (VALUE_COUNTIES.includes(params.get("county") as County) ? params.get("county") : VALUE_COUNTIES[0]) as County;
  const areas = OPPORTUNITY_AREAS[county]!;
  const area = areas.find((a) => a.id === params.get("area")) ?? areas[0];
  const landUse = LAND_USES.includes(params.get("use") ?? "") ? params.get("use")! : "all";
  const minAcres = SIZES.find((s) => s.value === params.get("min"))?.value ?? "0";
  const source = sourceFor(county);

  const set = (changes: Record<string, string | null>) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(changes).forEach(([k, v]) => (v === null ? next.delete(k) : next.set(k, v)));
      return next;
    }, { replace: true });

  const query = useQuery({
    queryKey: ["official-opportunities", county, area.id],
    queryFn: ({ signal }) => fetchCountyParcels(county, area.bbox, { signal }),
    staleTime: 10 * 60 * 1000,
  });

  const ranked = query.data ? rankOfficial(query.data.parcels, { landUse, minAcres: Number(minAcres) }) : [];
  const list = ranked.slice(0, SHOWN);

  return (
    <div data-testid="official-opportunities">
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <Filter className="h-4 w-4 text-muted-foreground" />
        <Select value={county} onValueChange={(v) => set({ county: v, area: null })}>
          <SelectTrigger className="w-36 glass border-border/50" aria-label="County"><SelectValue /></SelectTrigger>
          <SelectContent>
            {VALUE_COUNTIES.map((c) => <SelectItem key={c} value={c}>{c} County</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={area.id} onValueChange={(v) => set({ area: v })}>
          <SelectTrigger className="w-48 glass border-border/50" aria-label="Area"><SelectValue /></SelectTrigger>
          <SelectContent>
            {areas.map((a) => <SelectItem key={a.id} value={a.id}>{a.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={landUse} onValueChange={(v) => set({ use: v === "all" ? null : v })}>
          <SelectTrigger className="w-40 glass border-border/50" aria-label="Land use"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All land uses</SelectItem>
            {LAND_USES.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={minAcres} onValueChange={(v) => set({ min: v === "0" ? null : v })}>
          <SelectTrigger className="w-44 glass border-border/50" aria-label="Minimum size"><SelectValue /></SelectTrigger>
          <SelectContent>
            {SIZES.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <p className="text-sm text-muted-foreground mb-6" data-testid="official-summary">
        {query.isPending
          ? `Reading ${source.agency} records for ${area.label}...`
          : query.isError
            ? ""
            : `${ranked.length.toLocaleString()} of ${query.data.parcels.length.toLocaleString()} ${source.agency} parcels in ${area.label} match${ranked.length > SHOWN ? `; showing the top ${SHOWN}` : ""}.${query.data.truncated ? " The county returned its maximum for one request, so part of this area is not included." : ""} Tax-exempt parcels are left out. Travis County publishes no appraised values in its public parcel service, so it cannot be ranked yet.`}
      </p>

      {query.isPending && (
        <div className="space-y-4" aria-busy="true">
          {[0, 1, 2].map((i) => <div key={i} className="h-40 rounded-xl glass border border-border/50 animate-pulse" />)}
        </div>
      )}

      {query.isError && (
        <Card className="glass border-destructive/40">
          <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center gap-4">
            <AlertTriangle className="h-6 w-6 text-destructive shrink-0" />
            <div className="flex-grow">
              <p className="font-semibold">The {source.agency} service did not answer.</p>
              <p className="text-sm text-muted-foreground">No records were loaded for {area.label}. The county service may be busy.</p>
            </div>
            <Button variant="outline" onClick={() => query.refetch()}>Try again</Button>
          </CardContent>
        </Card>
      )}

      {query.isSuccess && list.length === 0 && (
        <Card className="glass border-border/50">
          <CardContent className="p-6 text-sm text-muted-foreground">No parcels in {area.label} meet these filters. Widen the land use or the minimum size.</CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {list.map((opp, index) => (
          <Card key={opp.id} className="glass border-border/50 hover:border-primary/30 transition-colors" data-testid="official-opportunity">
            <CardContent className="p-6">
              <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                <div className="flex-shrink-0 w-20 h-20 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 border border-primary/30 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-gradient-gold">{opp.score}</span>
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Score</span>
                </div>

                <div className="flex-grow min-w-0">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="min-w-0">
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-primary shrink-0" />
                        <span className="truncate">{opp.address}{opp.city ? `, ${opp.city}` : ""}</span>
                      </h3>
                      <p className="text-sm text-muted-foreground">Account {opp.account} · {opp.county} County · {opp.acres.toFixed(2)} acres · {opp.landUse}</p>
                    </div>
                    <Badge variant="outline" className="bg-accent/10 text-accent border-accent/30 shrink-0">#{index + 1}</Badge>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Appraised Value</p>
                      <p className="text-lg font-semibold">{formatMoney(opp.totalValue!)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Land Value</p>
                      <p className="text-lg font-semibold text-primary">{formatMoney(opp.landValue ?? 0)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Value / Acre</p>
                      <p className="text-lg font-semibold text-accent">{opp.valuePerAcre ? formatMoney(opp.valuePerAcre) : "—"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Underutilization</p>
                      <Progress value={opp.score ?? 0} className="h-2" />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-3">
                    {[`Land is ${Math.round(opp.landShare! * 100)}% of value`, opp.classLabel, `Owner: ${opp.owner}`, ...(opp.taxYear ? [`Appraisal year ${opp.taxYear}`] : [])].map((signal) => (
                      <Badge key={signal} variant="outline" className="bg-muted/30 border-border/50 text-xs max-w-full"><Zap className="h-3 w-3 mr-1 text-secondary shrink-0" /><span className="truncate">{signal}</span></Badge>
                    ))}
                  </div>

                  <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                    <div className="flex items-center gap-2 mb-1">
                      <Brain className="h-4 w-4 text-primary" />
                      <span className="text-xs font-medium text-primary uppercase tracking-wide">How this was scored</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{reasoningFor(opp)}</p>
                  </div>
                </div>

                <div className="flex-shrink-0 flex flex-col gap-2">
                  <Button asChild className="btn-premium text-background">
                    <Link to={`/map?lng=${opp.lng.toFixed(6)}&lat=${opp.lat.toFixed(6)}&record=${encodeURIComponent(opp.id)}`}>
                      <span className="relative z-10 flex items-center gap-1">View on map<ChevronRight className="h-4 w-4" /></span>
                    </Link>
                  </Button>
                  {opp.recordUrl && (
                    <Button asChild variant="outline" size="sm" className="border-border/50">
                      <a href={opp.recordUrl} target="_blank" rel="noopener noreferrer">County record<ExternalLink className="h-3 w-3 ml-1" /></a>
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
