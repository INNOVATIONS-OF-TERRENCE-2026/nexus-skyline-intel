/**
 * Opportunity Finder Page
 * AI-ranked development opportunities
 */

import { useState } from "react";
import { motion } from "framer-motion";
import { Target, TrendingUp, MapPin, DollarSign, Zap, ChevronRight, Brain, Filter } from "lucide-react";
import { Layout } from "@/components/Layout";
import { BackButton } from "@/components/BackButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { staggerContainer, staggerChild } from "@/lib/motion";

interface Opportunity {
  id: string;
  address: string;
  county: string;
  score: number;
  currentValue: number;
  potentialValue: number;
  acreage: number;
  zoning: string;
  signals: string[];
  reasoning: string;
}

const opportunities: Opportunity[] = [
  {
    id: "OPP-001",
    address: "4500 Industrial Blvd, Dallas",
    county: "Dallas",
    score: 94,
    currentValue: 1200000,
    potentialValue: 4500000,
    acreage: 12.5,
    zoning: "I-1",
    signals: ["High permit velocity", "Infrastructure upgrade", "Rezoning pending"],
    reasoning: "This parcel sits in a high-growth industrial corridor with 340% permit increase YoY. Adjacent properties have been rezoned for mixed-use, suggesting imminent appreciation."
  },
  {
    id: "OPP-002",
    address: "7890 Gateway Dr, Houston",
    county: "Harris",
    score: 89,
    currentValue: 890000,
    potentialValue: 2800000,
    acreage: 8.2,
    zoning: "C-1",
    signals: ["Undervalued", "Transit adjacent", "Growing demographics"],
    reasoning: "Commercial parcel adjacent to new Metro line station. Current assessment 40% below comparable properties. Population growth of 18% projected in 3-mile radius."
  },
  {
    id: "OPP-003",
    address: "2345 Tech Corridor, Austin",
    county: "Travis",
    score: 87,
    currentValue: 2100000,
    potentialValue: 5200000,
    acreage: 5.8,
    zoning: "MU",
    signals: ["Tech expansion zone", "High density allowed", "Near major employer"],
    reasoning: "Mixed-use parcel 0.5 miles from new tech campus. City has approved high-density development incentives. Land cost per unit significantly below market."
  },
  {
    id: "OPP-004",
    address: "1111 Ranch Rd, Fort Worth",
    county: "Tarrant",
    score: 82,
    currentValue: 450000,
    potentialValue: 1800000,
    acreage: 22.0,
    zoning: "AG",
    signals: ["Path of growth", "Annexation likely", "Water access"],
    reasoning: "Agricultural land in direct path of suburban expansion. City annexation expected within 24 months based on council documents. Exceptional water rights included."
  },
  {
    id: "OPP-005",
    address: "6789 Riverwalk, San Antonio",
    county: "Bexar",
    score: 78,
    currentValue: 680000,
    potentialValue: 1500000,
    acreage: 3.1,
    zoning: "R-3",
    signals: ["Multi-family demand", "Low vacancy area", "Utility ready"],
    reasoning: "Multi-family zoned parcel in high-demand rental market. 2.1% vacancy rate in area. All utilities at property line. Entitled for 48 units."
  },
];

const OpportunityFinderPage = () => {
  const [selectedCounty, setSelectedCounty] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("score");

  const filteredOpportunities = opportunities
    .filter(opp => selectedCounty === "all" || opp.county === selectedCounty)
    .sort((a, b) => {
      if (sortBy === "score") return b.score - a.score;
      if (sortBy === "potential") return b.potentialValue - a.potentialValue;
      if (sortBy === "roi") return (b.potentialValue / b.currentValue) - (a.potentialValue / a.currentValue);
      return 0;
    });

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <BackButton />

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            <Target className="h-4 w-4" />
            AI-Powered Discovery
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Opportunity Finder</h1>
          <p className="text-muted-foreground">AI-ranked development opportunities based on market signals</p>
        </motion.div>

        {/* Filters */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex flex-wrap gap-4 mb-8">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select value={selectedCounty} onValueChange={setSelectedCounty}>
              <SelectTrigger className="w-40 glass border-border/50">
                <SelectValue placeholder="County" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Counties</SelectItem>
                <SelectItem value="Dallas">Dallas</SelectItem>
                <SelectItem value="Harris">Harris</SelectItem>
                <SelectItem value="Travis">Travis</SelectItem>
                <SelectItem value="Tarrant">Tarrant</SelectItem>
                <SelectItem value="Bexar">Bexar</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-40 glass border-border/50">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="score">AI Score</SelectItem>
              <SelectItem value="potential">Potential Value</SelectItem>
              <SelectItem value="roi">ROI Potential</SelectItem>
            </SelectContent>
          </Select>
        </motion.div>

        {/* Opportunities Grid */}
        <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-4">
          {filteredOpportunities.map((opp, index) => (
            <motion.div key={opp.id} variants={staggerChild}>
              <Card className="glass border-border/50 hover:border-primary/30 transition-all hover:glow-gold">
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                    {/* Score */}
                    <div className="flex-shrink-0 w-20 h-20 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 border border-primary/30 flex flex-col items-center justify-center">
                      <span className="text-2xl font-bold text-gradient-gold">{opp.score}</span>
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">AI Score</span>
                    </div>

                    {/* Main Info */}
                    <div className="flex-grow">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-lg font-semibold flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-primary" />
                            {opp.address}
                          </h3>
                          <p className="text-sm text-muted-foreground">{opp.county} County • {opp.acreage} acres • Zoning: {opp.zoning}</p>
                        </div>
                        <Badge variant="outline" className="bg-accent/10 text-accent border-accent/30">
                          #{index + 1} Ranked
                        </Badge>
                      </div>

                      {/* Metrics */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div>
                          <p className="text-xs text-muted-foreground uppercase tracking-wide">Current Value</p>
                          <p className="text-lg font-semibold">${(opp.currentValue / 1000000).toFixed(2)}M</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground uppercase tracking-wide">Potential Value</p>
                          <p className="text-lg font-semibold text-accent">${(opp.potentialValue / 1000000).toFixed(2)}M</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground uppercase tracking-wide">ROI Potential</p>
                          <p className="text-lg font-semibold text-primary">{Math.round((opp.potentialValue / opp.currentValue - 1) * 100)}%</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Confidence</p>
                          <Progress value={opp.score} className="h-2" />
                        </div>
                      </div>

                      {/* Signals */}
                      <div className="flex flex-wrap gap-2 mb-3">
                        {opp.signals.map((signal) => (
                          <Badge key={signal} variant="outline" className="bg-muted/30 border-border/50 text-xs">
                            <Zap className="h-3 w-3 mr-1 text-secondary" />
                            {signal}
                          </Badge>
                        ))}
                      </div>

                      {/* AI Reasoning */}
                      <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                        <div className="flex items-center gap-2 mb-1">
                          <Brain className="h-4 w-4 text-primary" />
                          <span className="text-xs font-medium text-primary uppercase tracking-wide">AI Reasoning</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{opp.reasoning}</p>
                      </div>
                    </div>

                    {/* Action */}
                    <div className="flex-shrink-0">
                      <Button className="btn-premium text-background">
                        <span className="relative z-10 flex items-center gap-1">
                          View Details
                          <ChevronRight className="h-4 w-4" />
                        </span>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </Layout>
  );
};

export default OpportunityFinderPage;
