import { Envelope, ZoningRule } from "@/lib/nexus";

/** Plan view of a square lot with its setback line and maximum footprint. */
export const EnvelopeDiagram = ({ rule, envelope }: { rule: ZoningRule; envelope: Envelope }) => {
  const size = 220;
  const pad = 14;
  const scale = (size - pad * 2) / envelope.lotSideFt;
  const inner = {
    x: pad + rule.setbackSide * scale,
    y: pad + rule.setbackRear * scale,
    w: Math.max(0, (envelope.lotSideFt - rule.setbackSide * 2) * scale),
    h: Math.max(0, (envelope.lotSideFt - rule.setbackFront - rule.setbackRear) * scale),
  };
  const footSide = Math.sqrt(envelope.footprintSqft) * scale;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[240px]" role="img" aria-label={`Lot plan for ${rule.code}: lot line, setback line and maximum building footprint`}>
      <rect x={pad} y={pad} width={size - pad * 2} height={size - pad * 2} className="fill-muted/30 stroke-border" strokeWidth={1.5} />
      <rect x={inner.x} y={inner.y} width={inner.w} height={inner.h} className="fill-none stroke-accent" strokeWidth={1} strokeDasharray="4 3" />
      <rect x={inner.x + (inner.w - Math.min(footSide, inner.w)) / 2} y={inner.y + (inner.h - Math.min(footSide, inner.h)) / 2} width={Math.min(footSide, inner.w)} height={Math.min(footSide, inner.h)} className="fill-primary/30 stroke-primary" strokeWidth={1.5} />
      <text x={size / 2} y={size - 2} textAnchor="middle" className="fill-muted-foreground text-[9px]">street frontage</text>
    </svg>
  );
};

export default EnvelopeDiagram;
