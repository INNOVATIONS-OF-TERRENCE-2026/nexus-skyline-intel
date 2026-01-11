import { motion } from "framer-motion";
import { Shield, Database, Brain, MapPin, Zap, Lock } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Logo } from "@/components/Logo";

const principles = [
  {
    icon: Shield,
    title: "MLS Independence",
    description: "Direct from county assessor data. No middleman, no markups, no restrictions.",
  },
  {
    icon: Database,
    title: "Sovereign Data",
    description: "PostGIS-powered spatial database with complete Texas coverage.",
  },
  {
    icon: Brain,
    title: "Transparent AI",
    description: "Every AI decision is explainable. Full audit trails on all queries.",
  },
  {
    icon: MapPin,
    title: "Texas-Scale",
    description: "254 counties. 28+ million parcels. Complete state coverage.",
  },
  {
    icon: Zap,
    title: "Real-Time",
    description: "GPU-accelerated rendering. Sub-second spatial queries.",
  },
  {
    icon: Lock,
    title: "Enterprise Security",
    description: "Row-level security. Encrypted at rest. SOC 2 compliant infrastructure.",
  },
];

const AboutPage = () => {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-16">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <Logo variant="hero" className="mx-auto mb-8" />
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            The Architect of Territory
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Nexus Realty Intelligence is not an app. It's infrastructure for
            understanding Texas real estate at scale.
          </p>
        </motion.div>

        {/* Tagline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-20"
        >
          <blockquote className="text-2xl md:text-3xl font-light text-primary italic">
            "Intelligence Before Opportunity Exists."
          </blockquote>
        </motion.div>

        {/* Principles */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20"
        >
          {principles.map((principle, index) => (
            <motion.div
              key={principle.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + index * 0.1 }}
              className="p-6 rounded-xl border border-border/50 bg-card/30"
            >
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <principle.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{principle.title}</h3>
              <p className="text-muted-foreground text-sm">
                {principle.description}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* Mission */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="max-w-3xl mx-auto text-center glass-strong rounded-2xl p-8 md:p-12 border-glow-gold"
        >
          <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
          <p className="text-muted-foreground leading-relaxed">
            To democratize access to Texas real estate intelligence. To make
            every parcel discoverable, every market trend visible, and every
            investment decision informed. We believe information asymmetry
            shouldn't determine outcomes in real estate.
          </p>
        </motion.div>
      </div>
    </Layout>
  );
};

export default AboutPage;
