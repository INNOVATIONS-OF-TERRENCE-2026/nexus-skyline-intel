/**
 * Metro Pulse Markers
 * Animated pulsing markers for major Texas metros
 */

import { motion } from "framer-motion";

interface MetroMarker {
  name: string;
  x: number;
  y: number;
  size?: "lg" | "md" | "sm";
}

const metros: MetroMarker[] = [
  { name: "Houston", x: 380, y: 340, size: "lg" },
  { name: "Dallas", x: 320, y: 150, size: "lg" },
  { name: "San Antonio", x: 260, y: 380, size: "md" },
  { name: "Austin", x: 280, y: 320, size: "md" },
  { name: "Fort Worth", x: 290, y: 150, size: "md" },
  { name: "El Paso", x: 80, y: 280, size: "sm" },
];

const sizeMap = {
  lg: { outer: 16, inner: 6, pulse: 24 },
  md: { outer: 12, inner: 4, pulse: 18 },
  sm: { outer: 8, inner: 3, pulse: 12 },
};

interface MetroPulseMarkersProps {
  className?: string;
}

export const MetroPulseMarkers = ({ className = "" }: MetroPulseMarkersProps) => {
  return (
    <svg viewBox="0 0 500 500" className={className}>
      {metros.map((metro, index) => {
        const size = sizeMap[metro.size || "md"];
        
        return (
          <g key={metro.name}>
            {/* Pulse ring */}
            <motion.circle
              cx={metro.x}
              cy={metro.y}
              r={size.pulse}
              fill="none"
              stroke="hsl(43 56% 52%)"
              strokeWidth="1"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ 
                scale: [1, 1.5, 1],
                opacity: [0.5, 0, 0.5],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: index * 0.3,
                ease: "easeOut",
              }}
              style={{ transformOrigin: `${metro.x}px ${metro.y}px` }}
            />
            
            {/* Outer glow ring */}
            <motion.circle
              cx={metro.x}
              cy={metro.y}
              r={size.outer}
              fill="hsl(43 56% 52% / 0.1)"
              stroke="hsl(43 56% 52% / 0.3)"
              strokeWidth="1"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                duration: 0.5,
                delay: 1.5 + index * 0.15,
                ease: [0.16, 1, 0.3, 1],
              }}
            />
            
            {/* Inner dot */}
            <motion.circle
              cx={metro.x}
              cy={metro.y}
              r={size.inner}
              fill="hsl(43 56% 52%)"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{
                duration: 0.3,
                delay: 1.7 + index * 0.15,
                ease: [0.16, 1, 0.3, 1],
              }}
            />
            
            {/* Label */}
            <motion.text
              x={metro.x + size.outer + 8}
              y={metro.y + 4}
              fill="hsl(210 40% 98% / 0.7)"
              fontSize="10"
              fontFamily="Inter, system-ui, sans-serif"
              fontWeight="500"
              initial={{ opacity: 0, x: metro.x }}
              animate={{ opacity: 1, x: metro.x + size.outer + 8 }}
              transition={{
                duration: 0.4,
                delay: 2 + index * 0.1,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {metro.name}
            </motion.text>
          </g>
        );
      })}
    </svg>
  );
};

export default MetroPulseMarkers;
