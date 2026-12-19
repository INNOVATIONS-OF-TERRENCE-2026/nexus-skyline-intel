/**
 * Texas Map Page - live parcel layers from the shared Nexus dataset.
 * URL state: ?parcel=ID (selected), ?parcels=A,B (highlighted set), ?color=mode
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Layers, ZoomIn, ZoomOut, RotateCcw, X, ChevronRight, Building2, Search, Compass, Database, MapPin } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Logo } from "@/components/Logo";
import { SkeletonMap } from "@/components/LoadingStates";
import {
  COUNTIES, FLOOD_COLORS, LAND_USE_COLORS, PARCELS, PERMITS, ZONING_RULES,
  boundsOf, formatMoney, getParcel, parcelsGeoJSON, permitsGeoJSON,
} from "@/lib/nexus";

const TEXAS_CENTER: [number, number] = [-99.9018, 31.9686];
const TEXAS_BOUNDS: [[number, number], [number, number]] = [[-106.6456, 25.8371], [-93.5083, 36.5007]];

type ColorMode = "zoning" | "value" | "flood" | "score";

const COLOR_MODES: { id: ColorMode; label: string; legend: { color: string; label: string }[] }[] = [
  { id: "zoning", label: "Land use", legend: Object.entries(LAND_USE_COLORS).map(([label, color]) => ({ label, color })) },
  {
    id: "value", label: "Value per acre",
    legend: [
      { color: "#3A86FF", label: "Under $500K" },
      { color: "#00F5D4", label: "$2M" },
      { color: "#FFB703", label: "$6M" },
      { color: "#D4AF37", label: "$12M and up" },
    ],
  },
  { id: "flood", label: "Flood risk", legend: Object.entries(FLOOD_COLORS).map(([label, color]) => ({ label, color })) },
  {
    id: "score", label: "Underutilization",
    legend: [
      { color: "#3A86FF", label: "Low (30)" },
      { color: "#00F5D4", label: "Medium (60)" },
      { color: "#D4AF37", label: "High (90+)" },
    ],
  },
];

const colorExpression = (mode: ColorMode): mapboxgl.Expression => {
  if (mode === "zoning")
    return ["match", ["get", "landUse"], ...Object.entries(LAND_USE_COLORS).flat(), "#94A3B8"] as mapboxgl.Expression;
  if (mode === "flood")
    return ["match", ["get", "floodRisk"], ...Object.entries(FLOOD_COLORS).flat(), "#94A3B8"] as mapboxgl.Expression;
  if (mode === "value")
    return ["interpolate", ["linear"], ["get", "valuePerAcre"], 500000, "#3A86FF", 2000000, "#00F5D4", 6000000, "#FFB703", 12000000, "#D4AF37"];
  return ["interpolate", ["linear"], ["get", "score"], 30, "#3A86FF", 60, "#00F5D4", 90, "#D4AF37"];
};

const TexasMapPage = () => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const hoveredId = useRef<string | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [showLayerPanel, setShowLayerPanel] = useState(false);
  const [showBoundaries, setShowBoundaries] = useState(true);
  const [showPermits, setShowPermits] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [cursorCoords, setCursorCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [hoverParcel, setHoverParcel] = useState<string | null>(null);
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  // The URL setter changes identity on every URL change; the map must not be rebuilt for that.
  const setParamsRef = useRef(setParams);
  setParamsRef.current = setParams;
  const token = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN;

  const colorMode = (COLOR_MODES.find((m) => m.id === params.get("color"))?.id ?? "zoning") as ColorMode;
  const selectedParcel = getParcel(params.get("parcel") ?? undefined);
  const highlightKey = params.get("parcels") ?? "";
  const highlighted = useMemo(
    () => highlightKey.split(",").map((id) => getParcel(id.trim())).filter(Boolean) as typeof PARCELS,
    [highlightKey],
  );

  const setParam = (key: string, value: string | null) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value === null) next.delete(key);
      else next.set(key, value);
      return next;
    }, { replace: true });

  // Create the map once
  useEffect(() => {
    if (!mapContainer.current || map.current) return;
    if (!token) { setMapLoaded(true); return; }

    mapboxgl.accessToken = token;
    const m = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/dark-v11",
      center: TEXAS_CENTER,
      zoom: 5.5,
      maxBounds: TEXAS_BOUNDS,
      attributionControl: false,
    });
    map.current = m;
    m.addControl(new mapboxgl.AttributionControl({ compact: true }), "top-left");

    const select = (id: string) =>
      setParamsRef.current((prev) => {
        const next = new URLSearchParams(prev);
        next.set("parcel", id);
        return next;
      }, { replace: true });

    m.on("load", () => {
      m.addSource("parcels", { type: "geojson", data: parcelsGeoJSON("polygon"), promoteId: "id" });
      m.addSource("parcel-points", { type: "geojson", data: parcelsGeoJSON("point"), promoteId: "id" });
      m.addSource("permits", { type: "geojson", data: permitsGeoJSON() });

      m.addLayer({
        id: "permits-heat", type: "heatmap", source: "permits", layout: { visibility: "none" },
        paint: {
          "heatmap-weight": ["interpolate", ["linear"], ["get", "value"], 0, 0.2, 5000000, 1],
          "heatmap-radius": ["interpolate", ["linear"], ["zoom"], 5, 14, 10, 34, 14, 70],
          "heatmap-intensity": ["interpolate", ["linear"], ["zoom"], 5, 0.8, 12, 1.6],
          "heatmap-opacity": 0.75,
          "heatmap-color": ["interpolate", ["linear"], ["heatmap-density"], 0, "rgba(58,134,255,0)", 0.3, "#3A86FF", 0.6, "#00F5D4", 0.85, "#FFB703", 1, "#D4AF37"],
        },
      });
      m.addLayer({
        id: "parcels-fill", type: "fill", source: "parcels", minzoom: 10,
        paint: {
          "fill-color": colorExpression("zoning"),
          "fill-opacity": ["case", ["boolean", ["feature-state", "hover"], false], 0.85, 0.5],
        },
      });
      m.addLayer({
        id: "parcels-line", type: "line", source: "parcels", minzoom: 10,
        paint: { "line-color": colorExpression("zoning"), "line-width": 1.5 },
      });
      m.addLayer({
        id: "parcel-points", type: "circle", source: "parcel-points", maxzoom: 13,
        paint: {
          "circle-color": colorExpression("zoning"),
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 5, 4, 9, 7, 13, 10],
          "circle-opacity": ["interpolate", ["linear"], ["zoom"], 11.5, 0.9, 13, 0],
          "circle-stroke-color": "#0B0F14",
          "circle-stroke-width": 1,
          "circle-stroke-opacity": ["interpolate", ["linear"], ["zoom"], 11.5, 1, 13, 0],
        },
      });
      m.addLayer({
        id: "highlight-points", type: "circle", source: "parcel-points", maxzoom: 13, filter: ["in", ["get", "id"], ["literal", []]],
        paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 5, 8, 13, 15], "circle-color": "rgba(0,0,0,0)", "circle-stroke-color": "#F8FAFC", "circle-stroke-width": 2 },
      });
      m.addLayer({
        id: "highlight-line", type: "line", source: "parcels", minzoom: 10, filter: ["in", ["get", "id"], ["literal", []]],
        paint: { "line-color": "#F8FAFC", "line-width": 3 },
      });
      setMapLoaded(true);
    });

    const setHover = (id: string | null) => {
      if (hoveredId.current === id) return;
      if (hoveredId.current) {
        m.setFeatureState({ source: "parcels", id: hoveredId.current }, { hover: false });
      }
      hoveredId.current = id;
      if (id) m.setFeatureState({ source: "parcels", id }, { hover: true });
      m.getCanvas().style.cursor = id ? "pointer" : "";
      setHoverParcel(id);
    };

    ["parcels-fill", "parcel-points"].forEach((layer) => {
      m.on("mousemove", layer, (e) => setHover(((e.features?.[0] as any)?.properties?.id as string) ?? null));
      m.on("mouseleave", layer, () => setHover(null));
      m.on("click", layer, (e) => {
        const id = (e.features?.[0] as any)?.properties?.id as string | undefined;
        if (id) select(id);
      });
    });
    m.on("mousemove", (e) => setCursorCoords({ lat: e.lngLat.lat, lng: e.lngLat.lng }));

    return () => { m.remove(); map.current = null; setMapLoaded(false); };
  }, [token]);

  // Colour mode
  useEffect(() => {
    const m = map.current;
    if (!m || !mapLoaded || !m.getLayer("parcels-fill")) return;
    const expr = colorExpression(colorMode);
    m.setPaintProperty("parcels-fill", "fill-color", expr);
    m.setPaintProperty("parcels-line", "line-color", expr);
    m.setPaintProperty("parcel-points", "circle-color", expr);
  }, [colorMode, mapLoaded]);

  // Layer visibility
  useEffect(() => {
    const m = map.current;
    if (!m || !mapLoaded || !m.getLayer("parcels-fill")) return;
    ["parcels-fill", "parcels-line", "parcel-points"].forEach((id) =>
      m.setLayoutProperty(id, "visibility", showBoundaries ? "visible" : "none"));
    m.setLayoutProperty("permits-heat", "visibility", showPermits ? "visible" : "none");
  }, [showBoundaries, showPermits, mapLoaded]);

  // Highlighted set from the AI console or the builder pages
  useEffect(() => {
    const m = map.current;
    if (!m || !mapLoaded || !m.getLayer("highlight-line")) return;
    const ids = highlighted.map((p) => p.id);
    const filter = ["in", ["get", "id"], ["literal", ids]] as mapboxgl.Expression;
    m.setFilter("highlight-line", filter);
    m.setFilter("highlight-points", filter);
    const bounds = boundsOf(highlighted);
    if (bounds) m.fitBounds(bounds, { padding: 90, maxZoom: 15, duration: 1400 });
  }, [highlighted, mapLoaded]);

  // Selected parcel
  const selectedId = selectedParcel?.id;
  useEffect(() => {
    const m = map.current;
    const parcel = getParcel(selectedId);
    if (!m || !mapLoaded || !parcel) return;
    m.flyTo({ center: [parcel.lng, parcel.lat], zoom: Math.max(m.getZoom(), 15), duration: 1400 });
  }, [selectedId, mapLoaded]);

  const handleResetView = () => {
    setParams(new URLSearchParams(colorMode === "zoning" ? {} : { color: colorMode }), { replace: true });
    map.current?.flyTo({ center: TEXAS_CENTER, zoom: 5.5, duration: 1000 });
  };

  const flyToCounty = (name: string) => {
    const bounds = boundsOf(PARCELS.filter((p) => p.county === name));
    if (bounds) map.current?.fitBounds(bounds, { padding: 80, duration: 1400 });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = searchQuery.trim();
    if (!text) return;
    const match = getParcel(text) ?? PARCELS.find((p) => `${p.address} ${p.city}`.toLowerCase().includes(text.toLowerCase()));
    if (match) {
      setParam("parcel", match.id);
      setSearchQuery("");
    } else {
      navigate(`/ai-console?q=${encodeURIComponent(text)}`);
    }
  };

  const activeMode = COLOR_MODES.find((mode) => mode.id === colorMode)!;
  const hovered = getParcel(hoverParcel ?? undefined);

  return (
    <Layout fullScreen>
      <div className="relative h-[calc(100vh-64px)] w-full overflow-hidden">
        <div ref={mapContainer} className="absolute inset-0" data-testid="map-canvas" />

        <AnimatePresence>
          {!mapLoaded && (
            <motion.div initial={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-50">
              <SkeletonMap />
            </motion.div>
          )}
        </AnimatePresence>

        {mapLoaded && !token && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/95 z-10">
            <div className="text-center max-w-md p-8">
              <Building2 className="h-12 w-12 text-primary/50 mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Map Configuration Required</h2>
              <p className="text-muted-foreground">Add Mapbox token to enable the map.</p>
            </div>
          </div>
        )}

        <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-background/60 to-transparent pointer-events-none z-10" />

        <div className="absolute bottom-4 left-4 z-20 pointer-events-none">
          <Logo variant="watermark" animate={false} />
        </div>

        {/* Search */}
        <motion.form onSubmit={handleSearchSubmit} initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="absolute top-4 left-4 right-20 md:left-1/2 md:-translate-x-1/2 md:max-w-lg z-30">
          <div className="glass-strong rounded-lg border border-primary/20 p-2 flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground ml-2" />
            <input type="text" aria-label="Search the map" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search address or parcel ID, or ask a question..." className="flex-1 bg-transparent border-none outline-none text-sm px-2 py-2" />
            <Button type="submit" size="sm" variant="ghost" className="text-primary" aria-label="Search"><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </motion.form>

        {/* Map Controls */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="absolute top-20 right-4 flex flex-col gap-2 z-30">
          <Button size="icon" variant="outline" aria-label="Zoom in" onClick={() => map.current?.zoomIn()} className="glass border-border/50 hover:border-primary/30"><ZoomIn className="h-4 w-4" /></Button>
          <Button size="icon" variant="outline" aria-label="Zoom out" onClick={() => map.current?.zoomOut()} className="glass border-border/50 hover:border-primary/30"><ZoomOut className="h-4 w-4" /></Button>
          <Button size="icon" variant="outline" aria-label="Reset view" onClick={handleResetView} className="glass border-border/50 hover:border-primary/30"><RotateCcw className="h-4 w-4" /></Button>
          <div className="h-px bg-border my-1" />
          <Button size="icon" variant="outline" aria-label="Map layers" onClick={() => setShowLayerPanel(!showLayerPanel)} className={`glass border-border/50 ${showLayerPanel ? "border-primary/50 bg-primary/10" : ""}`}><Layers className="h-4 w-4" /></Button>
        </motion.div>

        {/* Layer Panel */}
        <AnimatePresence>
          {showLayerPanel && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="absolute top-20 right-16 w-60 z-30">
              <Card className="glass-strong border-primary/20">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Map Layers</span>
                    <Button size="icon" variant="ghost" aria-label="Close layers" onClick={() => setShowLayerPanel(false)} className="h-6 w-6"><X className="h-3 w-3" /></Button>
                  </div>
                  <label className="flex items-center justify-between text-sm">
                    Parcel boundaries
                    <Switch checked={showBoundaries} onCheckedChange={setShowBoundaries} />
                  </label>
                  <label className="flex items-center justify-between text-sm">
                    Permit density
                    <Switch checked={showPermits} onCheckedChange={setShowPermits} />
                  </label>
                  <div className="pt-2 border-t border-border/40">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Color parcels by</p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {COLOR_MODES.map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          aria-pressed={colorMode === mode.id}
                          onClick={() => setParam("color", mode.id === "zoning" ? null : mode.id)}
                          className={`rounded-md border px-2 py-1.5 text-xs transition-colors ${colorMode === mode.id ? "border-primary/60 bg-primary/15 text-primary" : "border-border/50 text-muted-foreground hover:text-foreground"}`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Highlighted set banner */}
        {highlighted.length > 0 && !selectedParcel && (
          <div className="absolute top-20 left-4 z-30 glass-strong rounded-lg border border-primary/20 px-3 py-2 text-xs flex items-center gap-2">
            <span className="text-primary font-mono">{highlighted.length}</span>
            <span className="text-muted-foreground">parcels highlighted from your query</span>
            <Button size="icon" variant="ghost" aria-label="Clear highlight" onClick={() => setParam("parcels", null)} className="h-5 w-5"><X className="h-3 w-3" /></Button>
          </div>
        )}

        {/* Parcel Panel */}
        <AnimatePresence>
          {selectedParcel && (
            <motion.div key={selectedParcel.id} initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} className="absolute top-20 left-4 w-80 max-w-[calc(100%-5rem)] z-30" data-testid="parcel-panel">
              <Card className="glass-strong border-primary/20 intelligence-ring">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30 font-mono text-xs">{selectedParcel.id}</Badge>
                    <Button size="icon" variant="ghost" aria-label="Close parcel" onClick={() => setParam("parcel", null)} className="h-6 w-6"><X className="h-3 w-3" /></Button>
                  </div>
                  <h3 className="font-semibold mb-1 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary" />
                    {selectedParcel.address}
                  </h3>
                  <p className="text-xs text-muted-foreground mb-4">{selectedParcel.city} · {selectedParcel.county} County · {selectedParcel.landUse}</p>
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    {[
                      ["Market Value", formatMoney(selectedParcel.totalValue), "text-primary"],
                      ["Acreage", String(selectedParcel.acres), ""],
                      ["Zoning", `${selectedParcel.zoning} · ${ZONING_RULES[selectedParcel.zoning]?.name ?? ""}`, ""],
                      ["Flood Risk", selectedParcel.floodRisk, ""],
                      ["Underutilization", `${selectedParcel.score} / 100`, "text-accent"],
                      ["Owner", selectedParcel.owner.name, ""],
                    ].map(([label, value, tone]) => (
                      <div key={label} className="p-2 rounded-lg bg-muted/30 min-w-0">
                        <p className="text-[10px] text-muted-foreground uppercase">{label}</p>
                        <p className={`text-sm font-bold truncate ${tone}`} title={value}>{value}</p>
                      </div>
                    ))}
                  </div>
                  <Button asChild className="w-full btn-premium text-background text-xs" size="sm">
                    <Link to={`/parcel/${selectedParcel.id}`}>
                      <span className="relative z-10 flex items-center gap-1">View Full Details<ChevronRight className="h-3 w-3" /></span>
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* County jump */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 glass rounded-lg px-2 py-1.5 flex items-center gap-1">
          {COUNTIES.map((county) => (
            <Button key={county.name} size="sm" variant="ghost" onClick={() => flyToCounty(county.name)} className="h-7 px-2 text-xs hover:text-primary">
              {county.name}
              <span className="ml-1 font-mono text-muted-foreground">{PARCELS.filter((p) => p.county === county.name).length}</span>
            </Button>
          ))}
        </div>

        {/* Legend */}
        <div className="absolute bottom-16 right-4 z-20 glass rounded-lg px-3 py-2 text-xs hidden sm:block" data-testid="map-legend">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5">{activeMode.label}</p>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1">
            {activeMode.legend.map((item) => (
              <div key={item.label} className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: item.color }} />
                <span className="text-muted-foreground">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Status Bar */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="absolute bottom-4 right-4 hidden md:flex items-center gap-3 z-20">
          {cursorCoords && (
            <div className="glass rounded-lg px-3 py-2 text-xs font-mono text-muted-foreground">
              <Compass className="h-3 w-3 inline mr-2" />
              {cursorCoords.lat.toFixed(4)}, {cursorCoords.lng.toFixed(4)}
              {hovered && <span className="ml-2 text-primary">{hovered.id} · {hovered.zoning}</span>}
            </div>
          )}
          <div className="glass rounded-lg px-3 py-2 text-xs">
            <Database className="h-3 w-3 inline mr-2 text-primary" />
            <span className="font-mono text-primary">{PARCELS.length}</span>
            <span className="text-muted-foreground ml-1">sample parcels · {PERMITS.length} permits</span>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
};

export default TexasMapPage;
