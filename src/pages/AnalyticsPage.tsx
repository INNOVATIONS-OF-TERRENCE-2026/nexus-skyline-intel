/**
 * Analytics Page - market figures computed from the shared dataset
 */

import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { BarChart3, TrendingUp, DollarSign, FileText, MapPin, ArrowRight } from "lucide-react";
import { Layout } from "@/components/Layout";
import { BackButton } from "@/components/BackButton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { DATA_AS_OF, PARCELS, PERMITS, countySummaries, formatMoney, median } from "@/lib/nexus";

const AnalyticsPage = () => {
  const counties = countySummaries().sort((a, b) => b.avgAppreciation - a.avgAppreciation);
  const years = [2020, 2021, 2022, 2023, 2024].map((year) => ({
    year,
    total: PARCELS.reduce((s, p) => s + p.history.find((h) => h.year === year)!.totalValue, 0),
  }));
  const peak = Math.max(...years.map((y) => y.total));
  const totalValue = years[4].total;
  const landUses = [...new Set(PARCELS.map((p) => p.landUse))]
    .map((use) => ({ use, value: PARCELS.filter((p) => p.landUse === use).reduce((s, p) => s + p.totalValue, 0) }))
    .sort((a, b) => b.value - a.value);
  const maxPermits = Math.max(...counties.map((c) => c.permits));

  const stats = [
    { title: "Median Value per Acre", value: Math.round(median(PARCELS.map((p) => p.valuePerAcre))), prefix: "$", icon: DollarSign },
    { title: "Permits in 2024", value: PERMITS.length, icon: FileText },
    { title: "Portfolio Growth Since 2020", value: Math.round((totalValue / years[0].total - 1) * 1000) / 10, suffix: "%", decimals: 1, icon: TrendingUp },
    { title: "Counties with Data", value: counties.length, icon: MapPin },
  ];

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <BackButton />

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            <BarChart3 className="h-4 w-4" />
            Market Analytics
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Texas Market Intelligence</h1>
          <p className="text-muted-foreground">{PARCELS.length} sample parcels across Dallas, Harris and Travis counties · as of {DATA_AS_OF}</p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title} className="glass border-border/50">
                <CardContent className="p-6">
                  <div className="p-2 rounded-lg bg-primary/10 w-fit mb-4"><Icon className="h-5 w-5 text-primary" /></div>
                  <p className="text-2xl font-bold"><AnimatedCounter value={stat.value} prefix={stat.prefix} suffix={stat.suffix} decimals={stat.decimals} /></p>
                  <p className="text-sm text-muted-foreground mt-1">{stat.title}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <Card className="glass border-border/50 lg:col-span-2">
            <CardHeader><CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5 text-primary" />Total Assessed Value by Year</CardTitle></CardHeader>
            <CardContent>
              <div className="h-64 flex items-end gap-4 px-2 rounded-lg border border-border/30 bg-muted/10 pt-6">
                {years.map((y, i) => (
                  <div key={y.year} className="flex-1 h-full flex flex-col items-center justify-end gap-2">
                    <span className="text-xs font-mono text-primary">{formatMoney(y.total)}</span>
                    <motion.div
                      className="w-full max-w-16 bg-gradient-to-t from-primary to-secondary rounded-t"
                      initial={{ height: 0 }}
                      animate={{ height: `${(y.total / peak) * 75}%` }}
                      transition={{ delay: 0.2 + i * 0.08, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    />
                    <span className="text-xs text-muted-foreground pb-2">{y.year}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="glass border-border/50">
            <CardHeader><CardTitle>Value by Land Use</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {landUses.map((item) => (
                <div key={item.use}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm">{item.use}</span>
                    <span className="text-sm font-semibold text-primary">{formatMoney(item.value)}</span>
                  </div>
                  <Progress value={(item.value / totalValue) * 100} className="h-2" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card className="glass border-border/50 mb-8">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Counties by Appreciation</span>
              <Button asChild variant="ghost" size="sm" className="text-primary"><Link to="/map">View Map <ArrowRight className="h-4 w-4 ml-1" /></Link></Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border/30">
                    {["Rank", "County", "Avg appreciation", "Parcels", "Total value", "Median value / acre", "Permits"].map((h) => (
                      <th key={h} className="text-left p-3 text-xs uppercase tracking-wide text-muted-foreground font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {counties.map((county, index) => (
                    <tr key={county.county} className="border-b border-border/20 hover:bg-muted/20 transition-colors" data-testid="county-row">
                      <td className="p-3"><Badge variant="outline" className={index === 0 ? "bg-primary/10 text-primary border-primary/30" : ""}>{index + 1}</Badge></td>
                      <td className="p-3 font-medium">{county.county}</td>
                      <td className="p-3"><span className="text-accent font-semibold">+{county.avgAppreciation}%</span></td>
                      <td className="p-3 text-muted-foreground">{county.parcels}</td>
                      <td className="p-3 font-medium">{formatMoney(county.totalValue)}</td>
                      <td className="p-3">{formatMoney(county.medianValuePerAcre)}</td>
                      <td className="p-3 w-40">
                        <div className="flex items-center gap-2">
                          <span className="text-sm w-6">{county.permits}</span>
                          <Progress value={(county.permits / maxPermits) * 100} className="h-2" />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card className="glass border-border/50">
          <CardHeader><CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5 text-secondary" />Permit Activity by County</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {counties.map((county) => (
                <Link key={county.county} to={`/builders/permits?county=${county.county}`} className="p-4 rounded-lg bg-muted/20 border border-border/30 text-center hover:border-secondary/30 transition-colors">
                  <p className="text-xl font-bold text-secondary"><AnimatedCounter value={county.permits} /></p>
                  <p className="text-sm font-medium">{county.county}</p>
                  <p className="text-xs text-muted-foreground mt-1">{formatMoney(county.permitValue)} permitted in 2024</p>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default AnalyticsPage;
