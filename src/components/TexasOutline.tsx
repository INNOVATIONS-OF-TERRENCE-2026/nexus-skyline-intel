/**
 * Texas Outline SVG Component
 * Animated draw-on effect for cinematic hero
 */

import { motion } from "framer-motion";

interface TexasOutlineProps {
  className?: string;
}

export const TexasOutline = ({ className = "" }: TexasOutlineProps) => {
  return (
    <motion.svg
      viewBox="0 0 500 500"
      className={className}
      initial="hidden"
      animate="visible"
    >
      {/* Texas State Outline - Simplified path */}
      <motion.path
        d="M245,50 L280,55 L310,65 L340,80 L360,95 L380,100 L400,95 L420,100 L440,120 L450,145 L445,170 L450,195 L460,220 L475,250 L480,280 L470,310 L455,340 L435,365 L410,385 L380,400 L350,420 L320,445 L285,460 L250,465 L215,455 L180,440 L150,420 L125,395 L105,365 L90,335 L80,300 L75,265 L80,230 L90,200 L105,170 L125,145 L150,125 L175,105 L200,85 L225,65 L245,50 Z"
        fill="none"
        stroke="url(#texasGradient)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 2.5, ease: [0.16, 1, 0.3, 1] }}
      />
      
      {/* Gradient definition */}
      <defs>
        <linearGradient id="texasGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="hsl(43 56% 52%)" stopOpacity="0.6" />
          <stop offset="50%" stopColor="hsl(168 100% 48%)" stopOpacity="0.4" />
          <stop offset="100%" stopColor="hsl(43 56% 52%)" stopOpacity="0.6" />
        </linearGradient>
        
        {/* Glow filter */}
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
    </motion.svg>
  );
};

export default TexasOutline;
