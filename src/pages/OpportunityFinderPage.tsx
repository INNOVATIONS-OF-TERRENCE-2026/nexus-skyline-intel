/**
 * Opportunity Finder - parcels ranked by the underutilization index
 */

import { motion } from "framer-motion";
import { Link, useSearchParams } from "react-router-dom";
import { Target, MapPin, Zap, ChevronRight, Brain, Filter, Map } from "lucide-react";
import { Layout } from "@/components/Layout";
import { BackButton } from "@/components/BackButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { OfficialOpportunities } from "@/components/OfficialOpportunities";
import { COUNTIES, Parcel, ZONING_RULES, buildableEnvelope, formatMoney, rankedOpportunities } from "@/lib/nexus";

const floorArea = (p: Parcel) => buildableEnvelope(p.acres, ZONING_RULES[p.zoning]).maxFloorAreaSqft;
const landPerSqft = (p: Parcel) => p.landValue / floorArea(p);

const signalsFor = (p: Parcel): string[] => [
  `Land is ${Math.round(p.landShare * 100)}% of value`,
  `${p.nearbyPermits} permits within 3 km`,
  ...(p.opportunityZone ? ["Opportunity zone"] : []),
  ...(p.floodRisk !== "Minimal" ? [`${p.floodRisk} flood risk`] : []),
];

const reasoningFor = (p: Parcel): string =>
  `Land carries ${Math.round(p.landShare * 100)}% of the ${formatMoney(p.totalValue)} value, and ${p.nearbyPermits} nearby permits lift the velocity factor to ${p.velocityFactor.toFixed(2)}: ${p.landShare.toFixed(2)} × ${p.velocityFactor.toFixed(2)} = ${p.underutilization.toFixed(2)}. ${p.zoning} zoning allows ${Math.round(floorArea(p)).toLocaleString()} sq ft, so the land costs $${landPerSqft(p).toFixed(2)} per buildable sq ft.`;

const OpportunityFinderPage = () => {
  const [params, setParams] = useSearchParams();
  const demo = params.get("source") === "demo";
  const county = COUNTIES.some((c) => c.name === params.get("county")) ? params.get("county")! : "all";
  const sortBy = params.get("sort") ?? "score";
  const setParam = (key: string, value: string, fallback: string) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value === fallback) next.delete(key);
      else next.set(key, value);
      return next;
    }, { replace: true });

  const list = rankedOpportunities()
    .filter((p) => county === "all" || p.county === county)
    .sort((a, b) => {
      if (sortBy === "land") return landPerSqft(a) - landPerSqft(b);
      if (sortBy === "permits") return b.nearbyPermits - a.nearbyPermits;
      return 0;
    });

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <BackButton />

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            <Target className="h-4 w-4" />
            Ranked Discovery
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Opportunity Finder</h1>
          <p className="text-muted-foreground max-w-2xl">
            {demo
              ? "Demo parcels scored by underutilization: the share of value sitting in the land, multiplied by how fast permits are being pulled nearby."
              : "Official county appraisal records, read live and ranked by underutilization: the share of appraised value sitting in the land."}
          </p>
          <div className="mt-5 inline-flex rounded-lg border border-border/50 p-1 glass" role="group" aria-label="Data source">
            {[["official", "Official county records"], ["demo", "Demo parcels"]].map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={demo === (id === "demo")}
                onClick={() => setParams(id === "demo" ? { source: "demo" } : {}, { replace: true })}
                className={`rounded-md px-3 py-1.5 text-sm transition-colors ${demo === (id === "demo") ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </motion.div>

        {!demo && <OfficialOpportunities />}

        {demo && <>
        <div className="flex flex-wrap items-center gap-4 mb-8">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select value={county} onValueChange={(v) => setParam("county", v, "all")}>
              <SelectTrigger className="w-40 glass border-border/50" aria-label="County"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Counties</SelectItem>
                {COUNTIES.map((c) => <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <Select value={sortBy} onValueChange={(v) => setParam("sort", v, "score")}>
            <SelectTrigger className="w-56 glass border-border/50" aria-label="Sort by"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="score">Underutilization score</SelectItem>
              <SelectItem value="land">Cheapest land per buildable sq ft</SelectItem>
              <SelectItem value="permits">Most nearby permits</SelectItem>
            </SelectContent>
          </Select>
          <Button asChild variant="outline" size="sm" className="border-primary/30 text-primary hover:bg-primary/10">
            <Link to={`/map?color=score&parcels=${list.slice(0, 10).map((p) => p.id).join(",")}`}><Map className="h-4 w-4 mr-1" />Top 10 on map</Link>
          </Button>
          <span className="text-sm text-muted-foreground">{list.length} parcels</span>
        </div>

        <div className="space-y-4">
          {list.map((opp, index) => (
            <motion.div key={opp.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: Math.min(index, 8) * 0.04 }} data-testid="opportunity">
              <Card className="glass border-border/50 hover:border-primary/30 transition-colors">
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
                            <span className="truncate">{opp.address}, {opp.city}</span>
                          </h3>
                          <p className="text-sm text-muted-foreground">{opp.id} · {opp.county} County · {opp.acres} acres · {opp.zoning} {opp.landUse}</p>
                        </div>
                        <Badge variant="outline" className="bg-accent/10 text-accent border-accent/30 shrink-0">#{index + 1}</Badge>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div>
                          <p className="text-xs text-muted-foreground uppercase tracking-wide">Market Value</p>
                          <p className="text-lg font-semibold">{formatMoney(opp.totalValue)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground uppercase tracking-wide">Max Floor Area</p>
                          <p className="text-lg font-semibold text-accent">{Math.round(floorArea(opp)).toLocaleString()} sf</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground uppercase tracking-wide">Land / Buildable sf</p>
                          <p className="text-lg font-semibold text-primary">${landPerSqft(opp).toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Underutilization</p>
                          <Progress value={opp.score} className="h-2" />
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 mb-3">
                        {signalsFor(opp).map((signal) => (
                          <Badge key={signal} variant="outline" className="bg-muted/30 border-border/50 text-xs"><Zap className="h-3 w-3 mr-1 text-secondary" />{signal}</Badge>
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

                    <div className="flex-shrink-0">
                      <Button asChild className="btn-premium text-background">
                        <Link to={`/parcel/${opp.id}`}><span className="relative z-10 flex items-center gap-1">View Details<ChevronRight className="h-4 w-4" /></span></Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
        </>}
      </div>
    </Layout>
  );
};

export default OpportunityFinderPage;
