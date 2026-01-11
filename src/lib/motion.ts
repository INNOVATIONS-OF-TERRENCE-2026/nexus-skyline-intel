/**
 * NEXUS REALTY INTELLIGENCE - Cinematic Motion System
 * 
 * Motion feels: Heavy, deliberate, controlled
 * NO bounce, NO playful easing, NO consumer transitions
 * 60fps target, GPU-optimized transforms only
 */

import { Variants, Transition } from "framer-motion";

// === CORE EASING CURVES ===
export const easing = {
  // Authority easing - heavy, controlled
  authority: [0.16, 1, 0.3, 1] as const,
  // System easing - precise, mechanical
  system: [0.32, 0.72, 0, 1] as const,
  // Depth easing - z-axis movement feel
  depth: [0.25, 0.46, 0.45, 0.94] as const,
  // Exit easing - quick departure
  exit: [0.4, 0, 1, 1] as const,
};

// === CORE TRANSITIONS ===
export const transitions = {
  fast: { duration: 0.2, ease: easing.system } as Transition,
  default: { duration: 0.3, ease: easing.authority } as Transition,
  slow: { duration: 0.5, ease: easing.authority } as Transition,
  depth: { duration: 0.4, ease: easing.depth } as Transition,
  exit: { duration: 0.2, ease: easing.exit } as Transition,
};

// === STAGGER CONFIGURATIONS ===
export const stagger = {
  fast: { staggerChildren: 0.05 },
  default: { staggerChildren: 0.1 },
  slow: { staggerChildren: 0.15 },
};

// === MOTION VARIANTS ===

// Fade with subtle Y movement
export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: transitions.default
  },
};

export const fadeInDown: Variants = {
  hidden: { opacity: 0, y: -20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: transitions.default
  },
};

// Depth-based enter (feels like emerging from Z-axis)
export const depthEnter: Variants = {
  hidden: { opacity: 0, scale: 0.95, filter: "blur(4px)" },
  visible: { 
    opacity: 1, 
    scale: 1, 
    filter: "blur(0px)",
    transition: { duration: 0.4, ease: easing.depth }
  },
};

export const depthExit: Variants = {
  visible: { opacity: 1, scale: 1, filter: "blur(0px)" },
  hidden: { 
    opacity: 0, 
    scale: 0.95, 
    filter: "blur(4px)",
    transition: transitions.exit
  },
};

// Slide from directions
export const slideInRight: Variants = {
  hidden: { opacity: 0, x: 100 },
  visible: { 
    opacity: 1, 
    x: 0,
    transition: { duration: 0.4, ease: easing.authority }
  },
};

export const slideInLeft: Variants = {
  hidden: { opacity: 0, x: -100 },
  visible: { 
    opacity: 1, 
    x: 0,
    transition: { duration: 0.4, ease: easing.authority }
  },
};

// Intelligence panel slide (from depth + right)
export const intelligencePanel: Variants = {
  hidden: { 
    opacity: 0, 
    x: 50, 
    scale: 0.98,
  },
  visible: { 
    opacity: 1, 
    x: 0, 
    scale: 1,
    transition: { duration: 0.35, ease: easing.depth }
  },
  exit: {
    opacity: 0,
    x: 30,
    scale: 0.98,
    transition: transitions.exit
  }
};

// Stagger container
export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

export const staggerContainerFast: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.02,
    },
  },
};

// Stagger child
export const staggerChild: Variants = {
  hidden: { opacity: 0, y: 15 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: transitions.default
  },
};

// Scale in (for cards, buttons)
export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { 
    opacity: 1, 
    scale: 1,
    transition: { duration: 0.25, ease: easing.system }
  },
};

// Hero text reveal (character by character feel)
export const textReveal: Variants = {
  hidden: { opacity: 0, y: 30, filter: "blur(8px)" },
  visible: { 
    opacity: 1, 
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.6, ease: easing.authority }
  },
};

// System boot sequence
export const systemBoot: Variants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { duration: 0.8, ease: easing.authority }
  },
};

// Map layer fade
export const layerFade: Variants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { duration: 0.5, ease: "linear" }
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.3, ease: "linear" }
  }
};

// Glow pulse (single, not infinite)
export const glowPulse: Variants = {
  hidden: { opacity: 0.8 },
  visible: { 
    opacity: 0,
    transition: { duration: 1.5, ease: "easeOut" }
  },
};

// Counter animation config
export const counterConfig = {
  duration: 1.5,
  ease: easing.authority,
};

// Typewriter effect timing
export const typewriter = {
  charDelay: 20, // ms between characters
  lineDelay: 100, // ms between lines
};

// Hover variants for interactive elements
export const hoverScale: Variants = {
  initial: { scale: 1 },
  hover: { 
    scale: 1.02,
    transition: { duration: 0.2, ease: easing.system }
  },
  tap: { scale: 0.98 },
};

export const hoverGlow: Variants = {
  initial: { boxShadow: "0 0 0 rgba(212, 175, 55, 0)" },
  hover: { 
    boxShadow: "0 0 30px rgba(212, 175, 55, 0.3)",
    transition: { duration: 0.3, ease: easing.system }
  },
};

// Page transition variants
export const pageTransition: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.4, ease: easing.authority }
  },
  exit: { 
    opacity: 0, 
    y: -10,
    transition: { duration: 0.2, ease: easing.exit }
  },
};

// Texas map specific animations
export const texasOutline: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: { 
    pathLength: 1, 
    opacity: 1,
    transition: { duration: 2, ease: easing.authority }
  },
};

export const metroPulse: Variants = {
  hidden: { scale: 0, opacity: 0 },
  visible: { 
    scale: 1, 
    opacity: 1,
    transition: { duration: 0.4, ease: easing.depth }
  },
};

// Utility function for reduced motion
export const prefersReducedMotion = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

// Get motion props based on reduced motion preference
export const getMotionProps = (variants: Variants) => {
  if (prefersReducedMotion()) {
    return {
      initial: "visible",
      animate: "visible",
    };
  }
  return {
    initial: "hidden",
    animate: "visible",
    variants,
  };
};
