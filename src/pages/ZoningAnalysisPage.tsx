/**
 * Zoning Analysis Page
 * Interactive zoning overlays with AI explanations
 */

import { useState } from "react";
import { motion } from "framer-motion";
import { Layers, Info, Building, Home, Factory, Store, TreePine, HelpCircle } from "lucide-react";
import { Layout } from "@/components/Layout";
import { BackButton } from "@/components/BackButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { staggerContainer, staggerChild } from "@/lib/motion";

const zoningTypes = [
  { code: "R-1", name: "Single Family Residential", icon: Home, color: "bg-green-500/20 text-green-400 border-green-500/30", description: "Low-density residential, single-family homes only" },
  { code: "R-3", name: "Multi-Family Residential", icon: Building, color: "bg-blue-500/20 text-blue-400 border-blue-500/30", description: "Medium to high-density residential, apartments allowed" },
  { code: "C-1", name: "Commercial", icon: Store, color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30", description: "Retail, office, and commercial services" },
  { code: "I-1", name: "Light Industrial", icon: Factory, color: "bg-orange-500/20 text-orange-400 border-orange-500/30", description: "Manufacturing, warehousing, distribution" },
  { code: "MU", name: "Mixed Use", icon: Building, color: "bg-purple-500/20 text-purple-400 border-purple-500/30", description: "Combined residential and commercial" },
  { code: "AG", name: "Agricultural", icon: TreePine, color: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30", description: "Farming, ranching, rural development" },
];

const sampleParcels = [
  { id: "DAL-001234", address: "1234 Oak Street", zoning: "R-1", maxHeight: "35 ft", density: "4 units/acre", setback: "25 ft", aiInsight: "This parcel allows single-family residential development. Current restrictions limit building height to 35 feet with minimum 25-foot front setback." },
  { id: "DAL-005678", address: "5678 Commerce Ave", zoning: "C-1", maxHeight: "60 ft", density: "N/A", setback: "10 ft", aiInsight: "Commercial zoning permits retail, office, and service uses. Height allowance up to 60 feet enables multi-story development potential." },
  { id: "DAL-009012", address: "910 Downtown Blvd", zoning: "MU", maxHeight: "120 ft", density: "50 units/acre", setback: "0 ft", aiInsight: "Mixed-use zoning with high density allowance. Zero setback requirement enables urban-style development with ground-floor retail." },
];

const ZoningAnalysisPage = () => {
  const [activeOverlays, setActiveOverlays] = useState<string[]>(["R-1", "C-1"]);
  const [selectedParcel, setSelectedParcel] = useState(sampleParcels[0]);

  const toggleOverlay = (code: string) => {
    setActiveOverlays(prev => 
      prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code]
    );
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <BackButton />

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4">
            <Layers className="h-4 w-4" />
            Zoning Intelligence
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Zoning Analysis</h1>
          <p className="text-muted-foreground">Interactive zoning overlays with AI-powered explanations</p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Zoning Legend / Overlay Controls */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="lg:col-span-1 space-y-4">
            <Card className="glass border-border/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Layers className="h-5 w-5 text-primary" />
                  Zoning Overlays
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {zoningTypes.map((zone) => {
                  const Icon = zone.icon;
                  const isActive = activeOverlays.includes(zone.code);
                  return (
                    <div key={zone.code} className={`flex items-center justify-between p-3 rounded-lg border transition-all ${isActive ? 'border-primary/30 bg-primary/5' : 'border-border/30 bg-transparent'}`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded flex items-center justify-center ${zone.color}`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{zone.code}</p>
                          <p className="text-xs text-muted-foreground">{zone.name}</p>
                        </div>
                      </div>
                      <Switch checked={isActive} onCheckedChange={() => toggleOverlay(zone.code)} />
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </motion.div>

          {/* Main Content Area */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="lg:col-span-2 space-y-6">
            {/* Map Placeholder */}
            <Card className="glass border-border/50 h-64 flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 gradient-mesh opacity-30" />
              <div className="text-center z-10">
                <Layers className="h-12 w-12 text-primary/50 mx-auto mb-3" />
                <p className="text-muted-foreground">Interactive Zoning Map</p>
                <p className="text-xs text-muted-foreground/60 mt-1">Click parcels to view zoning details</p>
              </div>
              {/* Active overlay indicators */}
              <div className="absolute bottom-4 left-4 flex gap-2">
                {activeOverlays.map(code => {
                  const zone = zoningTypes.find(z => z.code === code);
                  return zone ? (
                    <Badge key={code} variant="outline" className={zone.color}>{code}</Badge>
                  ) : null;
                })}
              </div>
            </Card>

            {/* Parcel Selection */}
            <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid sm:grid-cols-3 gap-3">
              {sampleParcels.map((parcel) => (
                <motion.div key={parcel.id} variants={staggerChild}>
                  <Card 
                    className={`glass cursor-pointer transition-all hover:border-primary/30 ${selectedParcel.id === parcel.id ? 'border-primary/50 glow-gold' : 'border-border/50'}`}
                    onClick={() => setSelectedParcel(parcel)}
                  >
                    <CardContent className="p-4">
                      <p className="font-mono text-xs text-primary mb-1">{parcel.id}</p>
                      <p className="text-sm font-medium truncate">{parcel.address}</p>
                      <Badge variant="outline" className="mt-2">{parcel.zoning}</Badge>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>

            {/* Selected Parcel Details */}
            <Card className="glass border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Info className="h-5 w-5 text-accent" />
                  Zoning Details: {selectedParcel.address}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-3 rounded-lg bg-muted/30">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Zoning</p>
                    <p className="text-lg font-bold text-primary">{selectedParcel.zoning}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/30">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Max Height</p>
                    <p className="text-lg font-bold">{selectedParcel.maxHeight}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/30">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Density</p>
                    <p className="text-lg font-bold">{selectedParcel.density}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/30">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Setback</p>
                    <p className="text-lg font-bold">{selectedParcel.setback}</p>
                  </div>
                </div>

                {/* AI Insight */}
                <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                  <div className="flex items-center gap-2 mb-2">
                    <HelpCircle className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium text-primary">AI Zoning Analysis</span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{selectedParcel.aiInsight}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
};

export default ZoningAnalysisPage;
