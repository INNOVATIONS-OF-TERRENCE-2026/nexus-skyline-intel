import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Map, Brain, BarChart3, Shield, Zap, Database } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import nexusLogoWatermark from "@/assets/nexus-logo-watermark.png";

const features = [
  {
    icon: Map,
    title: "Texas-Wide Intelligence",
    description: "Every parcel, every county. Complete spatial coverage from state level to individual properties.",
  },
  {
    icon: Brain,
    title: "AI-Powered Analysis",
    description: "Natural language queries with transparent reasoning. Every decision is explainable and auditable.",
  },
  {
    icon: BarChart3,
    title: "Market Dynamics",
    description: "Real-time valuation trends, permit velocity, and appreciation forecasting across all regions.",
  },
  {
    icon: Shield,
    title: "MLS Independent",
    description: "Direct from county assessor data. No middleman. Sovereign intelligence infrastructure.",
  },
  {
    icon: Zap,
    title: "Instant Insights",
    description: "GPU-accelerated map rendering with sub-second spatial queries across millions of parcels.",
  },
  {
    icon: Database,
    title: "PostGIS Precision",
    description: "Enterprise-grade spatial database with full geometric analysis and proximity queries.",
  },
];

const LandingPage = () => {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 gradient-mesh" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background" />
        
        {/* Watermark */}
        <img
          src={nexusLogoWatermark}
          alt=""
          className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] max-w-[90vw] watermark"
          aria-hidden="true"
        />

        {/* Content */}
        <div className="relative z-10 container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8"
          >
            <Logo variant="hero" className="mx-auto" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6"
          >
            <span className="text-foreground">Intelligence Before</span>
            <br />
            <span className="text-primary text-glow-gold">Opportunity Exists</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
          >
            Texas-scale real estate intelligence. Every parcel. Every county.
            AI-powered analysis with complete transparency.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button
              asChild
              size="lg"
              className="btn-premium text-primary-foreground font-semibold px-8 h-12"
            >
              <Link to="/map">
                Explore Texas Map
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-primary/30 text-primary hover:bg-primary/10 px-8 h-12"
            >
              <Link to="/ai-console">
                Try AI Console
              </Link>
            </Button>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-3xl mx-auto"
          >
            {[
              { value: "254", label: "Texas Counties" },
              { value: "28M+", label: "Parcels" },
              { value: "100%", label: "Transparent AI" },
              { value: "0", label: "MLS Dependency" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-2xl md:text-3xl font-bold text-primary">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-6 h-10 rounded-full border-2 border-muted-foreground/30 flex items-start justify-center p-2"
          >
            <div className="w-1 h-2 rounded-full bg-primary" />
          </motion.div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-24 relative">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Built for <span className="text-primary">Territory</span>
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Not another real estate app. This is infrastructure for intelligence.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group p-6 rounded-xl border border-border/50 bg-card/50 hover:border-primary/30 hover:bg-card transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:glow-gold transition-all duration-300">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 gradient-radial-gold" />
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center glass-strong rounded-2xl p-8 md:p-12 border-glow-gold"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to See Texas Differently?
            </h2>
            <p className="text-muted-foreground mb-8">
              Access the most comprehensive parcel intelligence platform in Texas.
              No MLS. No middlemen. Just data.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                asChild
                size="lg"
                className="btn-premium text-primary-foreground font-semibold px-8"
              >
                <Link to="/map">
                  Launch Intelligence Map
                  <Map className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
};

export default LandingPage;
