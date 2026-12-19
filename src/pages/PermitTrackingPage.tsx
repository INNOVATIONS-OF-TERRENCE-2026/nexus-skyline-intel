/**
 * Permit Tracking - filterable permits from the shared dataset
 */

import { motion } from "framer-motion";
import { Link, useSearchParams } from "react-router-dom";
import { FileText, Filter, MapPin, Calendar, DollarSign, Building2, ArrowUpRight, Map } from "lucide-react";
import { Layout } from "@/components/Layout";
import { BackButton } from "@/components/BackButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/LoadingStates";
import { COUNTIES, DATA_AS_OF, PERMITS, daysBeforeAsOf, formatMoney } from "@/lib/nexus";

const statusColors: Record<string, string> = {
  Approved: "bg-accent/20 text-accent border-accent/30",
  Final: "bg-primary/15 text-primary border-primary/30",
  "Under Review": "bg-secondary/20 text-secondary border-secondary/30",
  Pending: "bg-muted text-muted-foreground border-border",
};

const VALUE_OPTIONS = [["0", "Any value"], ["250000", "$250K and up"], ["500000", "$500K and up"], ["1000000", "$1M and up"]];
const WINDOW_OPTIONS = [["366", "All of 2024"], ["30", "Last 30 days"], ["90", "Last 90 days"], ["180", "Last 180 days"]];

const PermitTrackingPage = () => {
  const [params, setParams] = useSearchParams();
  const county = params.get("county") ?? "all";
  const status = params.get("status") ?? "all";
  const minValue = params.get("min") ?? "0";
  const windowDays = params.get("days") ?? "366";
  const search = params.get("q") ?? "";
  const setParam = (key: string, value: string, fallback: string) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value === fallback) next.delete(key);
      else next.set(key, value);
      return next;
    }, { replace: true });

  const filtered = PERMITS.filter((p) => county === "all" || p.county === county)
    .filter((p) => status === "all" || p.status === status)
    .filter((p) => p.value >= Number(minValue))
    .filter((p) => daysBeforeAsOf(p.date) <= Number(windowDays))
    .filter((p) => `${p.address} ${p.id} ${p.parcelId} ${p.type}`.toLowerCase().includes(search.toLowerCase()));

  const totalValue = filtered.reduce((sum, p) => sum + p.value, 0);
  const parcelIds = [...new Set(filtered.map((p) => p.parcelId))];

  const stats = [
    { icon: FileText, label: "Permits", value: String(filtered.length), tone: "text-gradient-gold" },
    { icon: DollarSign, label: "Total Value", value: formatMoney(totalValue), tone: "" },
    { icon: Building2, label: "Approved or Final", value: String(filtered.filter((p) => p.status === "Approved" || p.status === "Final").length), tone: "text-accent" },
    { icon: Calendar, label: "Last 90 Days", value: String(filtered.filter((p) => daysBeforeAsOf(p.date) <= 90).length), tone: "" },
  ];

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <BackButton />

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 text-secondary text-sm font-medium mb-4">
            <FileText className="h-4 w-4" />
            Permit Intelligence
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Permit Tracking</h1>
          <p className="text-muted-foreground">Sample permits across Dallas, Harris and Travis counties · as of {DATA_AS_OF}</p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {stats.map(({ icon: Icon, label, value, tone }) => (
            <Card key={label} className="glass border-border/50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-1"><Icon className="h-4 w-4" /><span className="text-xs uppercase tracking-wide">{label}</span></div>
                <p className={`text-2xl font-bold ${tone}`}>{value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 mb-6">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={county} onValueChange={(v) => setParam("county", v, "all")}>
            <SelectTrigger className="w-36 glass border-border/50" aria-label="County"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Counties</SelectItem>
              {COUNTIES.map((c) => <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={(v) => setParam("status", v, "all")}>
            <SelectTrigger className="w-36 glass border-border/50" aria-label="Status"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any status</SelectItem>
              {Object.keys(statusColors).map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={minValue} onValueChange={(v) => setParam("min", v, "0")}>
            <SelectTrigger className="w-40 glass border-border/50" aria-label="Minimum value"><SelectValue /></SelectTrigger>
            <SelectContent>{VALUE_OPTIONS.map(([v, label]) => <SelectItem key={v} value={v}>{label}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={windowDays} onValueChange={(v) => setParam("days", v, "366")}>
            <SelectTrigger className="w-40 glass border-border/50" aria-label="Date range"><SelectValue /></SelectTrigger>
            <SelectContent>{WINDOW_OPTIONS.map(([v, label]) => <SelectItem key={v} value={v}>{label}</SelectItem>)}</SelectContent>
          </Select>
          <Input aria-label="Search permits" placeholder="Search permits..." value={search} onChange={(e) => setParam("q", e.target.value, "")} className="w-56 glass border-border/50" />
          {parcelIds.length > 0 && (
            <Button asChild variant="outline" size="sm" className="border-primary/30 text-primary hover:bg-primary/10">
              <Link to={`/map?parcels=${parcelIds.join(",")}`}><Map className="h-4 w-4 mr-1" />Show on map</Link>
            </Button>
          )}
        </div>

        {filtered.length === 0 ? (
          <EmptyState message="No permits match your filters" />
        ) : (
          <Card className="glass border-border/50 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border/50">
                    {["Permit ID", "Type", "Address", "County", "Value", "Status", "Date", ""].map((h) => (
                      <th key={h} className="text-left p-4 text-xs uppercase tracking-wide text-muted-foreground font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((permit) => (
                    <tr key={permit.id} className="border-b border-border/30 hover:bg-muted/30 transition-colors">
                      <td className="p-4 font-mono text-sm text-primary whitespace-nowrap">{permit.id}</td>
                      <td className="p-4 text-sm">{permit.type}</td>
                      <td className="p-4 text-sm"><span className="flex items-center gap-2"><MapPin className="h-3 w-3 text-muted-foreground shrink-0" />{permit.address}</span></td>
                      <td className="p-4 text-sm text-muted-foreground">{permit.county}</td>
                      <td className="p-4 text-sm font-medium">${permit.value.toLocaleString()}</td>
                      <td className="p-4"><Badge variant="outline" className={statusColors[permit.status]}>{permit.status}</Badge></td>
                      <td className="p-4 text-sm text-muted-foreground whitespace-nowrap">{permit.date}</td>
                      <td className="p-4">
                        <Button asChild variant="ghost" size="sm" className="text-primary hover:text-primary/80">
                          <Link to={`/parcel/${permit.parcelId}`} aria-label={`Open parcel ${permit.parcelId}`}><ArrowUpRight className="h-4 w-4" /></Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default PermitTrackingPage;
