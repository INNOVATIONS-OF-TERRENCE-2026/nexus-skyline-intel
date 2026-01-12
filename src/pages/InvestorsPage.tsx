/**
 * Investors Page - Portfolio Intelligence Dashboard
 */

import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Users, TrendingUp, Eye, Bell, PlusCircle, ArrowRight, Briefcase, DollarSign, MapPin } from "lucide-react";
import { Layout } from "@/components/Layout";
import { BackButton } from "@/components/BackButton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { staggerContainer, staggerChild } from "@/lib/motion";
import { AnimatedCounter } from "@/components/AnimatedCounter";

const portfolioStats = [
  { label: "Total Value", value: 12.4, suffix: "M", prefix: "$", icon: DollarSign, color: "primary" },
  { label: "Properties", value: 23, icon: Briefcase, color: "accent" },
  { label: "Avg ROI", value: 18.4, suffix: "%", icon: TrendingUp, color: "secondary" },
  { label: "Watchlist", value: 47, icon: Eye, color: "plasma" },
];

const opportunities = [
  { county: "Travis", type: "Opportunity Zone", match: 94, value: "$2.4M", appreciation: "+18.4%" },
  { county: "Dallas", type: "Value-Add", match: 89, value: "$1.8M", appreciation: "+14.7%" },
  { county: "Harris", type: "Development", match: 87, value: "$3.2M", appreciation: "+12.1%" },
  { county: "Tarrant", type: "Multi-Family", match: 82, value: "$5.1M", appreciation: "+13.8%" },
];

const watchlistItems = [
  { id: "DAL-001", address: "1234 Commerce St", value: 2400000, change: 5.2 },
  { id: "TRA-002", address: "5678 Congress Ave", value: 1850000, change: 8.1 },
  { id: "HAR-003", address: "910 Post Oak Blvd", value: 4200000, change: 3.4 },
];

const InvestorsPage = () => {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <BackButton />

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            <Users className="h-4 w-4" />
            Investor Dashboard
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Investment Intelligence</h1>
          <p className="text-muted-foreground">Portfolio tracking, opportunity alerts, and market insights</p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {portfolioStats.map((stat) => {
            const Icon = stat.icon;
            return (
              <motion.div key={stat.label} variants={staggerChild}>
                <Card className="glass border-border/50 hover:border-primary/30 transition-all">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className={`w-10 h-10 rounded-lg bg-${stat.color}/10 flex items-center justify-center`}>
                        <Icon className={`h-5 w-5 text-${stat.color}`} />
                      </div>
                    </div>
                    <p className="text-2xl font-bold">
                      <AnimatedCounter value={stat.value} prefix={stat.prefix} suffix={stat.suffix} decimals={stat.suffix === "M" || stat.suffix === "%" ? 1 : 0} />
                    </p>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mt-1">{stat.label}</p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Quick Actions */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Button variant="outline" className="h-auto py-6 flex-col gap-2 border-primary/30 hover:bg-primary/10 hover:border-primary/50">
            <Eye className="h-6 w-6 text-primary" />
            <span>My Watchlist</span>
            <Badge variant="outline" className="mt-1 bg-primary/10 text-primary border-primary/30">47 items</Badge>
          </Button>
          <Button variant="outline" className="h-auto py-6 flex-col gap-2 border-accent/30 hover:bg-accent/10 hover:border-accent/50">
            <Bell className="h-6 w-6 text-accent" />
            <span>Opportunity Alerts</span>
            <Badge variant="outline" className="mt-1 bg-accent/10 text-accent border-accent/30">12 new</Badge>
          </Button>
          <Link to="/builders/opportunities" className="block">
            <Button variant="outline" className="w-full h-auto py-6 flex-col gap-2 border-secondary/30 hover:bg-secondary/10 hover:border-secondary/50">
              <PlusCircle className="h-6 w-6 text-secondary" />
              <span>Find Opportunities</span>
            </Button>
          </Link>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Recent Opportunities */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="lg:col-span-2">
            <Card className="glass border-border/50 h-full">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Top Opportunities
                  </span>
                  <Link to="/builders/opportunities">
                    <Button variant="ghost" size="sm" className="text-primary">View All <ArrowRight className="h-4 w-4 ml-1" /></Button>
                  </Link>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {opportunities.map((opp, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.1 }} className="p-4 rounded-lg bg-muted/20 border border-border/30 hover:border-primary/30 transition-all cursor-pointer">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <MapPin className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{opp.county} County</p>
                          <p className="text-sm text-muted-foreground">{opp.type}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{opp.value}</p>
                        <p className="text-sm text-accent">{opp.appreciation}</p>
                      </div>
                      <div className="ml-4">
                        <div className="w-14 text-center">
                          <p className="text-lg font-bold text-gradient-gold">{opp.match}%</p>
                          <p className="text-[10px] text-muted-foreground uppercase">Match</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </motion.div>

          {/* Watchlist */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className="glass border-border/50 h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5 text-accent" />
                  Watchlist
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {watchlistItems.map((item) => (
                  <div key={item.id} className="p-3 rounded-lg bg-muted/20 border border-border/30">
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="outline" className="font-mono text-xs">{item.id}</Badge>
                      <span className="text-xs text-accent">+{item.change}%</span>
                    </div>
                    <p className="text-sm font-medium truncate">{item.address}</p>
                    <p className="text-sm text-primary font-semibold">${(item.value / 1000000).toFixed(2)}M</p>
                  </div>
                ))}
                <Button variant="outline" className="w-full border-border/50 hover:border-primary/30 mt-2">
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Add to Watchlist
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* CTA */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mt-8">
          <Card className="glass-strong border-primary/20 intelligence-ring">
            <CardContent className="p-8 text-center">
              <h3 className="text-xl font-semibold mb-2">Ready for Deeper Analysis?</h3>
              <p className="text-muted-foreground mb-6 max-w-xl mx-auto">Use AI to find hidden opportunities across Texas real estate.</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/ai-console">
                  <Button className="btn-premium text-background">
                    <span className="relative z-10 flex items-center gap-2">Launch AI Console<ArrowRight className="h-4 w-4" /></span>
                  </Button>
                </Link>
                <Link to="/map">
                  <Button variant="outline" className="border-primary/30 text-primary hover:bg-primary/10">
                    <MapPin className="h-4 w-4 mr-2" />Explore Map
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
};

export default InvestorsPage;
