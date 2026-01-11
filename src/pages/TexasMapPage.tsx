import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { 
  Layers, 
  ZoomIn, 
  ZoomOut, 
  Locate,
  X,
  ChevronRight,
  Building2,
  DollarSign,
  FileText,
  TrendingUp
} from "lucide-react";
import nexusLogoWatermark from "@/assets/nexus-logo-watermark.png";

// Texas center coordinates
const TEXAS_CENTER: [number, number] = [-99.9018, 31.9686];
const TEXAS_BOUNDS: [[number, number], [number, number]] = [
  [-106.6456, 25.8371], // Southwest
  [-93.5083, 36.5007],  // Northeast
];

const mapLayers = [
  { id: "parcels", label: "Parcels", color: "hsl(43, 56%, 52%)" },
  { id: "zoning", label: "Zoning", color: "hsl(168, 100%, 48%)" },
  { id: "flood", label: "Flood Zones", color: "hsl(217, 100%, 62%)" },
  { id: "value", label: "Value/Acre", color: "hsl(43, 100%, 51%)" },
  { id: "permits", label: "Permits", color: "hsl(0, 84%, 60%)" },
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
  const [mapLoaded, setMapLoaded] = useState(false);
  const [activeLayers, setActiveLayers] = useState<string[]>(["parcels"]);
  const [showLayerPanel, setShowLayerPanel] = useState(false);
  const [selectedParcel, setSelectedParcel] = useState<ParcelInfo | null>(null);

  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    // Get token from environment
    const token = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN;
    
    if (!token) {
      console.warn("Mapbox token not found. Map will not render.");
      return;
    }

    mapboxgl.accessToken = token;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/dark-v11",
      center: TEXAS_CENTER,
      zoom: 5.5,
      maxBounds: TEXAS_BOUNDS,
      attributionControl: false,
    });

    map.current.addControl(
      new mapboxgl.AttributionControl({ compact: true }),
      "bottom-right"
    );

    map.current.on("load", () => {
      setMapLoaded(true);
      
      // Add Texas boundary outline (placeholder - would connect to real data)
      // This would be replaced with actual PostGIS data from Supabase
    });

    // Cleanup
    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  const handleZoomIn = () => map.current?.zoomIn();
  const handleZoomOut = () => map.current?.zoomOut();
  const handleResetView = () => {
    map.current?.flyTo({
      center: TEXAS_CENTER,
      zoom: 5.5,
      duration: 1500,
    });
  };

  const toggleLayer = (layerId: string) => {
    setActiveLayers((prev) =>
      prev.includes(layerId)
        ? prev.filter((id) => id !== layerId)
        : [...prev, layerId]
    );
  };

  // Demo parcel selection (would be replaced with real click handler)
  const handleDemoParcelClick = () => {
    setSelectedParcel({
      id: "TX-TRAVIS-001234",
      address: "1234 Congress Ave, Austin, TX 78701",
      county: "Travis",
      acres: 0.45,
      landValue: 850000,
      totalValue: 2400000,
      zoning: "CBD-Central Business District",
      owner: "Austin Holdings LLC",
    });
  };

  return (
    <Layout fullScreen>
      <div className="relative h-[calc(100vh-64px)] w-full">
        {/* Map Container */}
        <div ref={mapContainer} className="absolute inset-0" />

        {/* Loading State */}
        {!mapLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-background">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-muted-foreground">Loading Texas Intelligence Map...</p>
            </div>
          </div>
        )}

        {/* Watermark */}
        <img
          src={nexusLogoWatermark}
          alt=""
          className="absolute bottom-4 left-4 h-16 md:h-20 watermark"
          aria-hidden="true"
        />

        {/* Map Controls */}
        <div className="absolute top-4 right-4 flex flex-col gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={handleZoomIn}
            className="glass-strong border-border/50 hover:border-primary/50"
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={handleZoomOut}
            className="glass-strong border-border/50 hover:border-primary/50"
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={handleResetView}
            className="glass-strong border-border/50 hover:border-primary/50"
          >
            <Locate className="h-4 w-4" />
          </Button>
          <div className="h-px bg-border my-1" />
          <Button
            variant="outline"
            size="icon"
            onClick={() => setShowLayerPanel(!showLayerPanel)}
            className={`glass-strong border-border/50 ${showLayerPanel ? "border-primary bg-primary/10" : "hover:border-primary/50"}`}
          >
            <Layers className="h-4 w-4" />
          </Button>
        </div>

        {/* Layer Panel */}
        <AnimatePresence>
          {showLayerPanel && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="absolute top-4 right-16 w-56 glass-strong rounded-lg border border-border/50 p-4"
            >
              <h3 className="text-sm font-semibold mb-3">Map Layers</h3>
              <div className="space-y-2">
                {mapLayers.map((layer) => (
                  <button
                    key={layer.id}
                    onClick={() => toggleLayer(layer.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                      activeLayers.includes(layer.id)
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-muted/50"
                    }`}
                  >
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: layer.color }}
                    />
                    {layer.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search/Query Bar */}
        <div className="absolute top-4 left-4 right-20 md:right-auto md:w-96">
          <div className="glass-strong rounded-lg border border-border/50 p-2">
            <input
              type="text"
              placeholder="Search address, parcel ID, or ask AI..."
              className="w-full bg-transparent border-none outline-none text-sm text-foreground placeholder:text-muted-foreground px-3 py-2"
            />
          </div>
        </div>

        {/* Demo Button (temporary) */}
        <div className="absolute bottom-20 left-4">
          <Button
            onClick={handleDemoParcelClick}
            className="glass-strong border border-primary/30 text-primary hover:bg-primary/10"
          >
            View Demo Parcel
          </Button>
        </div>

        {/* Parcel Intelligence Panel */}
        <AnimatePresence>
          {selectedParcel && (
            <motion.div
              initial={{ opacity: 0, x: 300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 300 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute top-0 right-0 bottom-0 w-full md:w-96 glass-strong border-l border-border/50 overflow-y-auto"
            >
              <div className="p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <p className="text-xs text-primary font-medium mb-1">
                      PARCEL INTELLIGENCE
                    </p>
                    <h2 className="text-lg font-semibold">{selectedParcel.id}</h2>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setSelectedParcel(null)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>

                {/* Address */}
                <div className="mb-6">
                  <p className="text-sm text-foreground">{selectedParcel.address}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {selectedParcel.county} County, Texas
                  </p>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="p-3 rounded-lg bg-muted/30 border border-border/50">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                      <DollarSign className="h-3 w-3" />
                      Total Value
                    </div>
                    <p className="text-lg font-semibold text-primary">
                      ${selectedParcel.totalValue.toLocaleString()}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/30 border border-border/50">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                      <Building2 className="h-3 w-3" />
                      Land Area
                    </div>
                    <p className="text-lg font-semibold">
                      {selectedParcel.acres} acres
                    </p>
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-4">
                  <div className="p-4 rounded-lg border border-border/50">
                    <div className="flex items-center gap-2 text-sm font-medium mb-3">
                      <FileText className="h-4 w-4 text-primary" />
                      Property Details
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Zoning</span>
                        <span>{selectedParcel.zoning}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Land Value</span>
                        <span>${selectedParcel.landValue.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Owner</span>
                        <span className="text-right">{selectedParcel.owner}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg border border-border/50">
                    <div className="flex items-center gap-2 text-sm font-medium mb-3">
                      <TrendingUp className="h-4 w-4 text-accent" />
                      Market Insights
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Connect to Supabase to view real-time market analytics,
                      appreciation trends, and AI-powered insights.
                    </p>
                  </div>
                </div>

                {/* Action Button */}
                <Button className="w-full mt-6 btn-premium text-primary-foreground font-medium">
                  View Full Report
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
};

export default TexasMapPage;
