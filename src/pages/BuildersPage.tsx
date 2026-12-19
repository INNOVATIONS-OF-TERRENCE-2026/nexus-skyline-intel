/**
 * Builders Dashboard
 * Development intelligence hub with links to permits, zoning, opportunities
 */

import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Building2, FileText, Layers, Target, TrendingUp, Map, ArrowRight, Zap } from "lucide-react";
import { Layout } from "@/components/Layout";
import { BackButton } from "@/components/BackButton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { staggerContainer, staggerChild } from "@/lib/motion";
import { COUNTIES, PARCELS, PERMITS, ZONING_RULES, formatMoney } from "@/lib/nexus";

const avgPermitValue = PERMITS.reduce((sum, p) => sum + p.value, 0) / PERMITS.length;

const stats = [
  { label: "Permits in 2024", value: String(PERMITS.length), change: "Sample data", icon: FileText },
  { label: "Avg Permit Value", value: formatMoney(avgPermitValue), change: "2024", icon: TrendingUp },
  { label: "Counties with Data", value: String(COUNTIES.length), change: "Dallas · Harris · Travis", icon: Map },
  { label: "Parcels Scored", value: String(PARCELS.length), change: "Ranked", icon: Target },
];

const tools = [
  {
    title: "Permit Tracking",
    description: "Filter permits by county, status, value and date, then open the parcel behind each one.",
    icon: FileText,
    href: "/builders/permits",
    color: "secondary",
    stats: `${PERMITS.length} permits tracked`,
  },
  {
    title: "Zoning Analysis",
    description: "See what each parcel's zoning allows: height, setbacks, floor area and homes.",
    icon: Layers,
    href: "/builders/zoning",
    color: "accent",
    stats: `${Object.keys(ZONING_RULES).length} zoning districts`,
  },
  {
    title: "Opportunity Finder",
    description: "Parcels ranked by how much of their value sits in the land and how fast permits are moving nearby.",
    icon: Target,
    href: "/builders/opportunities",
    color: "primary",
    stats: `${PARCELS.length} parcels scored`,
  },
];

const BuildersPage = () => {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <BackButton />

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 text-secondary text-sm font-medium mb-4">
            <Building2 className="h-4 w-4" />
            Builder & Developer View
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Development Intelligence</h1>
          <p className="text-muted-foreground">Permit tracking, zoning analysis, and AI-powered opportunity discovery</p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <motion.div key={stat.label} variants={staggerChild}>
                <Card className="glass border-border/50">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <Icon className="h-5 w-5 text-primary" />
                      <Badge variant="outline" className="bg-accent/10 text-accent border-accent/30 text-xs">
                        {stat.change}
                      </Badge>
                    </div>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">{stat.label}</p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Tools Grid */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Zap className="h-5 w-5 text-secondary" />
            Intelligence Tools
          </h2>
        </motion.div>

        <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid md:grid-cols-3 gap-6">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <motion.div key={tool.title} variants={staggerChild}>
                <Link to={tool.href}>
                  <Card className="glass border-border/50 h-full hover:border-primary/30 hover:glow-gold transition-all group cursor-pointer">
                    <CardHeader>
                      <div className={`w-12 h-12 rounded-xl bg-${tool.color}/10 border border-${tool.color}/20 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform`}>
                        <Icon className={`h-6 w-6 text-${tool.color}`} />
                      </div>
                      <CardTitle className="flex items-center justify-between">
                        {tool.title}
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-4">{tool.description}</p>
                      <Badge variant="outline" className="bg-muted/30 border-border/50 text-xs">
                        {tool.stats}
                      </Badge>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Quick Actions */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mt-12">
          <Card className="glass-strong border-primary/20 intelligence-ring">
            <CardContent className="p-8 text-center">
              <h3 className="text-xl font-semibold mb-2">Need Custom Analysis?</h3>
              <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
                Use our AI Console to ask natural language questions about development opportunities, permits, and zoning across Texas.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/ai-console">
                  <Button className="btn-premium text-background">
                    <span className="relative z-10 flex items-center gap-2">
                      Launch AI Console
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </Button>
                </Link>
                <Link to="/map">
                  <Button variant="outline" className="border-primary/30 text-primary hover:bg-primary/10">
                    <Map className="h-4 w-4 mr-2" />
                    View on Map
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

export default BuildersPage;
