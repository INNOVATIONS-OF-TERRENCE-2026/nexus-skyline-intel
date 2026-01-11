/**
 * Intelligence Rail
 * Horizontal scrolling metrics with hover expansion
 */

import { motion } from "framer-motion";
import { staggerContainer, staggerChild } from "@/lib/motion";

interface IntelligenceMetric {
  value: string;
  label: string;
  trend?: "up" | "down" | "stable";
}

const metrics: IntelligenceMetric[] = [
  { value: "28.4M", label: "Parcels Indexed", trend: "up" },
  { value: "254", label: "Texas Counties", trend: "stable" },
  { value: "12.4%", label: "Avg Appreciation", trend: "up" },
  { value: "24,851", label: "Active Permits", trend: "up" },
  { value: "1.2M", label: "Ownership Records", trend: "stable" },
  { value: "< 200ms", label: "Query Speed", trend: "stable" },
];

interface IntelligenceRailProps {
  className?: string;
}

export const IntelligenceRail = ({ className = "" }: IntelligenceRailProps) => {
  return (
    <motion.div 
      variants={staggerContainer}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
      className={`overflow-x-auto scrollbar-thin scrollbar-thumb-primary/20 scrollbar-track-transparent ${className}`}
    >
      <div className="flex gap-6 md:gap-8 py-4 px-2 min-w-max">
        {metrics.map((metric, index) => (
          <motion.div
            key={metric.label}
            variants={staggerChild}
            className="group relative"
          >
            <motion.div
              className="glass rounded-lg px-6 py-4 border border-border/50 cursor-default
                         hover:border-primary/30 hover:glow-gold transition-all duration-300"
              whileHover={{ scale: 1.02, y: -2 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex items-baseline gap-2">
                <span className="text-2xl md:text-3xl font-bold text-gradient-gold">
                  {metric.value}
                </span>
                {metric.trend === "up" && (
                  <span className="text-accent text-xs">↑</span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1 tracking-wide uppercase">
                {metric.label}
              </p>
            </motion.div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default IntelligenceRail;
