/**
 * Analytics Page - Market Intelligence Dashboard
 */

import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { BarChart3, TrendingUp, TrendingDown, DollarSign, Building2, FileText, MapPin, ArrowRight } from "lucide-react";
import { Layout } from "@/components/Layout";
import { BackButton } from "@/components/BackButton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { staggerContainer, staggerChild } from "@/lib/motion";
import { AnimatedCounter } from "@/components/AnimatedCounter";

const stats = [
  { title: "Median Price/Acre", value: 45200, prefix: "$", change: "+12.4%", trend: "up", icon: DollarSign },
  { title: "Active Permits", value: 24851, change: "+8.2%", trend: "up", icon: FileText },
  { title: "Avg Days on Market", value: 34, change: "-5.1%", trend: "down", icon: Building2 },
  { title: "Counties Tracked", value: 254, change: "100%", trend: "neutral", icon: MapPin },
];

const topCounties = [
  { name: "Travis", appreciation: 18.4, permits: 3240, volume: "$2.4B", progress: 95 },
  { name: "Harris", appreciation: 12.1, permits: 8920, volume: "$5.1B", progress: 78 },
  { name: "Dallas", appreciation: 14.7, permits: 6180, volume: "$4.2B", progress: 85 },
  { name: "Bexar", appreciation: 11.2, permits: 2890, volume: "$1.8B", progress: 72 },
  { name: "Tarrant", appreciation: 13.8, permits: 4120, volume: "$2.9B", progress: 80 },
];

const marketTrends = [
  { metric: "Commercial", value: 82, trend: "up" },
  { metric: "Residential", value: 74, trend: "up" },
  { metric: "Industrial", value: 91, trend: "up" },
  { metric: "Land", value: 68, trend: "stable" },
];

const AnalyticsPage = () => {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <BackButton />

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            <BarChart3 className="h-4 w-4" />
            Market Analytics
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Texas Market Intelligence</h1>
          <p className="text-muted-foreground">Real-time analytics across all 254 counties</p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <motion.div key={stat.title} variants={staggerChild}>
                <Card className="glass border-border/50 hover:border-primary/30 transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div className={`flex items-center gap-1 text-sm font-medium ${stat.trend === "up" ? "text-accent" : stat.trend === "down" ? "text-destructive" : "text-muted-foreground"}`}>
                        {stat.trend === "up" && <TrendingUp className="h-4 w-4" />}
                        {stat.trend === "down" && <TrendingDown className="h-4 w-4" />}
                        {stat.change}
                      </div>
                    </div>
                    <p className="text-2xl font-bold">
                      <AnimatedCounter value={stat.value} prefix={stat.prefix} />
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">{stat.title}</p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Charts Section */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Main Chart */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="lg:col-span-2">
            <Card className="glass border-border/50 h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Statewide Appreciation Trend
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center relative overflow-hidden rounded-lg border border-border/30 bg-muted/10">
                  <div className="absolute inset-0 gradient-mesh opacity-20" />
                  {/* Simulated chart bars */}
                  <div className="flex items-end gap-2 h-40 px-4 z-10">
                    {[45, 52, 48, 61, 55, 72, 68, 78, 82, 76, 88, 94].map((h, i) => (
                      <motion.div
                        key={i}
                        className="w-6 bg-gradient-to-t from-primary to-secondary rounded-t"
                        initial={{ height: 0 }}
                        animate={{ height: `${h}%` }}
                        transition={{ delay: 0.5 + i * 0.05, duration: 0.4 }}
                      />
                    ))}
                  </div>
                  <div className="absolute bottom-4 left-4 text-xs text-muted-foreground">
                    Jan - Dec 2024
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Market Trends */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className="glass border-border/50 h-full">
              <CardHeader>
                <CardTitle>Market Strength Index</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {marketTrends.map((trend) => (
                  <div key={trend.metric}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm">{trend.metric}</span>
                      <span className="text-sm font-semibold text-primary">{trend.value}%</span>
                    </div>
                    <Progress value={trend.value} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Top Counties */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mb-8">
          <Card className="glass border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Top Performing Counties</span>
                <Link to="/map">
                  <Button variant="ghost" size="sm" className="text-primary">View Map <ArrowRight className="h-4 w-4 ml-1" /></Button>
                </Link>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border/30">
                      <th className="text-left p-3 text-xs uppercase tracking-wide text-muted-foreground font-medium">Rank</th>
                      <th className="text-left p-3 text-xs uppercase tracking-wide text-muted-foreground font-medium">County</th>
                      <th className="text-left p-3 text-xs uppercase tracking-wide text-muted-foreground font-medium">Appreciation</th>
                      <th className="text-left p-3 text-xs uppercase tracking-wide text-muted-foreground font-medium">Permits</th>
                      <th className="text-left p-3 text-xs uppercase tracking-wide text-muted-foreground font-medium">Volume</th>
                      <th className="text-left p-3 text-xs uppercase tracking-wide text-muted-foreground font-medium">Strength</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topCounties.map((county, index) => (
                      <motion.tr 
                        key={county.name} 
                        initial={{ opacity: 0, x: -10 }} 
                        animate={{ opacity: 1, x: 0 }} 
                        transition={{ delay: 0.4 + index * 0.05 }}
                        className="border-b border-border/20 hover:bg-muted/20 transition-colors"
                      >
                        <td className="p-3">
                          <Badge variant="outline" className={index === 0 ? "bg-primary/10 text-primary border-primary/30" : ""}>{index + 1}</Badge>
                        </td>
                        <td className="p-3 font-medium">{county.name}</td>
                        <td className="p-3">
                          <span className="text-accent font-semibold">+{county.appreciation}%</span>
                        </td>
                        <td className="p-3 text-muted-foreground">{county.permits.toLocaleString()}</td>
                        <td className="p-3 font-medium">{county.volume}</td>
                        <td className="p-3 w-32">
                          <Progress value={county.progress} className="h-2" />
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Permit Velocity */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="glass border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-secondary" />
                Permit Velocity by Region
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {topCounties.map((county, i) => (
                  <motion.div
                    key={county.name}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 + i * 0.1 }}
                    className="p-4 rounded-lg bg-muted/20 border border-border/30 text-center hover:border-secondary/30 transition-all"
                  >
                    <p className="text-xl font-bold text-secondary">
                      <AnimatedCounter value={county.permits} />
                    </p>
                    <p className="text-sm font-medium">{county.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">permits/90 days</p>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
};

export default AnalyticsPage;
