import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useState } from "react";
import nexusLogo from "@/assets/nexus-logo.png";

interface LogoProps {
  variant?: "nav" | "hero" | "watermark" | "footer";
  className?: string;
  animate?: boolean;
}

const sizeConfig = {
  nav: "h-9 md:h-11",
  hero: "h-14 md:h-20",
  watermark: "h-20 md:h-28 opacity-[0.06]",
  footer: "h-10 opacity-90",
};

// Fallback text seal when image fails to load
const FallbackSeal = ({ variant }: { variant: string }) => {
  const isWatermark = variant === "watermark";
  const isHero = variant === "hero";
  
  return (
    <div 
      className={`flex flex-col items-start font-bold tracking-[0.25em] leading-tight ${
        isWatermark ? "opacity-[0.06]" : ""
      } ${isHero ? "text-xl md:text-2xl" : "text-sm md:text-base"}`}
    >
      <span className="text-primary">NEXUS</span>
      <span className="text-foreground/80 text-[0.7em] tracking-[0.35em]">REALTY</span>
      <span className="text-foreground/60 text-[0.6em] tracking-[0.4em]">INTELLIGENCE</span>
    </div>
  );
};

export const Logo = ({ variant = "nav", className = "", animate = true }: LogoProps) => {
  const [imageError, setImageError] = useState(false);
  const isWatermark = variant === "watermark";
  const isHero = variant === "hero";
  const isFooter = variant === "footer";

  const logoContent = (
    <motion.div
      className={`relative inline-flex items-center ${className}`}
      initial={animate && isHero ? { opacity: 0, y: 10 } : undefined}
      animate={animate && isHero ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Ambient Glow for Nav/Hero - Subtle, no pulsing */}
      {!isWatermark && !imageError && (
        <div 
          className="absolute inset-0 -z-10 blur-2xl opacity-25"
          style={{
            background: "radial-gradient(ellipse at center, hsl(43 56% 52% / 0.4), transparent 70%)",
          }}
        />
      )}
      
      {imageError ? (
        <FallbackSeal variant={variant} />
      ) : (
        <img
          src={nexusLogo}
          alt="Nexus Realty Intelligence"
          className={`${sizeConfig[variant]} w-auto object-contain`}
          loading={isWatermark ? "lazy" : "eager"}
          onError={() => setImageError(true)}
        />
      )}

      {/* Single glow pulse for hero on load - then stops */}
      {isHero && animate && !imageError && (
        <motion.div
          className="absolute inset-0 blur-xl pointer-events-none"
          initial={{ opacity: 0.5 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 1.5, delay: 0.3, ease: "easeOut" }}
          style={{
            background: "radial-gradient(ellipse at center, hsl(43 56% 52% / 0.5), transparent 60%)",
          }}
        />
      )}
    </motion.div>
  );

  // Watermark and footer don't link
  if (isWatermark || isFooter) {
    return logoContent;
  }

  return (
    <Link 
      to="/" 
      className="focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-sm transition-opacity hover:opacity-90"
    >
      {logoContent}
    </Link>
  );
};

export default Logo;
