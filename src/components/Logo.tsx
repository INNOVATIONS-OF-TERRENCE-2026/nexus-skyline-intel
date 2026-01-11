import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import nexusLogo from "@/assets/nexus-logo.png";

interface LogoProps {
  variant?: "nav" | "hero" | "watermark" | "footer";
  className?: string;
  animate?: boolean;
}

const sizeConfig = {
  nav: "h-8 md:h-10",
  hero: "h-12 md:h-16",
  watermark: "h-16 md:h-24 opacity-[0.06]",
  footer: "h-8 opacity-80",
};

export const Logo = ({ variant = "nav", className = "", animate = true }: LogoProps) => {
  const isWatermark = variant === "watermark";
  const isHero = variant === "hero";

  const logoContent = (
    <motion.div
      className={`relative inline-flex items-center ${className}`}
      initial={animate && isHero ? { opacity: 0, y: 10 } : undefined}
      animate={animate && isHero ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      {/* Ambient Glow for Nav/Hero */}
      {!isWatermark && (
        <div 
          className="absolute inset-0 -z-10 blur-2xl opacity-30"
          style={{
            background: "radial-gradient(ellipse at center, hsl(43 56% 52% / 0.4), transparent 70%)",
          }}
        />
      )}
      
      <img
        src={nexusLogo}
        alt="Nexus Realty Intelligence"
        className={`${sizeConfig[variant]} w-auto object-contain`}
        loading={isWatermark ? "lazy" : "eager"}
      />

      {/* Single glow pulse for hero */}
      {isHero && animate && (
        <motion.div
          className="absolute inset-0 blur-xl"
          initial={{ opacity: 0.6 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 1.5, delay: 0.3 }}
          style={{
            background: "radial-gradient(ellipse at center, hsl(43 56% 52% / 0.5), transparent 60%)",
          }}
        />
      )}
    </motion.div>
  );

  // Watermark and footer don't link
  if (isWatermark || variant === "footer") {
    return logoContent;
  }

  return (
    <Link to="/" className="focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
      {logoContent}
    </Link>
  );
};

export default Logo;
