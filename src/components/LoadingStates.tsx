/**
 * NEXUS REALTY INTELLIGENCE - Loading States
 * 
 * NO blank states — ever
 * System feels like it's booting up
 * Skeleton loaders with shimmer
 */

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { staggerContainer, staggerChild, fadeInUp } from "@/lib/motion";

// === SKELETON BASE ===
interface SkeletonProps {
  className?: string;
}

export const Skeleton = ({ className }: SkeletonProps) => (
  <div 
    className={cn(
      "bg-gradient-to-r from-muted via-muted/50 to-muted bg-[length:200%_100%] animate-shimmer rounded",
      className
    )} 
  />
);

// === SKELETON CARD ===
export const SkeletonCard = ({ className }: SkeletonProps) => (
  <motion.div 
    variants={fadeInUp}
    initial="hidden"
    animate="visible"
    className={cn("glass rounded-lg p-6 space-y-4", className)}
  >
    <Skeleton className="h-6 w-1/3" />
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-4 w-2/3" />
    <div className="flex gap-2 pt-2">
      <Skeleton className="h-8 w-20 rounded-full" />
      <Skeleton className="h-8 w-24 rounded-full" />
    </div>
  </motion.div>
);

// === SKELETON TABLE ===
export const SkeletonTable = ({ rows = 5 }: { rows?: number }) => (
  <motion.div 
    variants={staggerContainer}
    initial="hidden"
    animate="visible"
    className="glass rounded-lg overflow-hidden"
  >
    {/* Header */}
    <div className="grid grid-cols-5 gap-4 p-4 border-b border-border/50">
      {[...Array(5)].map((_, i) => (
        <Skeleton key={i} className="h-4" />
      ))}
    </div>
    {/* Rows */}
    {[...Array(rows)].map((_, i) => (
      <motion.div 
        key={i}
        variants={staggerChild}
        className="grid grid-cols-5 gap-4 p-4 border-b border-border/30"
      >
        {[...Array(5)].map((_, j) => (
          <Skeleton key={j} className="h-4" />
        ))}
      </motion.div>
    ))}
  </motion.div>
);

// === SKELETON MAP ===
export const SkeletonMap = () => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ duration: 0.5 }}
    className="relative w-full h-full bg-background overflow-hidden"
  >
    {/* Texas outline silhouette */}
    <div className="absolute inset-0 flex items-center justify-center">
      <motion.svg
        viewBox="0 0 100 100"
        className="w-1/2 h-1/2 opacity-10"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 2, ease: "easeInOut" }}
      >
        <motion.path
          d="M50,10 L70,20 L80,40 L90,50 L85,70 L70,80 L50,90 L30,85 L20,70 L15,50 L25,30 L40,15 Z"
          fill="none"
          stroke="hsl(var(--primary))"
          strokeWidth="0.5"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2 }}
        />
      </motion.svg>
    </div>
    
    {/* Scanning line */}
    <motion.div
      className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent"
      initial={{ top: "0%" }}
      animate={{ top: "100%" }}
      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
    />
    
    {/* Loading text */}
    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center">
      <motion.p 
        className="text-muted-foreground text-sm tracking-widest uppercase"
        initial={{ opacity: 0.5 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, repeat: Infinity, repeatType: "reverse" }}
      >
        Initializing Intelligence...
      </motion.p>
    </div>
  </motion.div>
);

// === INTELLIGENCE LOADER (Full Page) ===
export const IntelligenceLoader = () => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 bg-background z-50 flex flex-col items-center justify-center"
  >
    {/* Logo placeholder */}
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="mb-8"
    >
      <div className="text-2xl font-bold tracking-[0.3em] text-primary">NEXUS</div>
    </motion.div>
    
    {/* Progress bar */}
    <div className="w-48 h-0.5 bg-muted rounded-full overflow-hidden">
      <motion.div
        className="h-full bg-gradient-to-r from-primary to-secondary"
        initial={{ width: "0%" }}
        animate={{ width: "100%" }}
        transition={{ duration: 2, ease: "easeInOut" }}
      />
    </div>
    
    {/* Status text */}
    <motion.p
      className="mt-4 text-xs text-muted-foreground tracking-widest uppercase"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5 }}
    >
      Loading Intelligence Systems
    </motion.p>
  </motion.div>
);

// === SKELETON STATS ===
export const SkeletonStats = () => (
  <motion.div 
    variants={staggerContainer}
    initial="hidden"
    animate="visible"
    className="grid grid-cols-2 md:grid-cols-4 gap-4"
  >
    {[...Array(4)].map((_, i) => (
      <motion.div 
        key={i}
        variants={staggerChild}
        className="glass rounded-lg p-4 text-center"
      >
        <Skeleton className="h-8 w-20 mx-auto mb-2" />
        <Skeleton className="h-4 w-16 mx-auto" />
      </motion.div>
    ))}
  </motion.div>
);

// === SKELETON PARCEL DETAIL ===
export const SkeletonParcelDetail = () => (
  <motion.div 
    variants={staggerContainer}
    initial="hidden"
    animate="visible"
    className="space-y-6"
  >
    {/* Header */}
    <motion.div variants={staggerChild} className="space-y-2">
      <Skeleton className="h-8 w-1/2" />
      <Skeleton className="h-4 w-1/3" />
    </motion.div>
    
    {/* Main content grid */}
    <div className="grid md:grid-cols-2 gap-6">
      <motion.div variants={staggerChild}>
        <SkeletonCard />
      </motion.div>
      <motion.div variants={staggerChild}>
        <SkeletonCard />
      </motion.div>
    </div>
    
    {/* Table section */}
    <motion.div variants={staggerChild}>
      <SkeletonTable rows={3} />
    </motion.div>
  </motion.div>
);

// === DATA STREAM PARTICLES ===
export const DataStreamParticles = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    {[...Array(20)].map((_, i) => (
      <motion.div
        key={i}
        className="absolute w-1 h-1 rounded-full bg-primary/30"
        initial={{ 
          x: Math.random() * 100 + "%", 
          y: "100%",
          opacity: 0 
        }}
        animate={{ 
          y: "-10%",
          opacity: [0, 0.5, 0],
        }}
        transition={{
          duration: Math.random() * 3 + 2,
          repeat: Infinity,
          delay: Math.random() * 2,
          ease: "linear",
        }}
        style={{ left: `${Math.random() * 100}%` }}
      />
    ))}
  </div>
);

// === EMPTY STATE (Never truly empty) ===
interface EmptyStateProps {
  message?: string;
  className?: string;
}

export const EmptyState = ({ 
  message = "Initializing intelligence...", 
  className 
}: EmptyStateProps) => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    className={cn(
      "flex flex-col items-center justify-center py-12 text-center",
      className
    )}
  >
    <motion.div
      className="w-16 h-16 rounded-full border border-primary/30 flex items-center justify-center mb-4"
      animate={{ 
        boxShadow: [
          "0 0 0 0 rgba(212, 175, 55, 0)",
          "0 0 20px 10px rgba(212, 175, 55, 0.1)",
          "0 0 0 0 rgba(212, 175, 55, 0)",
        ]
      }}
      transition={{ duration: 2, repeat: Infinity }}
    >
      <motion.div
        className="w-2 h-2 rounded-full bg-primary"
        animate={{ scale: [1, 1.5, 1] }}
        transition={{ duration: 1, repeat: Infinity }}
      />
    </motion.div>
    <p className="text-muted-foreground text-sm tracking-wide uppercase">
      {message}
    </p>
  </motion.div>
);
