import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Building2, DollarSign, FileText, TrendingUp, MapPin, Calendar, User, Layers, Droplets, Sparkles, Download, Ruler, Target } from "lucide-react";
import { Layout } from "@/components/Layout";
import { BackButton } from "@/components/BackButton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EnvelopeDiagram } from "@/components/EnvelopeDiagram";
import { PARCELS, ZONING_RULES, buildableEnvelope, formatMoney, getParcel } from "@/lib/nexus";
import { buildDossierHtml, parcelNarrative } from "@/lib/dossier";
import { downloadBlob } from "@/lib/download";

const Row = ({ label, value, tone = "" }: { label: React.ReactNode; value: React.ReactNode; tone?: string }) => (
  <div className="flex justify-between gap-4 py-2 border-b border-border/30">
    <span className="text-muted-foreground flex items-center gap-2">{label}</span>
    <span className={`text-right ${tone}`}>{value}</span>
  </div>
);

const ParcelDetailPage = () => {
  const { parcelId } = useParams();
  const parcel = getParcel(parcelId);

  if (!parcel) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-8">
          <BackButton />
          <div className="min-h-[50vh] flex flex-col items-center justify-center text-center">
            <MapPin className="h-10 w-10 text-primary/50 mb-4" />
            <h1 className="text-2xl font-bold mb-2">Parcel not found</h1>
            <p className="text-muted-foreground mb-6">No parcel with the ID "{parcelId}" is in the current dataset of {PARCELS.length} sample parcels.</p>
            <Button asChild className="btn-premium text-background"><Link to="/map">Open the map</Link></Button>
          </div>
        </div>
      </Layout>
    );
  }

  const rule = ZONING_RULES[parcel.zoning];
  const envelope = rule ? buildableEnvelope(parcel.acres, rule) : null;
  const sameOwner = PARCELS.filter((p) => p.owner.parent === parcel.owner.parent && p.id !== parcel.id);

  const exportDossier = () =>
    downloadBlob(new Blob([buildDossierHtml(parcel)], { type: "text/html;charset=utf-8" }), `nexus-dossier-${parcel.id}.html`);

  const stats = [
    { icon: DollarSign, label: "Total Value", value: `$${parcel.totalValue.toLocaleString()}`, note: "2024 assessment", tone: "text-primary" },
    { icon: Building2, label: "Land Area", value: `${parcel.acres} acres`, note: `${Math.round(parcel.acres * 43560).toLocaleString()} sq ft`, tone: "" },
    { icon: TrendingUp, label: "4-Year Appreciation", value: `+${parcel.appreciation4yr}%`, note: "Since 2020", tone: "text-accent" },
    { icon: Target, label: "Underutilization", value: `${parcel.score} / 100`, note: `Land is ${Math.round(parcel.landShare * 100)}% of value`, tone: "text-primary" },
  ];

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <BackButton />

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-3">
                <MapPin className="h-3 w-3" />
                {parcel.id}
              </div>
              <h1 className="text-2xl md:text-3xl font-bold mb-2">{parcel.address}</h1>
              <p className="text-muted-foreground">{parcel.city}, TX {parcel.zip} · {parcel.county} County</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button asChild variant="outline" className="border-primary/30 text-primary">
                <Link to={`/map?parcel=${parcel.id}`}><MapPin className="h-4 w-4 mr-2" />View on Map</Link>
              </Button>
              <Button onClick={exportDossier} className="btn-premium text-primary-foreground">
                <Download className="h-4 w-4 mr-2" />Export Dossier
              </Button>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {stats.map(({ icon: Icon, label, value, note, tone }) => (
            <Card key={label} className="bg-card/50 border-border/50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1"><Icon className="h-3 w-3" />{label}</div>
                <p className={`text-xl font-bold ${tone}`}>{value}</p>
                <p className="text-xs text-muted-foreground">{note}</p>
              </CardContent>
            </Card>
          ))}
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-primary/5 border-primary/20">
              <CardHeader><CardTitle className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-primary" />Assessment</CardTitle></CardHeader>
              <CardContent><p className="text-sm leading-relaxed text-muted-foreground">{parcelNarrative(parcel)}</p></CardContent>
            </Card>

            <Card className="bg-card/50 border-border/50">
              <CardHeader><CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5 text-primary" />Property Details</CardTitle></CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 gap-x-8 text-sm">
                  <div>
                    <Row label={<><Layers className="h-4 w-4" />Land Use</>} value={parcel.landUse} />
                    <Row label="Zoning" value={`${parcel.zoning}${rule ? ` · ${rule.name}` : ""}`} />
                    <Row label={<><Droplets className="h-4 w-4" />Flood Risk</>} value={parcel.floodRisk} />
                    <Row label="Value per Acre" value={`$${parcel.valuePerAcre.toLocaleString()}`} />
                  </div>
                  <div>
                    <Row label="County FIPS" value={parcel.countyFips} />
                    <Row label="Opportunity Zone" value={parcel.opportunityZone ? "Yes" : "No"} tone={parcel.opportunityZone ? "text-accent" : ""} />
                    <Row label="Land Value" value={`$${parcel.landValue.toLocaleString()}`} />
                    <Row label="Improvements" value={`$${parcel.improvementValue.toLocaleString()}`} />
                  </div>
                </div>
              </CardContent>
            </Card>

            {rule && envelope && (
              <Card className="bg-card/50 border-border/50">
                <CardHeader><CardTitle className="flex items-center gap-2"><Ruler className="h-5 w-5 text-accent" />What Can Be Built</CardTitle></CardHeader>
                <CardContent className="grid sm:grid-cols-[auto,1fr] gap-6 items-center">
                  <EnvelopeDiagram rule={rule} envelope={envelope} />
                  <div className="text-sm">
                    <Row label="Maximum floor area" value={`${Math.round(envelope.maxFloorAreaSqft).toLocaleString()} sq ft`} tone="text-primary font-semibold" />
                    <Row label="Limited by" value={envelope.limitedBy} />
                    <Row label="Height" value={`${rule.maxHeightFt} ft · ${envelope.floors} floors`} />
                    <Row label="Floor area ratio" value={rule.far} />
                    {envelope.maxUnits !== null && <Row label="Homes allowed" value={envelope.maxUnits.toLocaleString()} />}
                    <Row label="Land cost per buildable sq ft" value={`$${(parcel.landValue / envelope.maxFloorAreaSqft).toFixed(2)}`} />
                    <div className="flex flex-wrap gap-2 pt-3">
                      {rule.uses.map((use) => <Badge key={use} variant="outline" className="bg-muted/30 border-border/50 text-xs">{use}</Badge>)}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card className="bg-card/50 border-border/50">
              <CardHeader><CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5 text-accent" />Valuation History</CardTitle></CardHeader>
              <CardContent>
                {parcel.history.map((v, i) => (
                  <div key={v.year} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                    <span className="text-muted-foreground">{v.year}</span>
                    <div className="flex items-center gap-4">
                      <span className="font-semibold">${v.totalValue.toLocaleString()}</span>
                      <span className="text-xs text-accent w-14 text-right">
                        {i < parcel.history.length - 1 ? `+${((v.totalValue / parcel.history[i + 1].totalValue - 1) * 100).toFixed(1)}%` : ""}
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-card/50 border-border/50">
              <CardHeader><CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5 text-secondary" />Building Permits</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {parcel.permits.length === 0 && (
                  <p className="text-sm text-muted-foreground">No permits on this parcel in 2024. {parcel.nearbyPermits} were issued within 3 km.</p>
                )}
                {parcel.permits.map((permit) => (
                  <div key={permit.id} className="p-4 rounded-lg bg-muted/20 border border-border/30">
                    <div className="flex items-start justify-between mb-2">
                      <p className="font-medium">{permit.type}</p>
                      <span className={`text-xs px-2 py-1 rounded ${permit.status === "Final" || permit.status === "Approved" ? "bg-accent/10 text-accent" : "bg-secondary/10 text-secondary"}`}>{permit.status}</span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="font-mono">{permit.id}</span><span>{permit.date}</span><span>${permit.value.toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="bg-card/50 border-border/50">
              <CardHeader><CardTitle className="flex items-center gap-2"><User className="h-5 w-5 text-primary" />Owner Information</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div><p className="text-sm text-muted-foreground">Owner Name</p><p className="font-medium">{parcel.owner.name}</p></div>
                <div><p className="text-sm text-muted-foreground">Entity Type</p><p>{parcel.owner.entityType}</p></div>
                <div><p className="text-sm text-muted-foreground">Parent Organization</p><p>{parcel.owner.parent}</p></div>
                <div className="flex items-center gap-2 pt-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Acquired {parcel.acquiredOn.slice(0, 7)} for {formatMoney(parcel.salePrice)}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/50 border-border/50">
              <CardHeader><CardTitle className="text-base">Also held by {parcel.owner.parent}</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {sameOwner.length === 0 && <p className="text-sm text-muted-foreground">No other parcels in the dataset.</p>}
                {sameOwner.map((p) => (
                  <Link key={p.id} to={`/parcel/${p.id}`} className="flex items-center justify-between gap-3 p-2 rounded-lg bg-muted/20 hover:bg-primary/5 transition-colors text-sm">
                    <span className="min-w-0 truncate"><span className="font-mono text-xs text-primary mr-2">{p.id}</span>{p.address}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{formatMoney(p.totalValue)}</span>
                  </Link>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ParcelDetailPage;
