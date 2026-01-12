/**
 * Texas Map Page - Cinematic Intelligence Map
 * Edge-to-edge, intelligence panels, coordinates, parcel counter
 */

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Logo } from "@/components/Logo";
import { SkeletonMap } from "@/components/LoadingStates";
import { 
  Layers, ZoomIn, ZoomOut, RotateCcw, X, ChevronRight,
  Building2, DollarSign, FileText, TrendingUp, Search, Compass, Database, MapPin
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const TEXAS_CENTER: [number, number] = [-99.9018, 31.9686];
const TEXAS_BOUNDS: [[number, number], [number, number]] = [[-106.6456, 25.8371], [-93.5083, 36.5007]];

const TEXAS_COUNTIES = [
  { name: "Travis", fips: "48453", center: [-97.7431, 30.2672], population: 1290188 },
  { name: "Harris", fips: "48201", center: [-95.3698, 29.7604], population: 4731145 },
  { name: "Dallas", fips: "48113", center: [-96.7970, 32.7767], population: 2613539 },
  { name: "Bexar", fips: "48029", center: [-98.4936, 29.4241], population: 2009324 },
  { name: "Tarrant", fips: "48439", center: [-97.3308, 32.7555], population: 2110640 },
  { name: "Collin", fips: "48085", center: [-96.5785, 33.1972], population: 1064465 },
];

const mapLayers = [
  { id: "parcels", name: "Parcels", color: "primary" },
  { id: "zoning", name: "Zoning", color: "accent" },
  { id: "permits", name: "Permits", color: "secondary" },
  { id: "heatmap", name: "Value Heatmap", color: "plasma" },
];

interface ParcelInfo {
  id: string;
  address: string;
  county: string;
  acres: number;
  landValue: number;
  totalValue: number;
  zoning: string;
  owner: string;
}

const TexasMapPage = () => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [activeLayers, setActiveLayers] = useState<string[]>(["parcels"]);
  const [showLayerPanel, setShowLayerPanel] = useState(false);
  const [selectedParcel, setSelectedParcel] = useState<ParcelInfo | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [cursorCoords, setCursorCoords] = useState<{ lat: number; lng: number } | null>(null);
  const navigate = useNavigate();

  const addCountyMarkers = useCallback(() => {
    if (!map.current) return;
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    TEXAS_COUNTIES.forEach((county) => {
      const el = document.createElement("div");
      el.innerHTML = `<div class="w-8 h-8 rounded-full bg-primary/80 border-2 border-primary flex items-center justify-center cursor-pointer hover:scale-110 transition-transform" style="box-shadow: 0 0 15px hsl(43 56% 52% / 0.4);"><span class="text-[10px] font-bold text-primary-foreground">${county.name.slice(0, 2)}</span></div>`;
      el.addEventListener("click", () => {
        map.current?.flyTo({ center: county.center as [number, number], zoom: 9, duration: 1500 });
        setSelectedParcel({
          id: `TX-${county.name.toUpperCase()}-001234`,
          address: `123 Main St, ${county.name}, TX`,
          county: county.name,
          acres: 2.45,
          landValue: 850000,
          totalValue: 2400000,
          zoning: "C-1",
          owner: `${county.name} Holdings LLC`,
        });
      });
      markersRef.current.push(new mapboxgl.Marker({ element: el }).setLngLat(county.center as [number, number]).addTo(map.current!));
    });
  }, []);

  useEffect(() => {
    if (!mapContainer.current || map.current) return;
    const token = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN;
    if (!token) { setMapLoaded(true); return; }

    mapboxgl.accessToken = token;
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/dark-v11",
      center: TEXAS_CENTER,
      zoom: 5.5,
      maxBounds: TEXAS_BOUNDS,
      attributionControl: false,
    });

    map.current.on("load", () => {
      setMapLoaded(true);
      map.current!.addSource("texas-outline", {
        type: "geojson",
        data: { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [[[-106.6, 31.9], [-103.0, 36.5], [-100.0, 36.5], [-94.4, 33.6], [-93.5, 31.0], [-94.0, 29.5], [-97.0, 26.0], [-99.0, 26.0], [-101.0, 29.8], [-104.0, 29.5], [-106.5, 31.8], [-106.6, 31.9]]] } }
      });
      map.current!.addLayer({ id: "texas-outline-layer", type: "line", source: "texas-outline", paint: { "line-color": "#D4AF37", "line-width": 2, "line-opacity": 0.6 } });
      map.current!.addLayer({ id: "texas-fill-layer", type: "fill", source: "texas-outline", paint: { "fill-color": "#D4AF37", "fill-opacity": 0.05 } });
      addCountyMarkers();
    });

    map.current.on("mousemove", (e) => setCursorCoords({ lat: e.lngLat.lat, lng: e.lngLat.lng }));

    return () => { markersRef.current.forEach(m => m.remove()); map.current?.remove(); map.current = null; };
  }, [addCountyMarkers]);

  const handleZoomIn = () => map.current?.zoomIn();
  const handleZoomOut = () => map.current?.zoomOut();
  const handleResetView = () => { setSelectedParcel(null); map.current?.flyTo({ center: TEXAS_CENTER, zoom: 5.5, duration: 1000 }); };
  const toggleLayer = (id: string) => setActiveLayers(prev => prev.includes(id) ? prev.filter(l => l !== id) : [...prev, id]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) navigate(`/ai-console?q=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <Layout fullScreen>
      <div className="relative h-[calc(100vh-64px)] w-full overflow-hidden">
        <div ref={mapContainer} className="absolute inset-0" />

        {/* Loading */}
        <AnimatePresence>
          {!mapLoaded && (
            <motion.div initial={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-50">
              <SkeletonMap />
            </motion.div>
          )}
        </AnimatePresence>

        {/* No Token */}
        {mapLoaded && !import.meta.env.VITE_MAPBOX_ACCESS_TOKEN && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/95 z-10">
            <div className="text-center max-w-md p-8">
              <Building2 className="h-12 w-12 text-primary/50 mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Map Configuration Required</h2>
              <p className="text-muted-foreground">Add Mapbox token to enable the map.</p>
            </div>
          </div>
        )}

        {/* Top gradient */}
        <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-background/60 to-transparent pointer-events-none z-10" />

        {/* Watermark */}
        <div className="absolute bottom-4 left-4 z-20 pointer-events-none">
          <Logo variant="watermark" animate={false} />
        </div>

        {/* Search */}
        <motion.form onSubmit={handleSearchSubmit} initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="absolute top-4 left-4 right-20 md:left-1/2 md:-translate-x-1/2 md:max-w-lg z-30">
          <div className="glass-strong rounded-lg border border-primary/20 p-2 flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground ml-2" />
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search address, parcel, or ask AI..." className="flex-1 bg-transparent border-none outline-none text-sm px-2 py-2" />
            <Button type="submit" size="sm" variant="ghost" className="text-primary"><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </motion.form>

        {/* Map Controls */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="absolute top-20 right-4 flex flex-col gap-2 z-30">
          <Button size="icon" variant="outline" onClick={handleZoomIn} className="glass border-border/50 hover:border-primary/30"><ZoomIn className="h-4 w-4" /></Button>
          <Button size="icon" variant="outline" onClick={handleZoomOut} className="glass border-border/50 hover:border-primary/30"><ZoomOut className="h-4 w-4" /></Button>
          <Button size="icon" variant="outline" onClick={handleResetView} className="glass border-border/50 hover:border-primary/30"><RotateCcw className="h-4 w-4" /></Button>
          <div className="h-px bg-border my-1" />
          <Button size="icon" variant="outline" onClick={() => setShowLayerPanel(!showLayerPanel)} className={`glass border-border/50 ${showLayerPanel ? 'border-primary/50 bg-primary/10' : ''}`}><Layers className="h-4 w-4" /></Button>
        </motion.div>

        {/* Layer Panel */}
        <AnimatePresence>
          {showLayerPanel && (
            <motion.div initial={{ opacity: 0, x: 20, scale: 0.95 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: 20, scale: 0.95 }} className="absolute top-20 right-16 w-52 z-30">
              <Card className="glass-strong border-primary/20">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Map Layers</span>
                    <Button size="icon" variant="ghost" onClick={() => setShowLayerPanel(false)} className="h-6 w-6"><X className="h-3 w-3" /></Button>
                  </div>
                  {mapLayers.map((layer) => (
                    <div key={layer.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full bg-${layer.color}`} />
                        <span className="text-sm">{layer.name}</span>
                      </div>
                      <Switch checked={activeLayers.includes(layer.id)} onCheckedChange={() => toggleLayer(layer.id)} />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Parcel Panel */}
        <AnimatePresence>
          {selectedParcel && (
            <motion.div initial={{ opacity: 0, x: -50, scale: 0.95 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: -50, scale: 0.95 }} className="absolute top-20 left-4 w-80 z-30">
              <Card className="glass-strong border-primary/20 intelligence-ring">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30 font-mono text-xs">{selectedParcel.id}</Badge>
                    <Button size="icon" variant="ghost" onClick={() => setSelectedParcel(null)} className="h-6 w-6"><X className="h-3 w-3" /></Button>
                  </div>

                  <h3 className="font-semibold mb-1 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary" />
                    {selectedParcel.address.split(",")[0]}
                  </h3>
                  <p className="text-xs text-muted-foreground mb-4">{selectedParcel.county} County</p>

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="p-2 rounded-lg bg-muted/30">
                      <p className="text-[10px] text-muted-foreground uppercase">Market Value</p>
                      <p className="text-sm font-bold text-primary">${(selectedParcel.totalValue / 1000000).toFixed(2)}M</p>
                    </div>
                    <div className="p-2 rounded-lg bg-muted/30">
                      <p className="text-[10px] text-muted-foreground uppercase">Acreage</p>
                      <p className="text-sm font-bold">{selectedParcel.acres}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-muted/30">
                      <p className="text-[10px] text-muted-foreground uppercase">Zoning</p>
                      <p className="text-sm font-bold">{selectedParcel.zoning}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-muted/30">
                      <p className="text-[10px] text-muted-foreground uppercase">Owner</p>
                      <p className="text-sm font-bold truncate">{selectedParcel.owner.split(" ")[0]}</p>
                    </div>
                  </div>

                  <Button className="w-full btn-premium text-background text-xs" size="sm" onClick={() => navigate(`/parcel/${selectedParcel.id}`)}>
                    <span className="relative z-10 flex items-center gap-1">View Full Details<ChevronRight className="h-3 w-3" /></span>
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Status Bar */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="absolute bottom-4 right-4 flex items-center gap-3 z-20">
          {cursorCoords && (
            <div className="glass rounded-lg px-3 py-2 text-xs font-mono text-muted-foreground">
              <Compass className="h-3 w-3 inline mr-2" />
              {cursorCoords.lat.toFixed(4)}, {cursorCoords.lng.toFixed(4)}
            </div>
          )}
          <div className="glass rounded-lg px-3 py-2 text-xs">
            <Database className="h-3 w-3 inline mr-2 text-primary" />
            <span className="font-mono text-primary">28,423,156</span>
            <span className="text-muted-foreground ml-1">parcels</span>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
};

export default TexasMapPage;
