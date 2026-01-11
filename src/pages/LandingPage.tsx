/**
 * NEXUS REALTY INTELLIGENCE - Landing Page
 * Cinematic intelligence canvas with animated Texas, pulsing metros, data streams
 */

import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Database, Brain, TrendingUp, Map, Zap, Target } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { TexasOutline } from "@/components/TexasOutline";
import { MetroPulseMarkers } from "@/components/MetroPulseMarkers";
import { IntelligenceRail } from "@/components/IntelligenceRail";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { DataStreamParticles } from "@/components/LoadingStates";

const features = [
  { icon: Database, title: "Texas-Wide Intelligence", description: "Every parcel, every county, every insight.", color: "primary" },
  { icon: Brain, title: "AI-Powered Analysis", description: "Natural language queries with spatial reasoning.", color: "accent" },
  { icon: TrendingUp, title: "Market Dynamics", description: "Real-time valuations and trend forecasting.", color: "secondary" },
  { icon: Map, title: "PostGIS Precision", description: "Sub-second geospatial queries at scale.", color: "plasma" },
  { icon: Zap, title: "Instant Insights", description: "From question to intelligence in milliseconds.", color: "primary" },
  { icon: Target, title: "MLS Independent", description: "Direct from Texas CAD & official records.", color: "accent" },
];

const LandingPage = () => {
  return (
    <Layout>
      {/* === HERO === */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 gradient-mesh opacity-50" />
        <DataStreamParticles />
        
        {/* Texas outline + metros */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <TexasOutline className="w-[70vw] h-[70vh] max-w-[700px] max-h-[700px] opacity-20" />
          <MetroPulseMarkers className="absolute w-[70vw] h-[70vh] max-w-[700px] max-h-[700px]" />
        </div>
        
        <div className="absolute bottom-8 left-8 pointer-events-none">
          <Logo variant="watermark" animate={false} />
        </div>

        <div className="relative z-10 container mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }} className="max-w-4xl mx-auto">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-primary/20 mb-8">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              <span className="text-xs tracking-widest uppercase text-muted-foreground">Intelligence System Online</span>
            </motion.div>

            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }} className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-[1.1]">
              <span className="text-foreground">Texas Real Estate</span><br />
              <span className="text-gradient-gold">Intelligence</span>
            </motion.h1>

            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              The most comprehensive property intelligence platform for Texas. Every parcel. Every county. AI-powered insights at your command.
            </motion.p>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/map">
                <Button size="lg" className="btn-premium text-background font-semibold px-8 py-6 h-auto group">
                  <span className="relative z-10 flex items-center gap-2">Enter Intelligence Mode <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" /></span>
                </Button>
              </Link>
              <Link to="/ai-console">
                <Button variant="outline" size="lg" className="border-primary/30 text-primary hover:bg-primary/10 px-8 py-6 h-auto">Try AI Console</Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent pointer-events-none" />
      </section>

      {/* === INTELLIGENCE RAIL === */}
      <section className="py-8 border-y border-border/30">
        <div className="container mx-auto px-4"><IntelligenceRail /></div>
      </section>

      {/* === STATS === */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div><div className="text-4xl md:text-5xl font-bold text-gradient-gold"><AnimatedCounter value={28.4} suffix="M" decimals={1} /></div><p className="text-sm text-muted-foreground uppercase tracking-wide mt-2">Parcels Indexed</p></div>
            <div><div className="text-4xl md:text-5xl font-bold"><AnimatedCounter value={254} /></div><p className="text-sm text-muted-foreground uppercase tracking-wide mt-2">Texas Counties</p></div>
            <div><div className="text-4xl md:text-5xl font-bold text-accent"><AnimatedCounter value={99.9} suffix="%" decimals={1} /></div><p className="text-sm text-muted-foreground uppercase tracking-wide mt-2">Uptime SLA</p></div>
            <div><div className="text-4xl md:text-5xl font-bold">&lt;<AnimatedCounter value={200} />ms</div><p className="text-sm text-muted-foreground uppercase tracking-wide mt-2">Query Speed</p></div>
          </motion.div>
        </div>
      </section>

      {/* === FEATURES === */}
      <section className="py-20 relative">
        <div className="absolute inset-0 gradient-radial-gold opacity-30" />
        <div className="container mx-auto px-4 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Intelligence <span className="text-gradient-gold">Infrastructure</span></h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Built for professionals who demand accuracy, speed, and depth.</p>
          </motion.div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div key={feature.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="glass rounded-xl p-6 border border-border/50 hover:border-primary/30 hover:glow-gold transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4"><feature.icon className="h-6 w-6 text-primary" /></div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* === CTA === */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 gradient-mesh opacity-40" />
        <div className="container mx-auto px-4 relative z-10">
          <motion.div initial={{ opacity: 0, scale: 0.98 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} className="glass-strong rounded-2xl p-12 md:p-16 text-center max-w-4xl mx-auto border border-primary/20 intelligence-ring">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to See the <span className="text-gradient-gold">Full Picture</span>?</h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">Access Texas-wide property intelligence. From individual parcels to market-wide trends.</p>
            <Link to="/map">
              <Button size="lg" className="btn-premium text-background font-semibold px-10 py-6 h-auto group">
                <span className="relative z-10 flex items-center gap-2">Launch Intelligence Map <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" /></span>
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
};

export default LandingPage;
