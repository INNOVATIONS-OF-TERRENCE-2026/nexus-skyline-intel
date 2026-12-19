/**
 * Investors Page - ownership and opportunity intelligence from the shared dataset
 */

import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Users, TrendingUp, ArrowRight, Briefcase, DollarSign, MapPin, Landmark } from "lucide-react";
import { Layout } from "@/components/Layout";
import { BackButton } from "@/components/BackButton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { PARCELS, formatMoney, ownerPortfolios, rankedOpportunities } from "@/lib/nexus";

const InvestorsPage = () => {
  const portfolios = ownerPortfolios();
  const opportunities = rankedOpportunities().slice(0, 5);
  const totalValue = PARCELS.reduce((s, p) => s + p.totalValue, 0);
  const avgAppreciation = PARCELS.reduce((s, p) => s + p.appreciation1yr, 0) / PARCELS.length;

  const stats = [
    { label: "Tracked Value", value: totalValue / 1e6, prefix: "$", suffix: "M", decimals: 1, icon: DollarSign, tone: "bg-primary/10 text-primary" },
    { label: "Parcels", value: PARCELS.length, decimals: 0, icon: Briefcase, tone: "bg-accent/10 text-accent" },
    { label: "Avg 1-Yr Appreciation", value: avgAppreciation, suffix: "%", decimals: 1, icon: TrendingUp, tone: "bg-secondary/10 text-secondary" },
    { label: "Owner Groups", value: portfolios.length, decimals: 0, icon: Landmark, tone: "bg-plasma/10 text-plasma" },
  ];

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <BackButton />

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            <Users className="h-4 w-4" />
            Investor Dashboard
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Investment Intelligence</h1>
          <p className="text-muted-foreground">Who holds what, and where the land is working hardest</p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label} className="glass border-border/50">
                <CardContent className="p-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-2 ${stat.tone}`}><Icon className="h-5 w-5" /></div>
                  <p className="text-2xl font-bold"><AnimatedCounter value={stat.value} prefix={stat.prefix} suffix={stat.suffix} decimals={stat.decimals} /></p>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mt-1">{stat.label}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card className="glass border-border/50 mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Landmark className="h-5 w-5 text-primary" />Land Banking by Parent Organization</CardTitle>
            <p className="text-sm text-muted-foreground">Holdings rolled up across each group's legal entities. A high land share means value is mostly in the dirt, not the buildings.</p>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border/30">
                    {["Parent organization", "Entities", "Parcels", "Acres", "Total value", "Land share", "Counties"].map((h) => (
                      <th key={h} className="text-left p-3 text-xs uppercase tracking-wide text-muted-foreground font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {portfolios.map((group) => (
                    <tr key={group.parent} className="border-b border-border/20 hover:bg-muted/20 transition-colors align-top" data-testid="portfolio-row">
                      <td className="p-3">
                        <p className="font-medium">{group.parent}</p>
                        <p className="text-xs text-muted-foreground">{group.entities.join(" · ")}</p>
                      </td>
                      <td className="p-3 text-sm">{group.entities.length}</td>
                      <td className="p-3 text-sm">
                        <Link to={`/map?parcels=${group.parcels.map((p) => p.id).join(",")}`} className="text-primary hover:underline">{group.parcels.length} on map</Link>
                      </td>
                      <td className="p-3 text-sm">{group.acres}</td>
                      <td className="p-3 text-sm font-semibold">{formatMoney(group.totalValue)}</td>
                      <td className="p-3 text-sm text-accent">{Math.round(group.avgLandShare * 100)}%</td>
                      <td className="p-3 text-sm text-muted-foreground">{group.counties.join(", ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card className="glass border-border/50 mb-8">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2"><TrendingUp className="h-5 w-5 text-primary" />Top Opportunities</span>
              <Button asChild variant="ghost" size="sm" className="text-primary"><Link to="/builders/opportunities">View All <ArrowRight className="h-4 w-4 ml-1" /></Link></Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {opportunities.map((opp) => (
              <Link key={opp.id} to={`/parcel/${opp.id}`} className="flex items-center justify-between gap-4 p-4 rounded-lg bg-muted/20 border border-border/30 hover:border-primary/30 transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0"><MapPin className="h-5 w-5 text-primary" /></div>
                  <div className="min-w-0">
                    <p className="font-medium truncate">{opp.address}, {opp.city}</p>
                    <p className="text-sm text-muted-foreground">{opp.county} County · {opp.landUse} · {opp.acres} acres</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right">
                    <p className="font-semibold">{formatMoney(opp.totalValue)}</p>
                    <p className="text-sm text-accent">+{opp.appreciation1yr}%</p>
                  </div>
                  <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">{opp.score}</Badge>
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card className="glass-strong border-primary/20 intelligence-ring">
          <CardContent className="p-8 text-center">
            <h3 className="text-xl font-semibold mb-2">Ready for Deeper Analysis?</h3>
            <p className="text-muted-foreground mb-6 max-w-xl mx-auto">Ask a question in plain English and see the matching parcels on the map.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild className="btn-premium text-background">
                <Link to="/ai-console"><span className="relative z-10 flex items-center gap-2">Launch AI Console<ArrowRight className="h-4 w-4" /></span></Link>
              </Button>
              <Button asChild variant="outline" className="border-primary/30 text-primary hover:bg-primary/10">
                <Link to="/map"><MapPin className="h-4 w-4 mr-2" />Explore Map</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default InvestorsPage;
