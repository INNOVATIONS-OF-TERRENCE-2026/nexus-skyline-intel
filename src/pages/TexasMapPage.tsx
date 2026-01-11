import { useEffect, useRef, useState, useCallback } from "react";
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
  TrendingUp,
  Search
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import nexusLogoWatermark from "@/assets/nexus-logo-watermark.png";

// Texas center coordinates
const TEXAS_CENTER: [number, number] = [-99.9018, 31.9686];
const TEXAS_BOUNDS: [[number, number], [number, number]] = [
  [-106.6456, 25.8371],
  [-93.5083, 36.5007],
];

// Major Texas county centroids for demo
const TEXAS_COUNTIES = [
  { name: "Travis", fips: "48453", center: [-97.7431, 30.2672], population: 1290188 },
  { name: "Harris", fips: "48201", center: [-95.3698, 29.7604], population: 4731145 },
  { name: "Dallas", fips: "48113", center: [-96.7970, 32.7767], population: 2613539 },
  { name: "Bexar", fips: "48029", center: [-98.4936, 29.4241], population: 2009324 },
  { name: "Tarrant", fips: "48439", center: [-97.3308, 32.7555], population: 2110640 },
  { name: "Collin", fips: "48085", center: [-96.5785, 33.1972], population: 1064465 },
  { name: "Denton", fips: "48121", center: [-97.1314, 33.2148], population: 906422 },
  { name: "Hidalgo", fips: "48215", center: [-98.1614, 26.2034], population: 870781 },
  { name: "Fort Bend", fips: "48157", center: [-95.7562, 29.5693], population: 822779 },
  { name: "El Paso", fips: "48141", center: [-106.4850, 31.7619], population: 865657 },
  { name: "Williamson", fips: "48491", center: [-97.6010, 30.6483], population: 609017 },
  { name: "Montgomery", fips: "48339", center: [-95.5030, 30.3000], population: 620443 },
];

const mapLayers = [
  { id: "counties", label: "Counties", color: "hsl(43, 56%, 52%)" },
  { id: "parcels", label: "Parcels", color: "hsl(168, 100%, 48%)" },
  { id: "zoning", label: "Zoning", color: "hsl(217, 100%, 62%)" },
  { id: "flood", label: "Flood Zones", color: "hsl(200, 100%, 50%)" },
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

interface CountyInfo {
  name: string;
  fips: string;
  population: number;
}

const TexasMapPage = () => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [activeLayers, setActiveLayers] = useState<string[]>(["counties"]);
  const [showLayerPanel, setShowLayerPanel] = useState(false);
  const [selectedParcel, setSelectedParcel] = useState<ParcelInfo | null>(null);
  const [selectedCounty, setSelectedCounty] = useState<CountyInfo | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const addCountyMarkers = useCallback(() => {
    if (!map.current) return;

    // Clear existing markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    TEXAS_COUNTIES.forEach((county) => {
      // Create custom marker element
      const el = document.createElement("div");
      el.className = "county-marker";
      el.innerHTML = `
        <div class="w-8 h-8 rounded-full bg-primary/80 border-2 border-primary flex items-center justify-center cursor-pointer hover:scale-110 transition-transform shadow-lg" style="box-shadow: 0 0 15px hsl(43 56% 52% / 0.4);">
          <span class="text-[10px] font-bold text-primary-foreground">${county.name.slice(0, 2)}</span>
        </div>
      `;

      el.addEventListener("click", () => {
        setSelectedCounty({
          name: county.name,
          fips: county.fips,
          population: county.population,
        });

        map.current?.flyTo({
          center: county.center as [number, number],
          zoom: 9,
          duration: 1500,
        });
      });

      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat(county.center as [number, number])
        .addTo(map.current!);

      markersRef.current.push(marker);
    });
  }, []);

  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    const token = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN;
    
    if (!token) {
      console.warn("Mapbox token not found. Using placeholder.");
      setMapLoaded(true);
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

      // Add Texas outline
      map.current!.addSource("texas-outline", {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: {
            type: "Polygon",
            coordinates: [[
              [-106.6456, 31.8],
              [-103.0, 32.0],
              [-103.0, 36.5],
              [-100.0, 36.5],
              [-100.0, 34.5],
              [-94.5, 33.6],
              [-94.0, 29.5],
              [-97.0, 26.0],
              [-99.0, 26.0],
              [-101.5, 29.8],
              [-106.5, 31.8],
              [-106.6456, 31.8],
            ]],
          },
        },
      });

      map.current!.addLayer({
        id: "texas-outline-layer",
        type: "line",
        source: "texas-outline",
        paint: {
          "line-color": "#D4AF37",
          "line-width": 2,
          "line-opacity": 0.6,
        },
      });

      map.current!.addLayer({
        id: "texas-fill-layer",
        type: "fill",
        source: "texas-outline",
        paint: {
          "fill-color": "#D4AF37",
          "fill-opacity": 0.05,
        },
      });

      addCountyMarkers();
    });

    return () => {
      markersRef.current.forEach(marker => marker.remove());
      map.current?.remove();
      map.current = null;
    };
  }, [addCountyMarkers]);

  const handleZoomIn = () => map.current?.zoomIn();
  const handleZoomOut = () => map.current?.zoomOut();
  const handleResetView = () => {
    setSelectedCounty(null);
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

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/ai-console?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <Layout fullScreen>
      <div className="relative h-[calc(100vh-64px)] w-full">
        {/* Map Container */}
        <div ref={mapContainer} className="absolute inset-0" />

        {/* Loading State */}
        {!mapLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-background z-20">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-muted-foreground">Loading Texas Intelligence Map...</p>
            </div>
          </div>
        )}

        {/* No Token Fallback */}
        {mapLoaded && !import.meta.env.VITE_MAPBOX_ACCESS_TOKEN && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/95 z-10">
            <div className="text-center max-w-md p-8">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Building2 className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-xl font-semibold mb-2">Map Configuration Required</h2>
              <p className="text-muted-foreground mb-4">
                Add your Mapbox access token to enable the interactive Texas map.
              </p>
              <Button
                onClick={handleDemoParcelClick}
                className="btn-premium text-primary-foreground"
              >
                View Demo Parcel
              </Button>
            </div>
          </div>
        )}

        {/* Watermark */}
        <img
          src={nexusLogoWatermark}
          alt=""
          className="absolute bottom-4 left-4 h-16 md:h-20 watermark pointer-events-none"
          aria-hidden="true"
        />

        {/* Map Controls */}
        <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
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
              className="absolute top-4 right-16 w-56 glass-strong rounded-lg border border-border/50 p-4 z-10"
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

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="absolute top-4 left-4 right-20 md:right-auto md:w-96 z-10">
          <div className="glass-strong rounded-lg border border-border/50 p-2 flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground ml-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search address, parcel ID, or ask AI..."
              className="flex-1 bg-transparent border-none outline-none text-sm text-foreground placeholder:text-muted-foreground px-2 py-2"
            />
            <Button type="submit" size="sm" variant="ghost" className="text-primary">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </form>

        {/* County Info Card */}
        <AnimatePresence>
          {selectedCounty && !selectedParcel && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="absolute bottom-24 left-4 w-72 glass-strong rounded-lg border border-border/50 p-4 z-10"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-xs text-primary font-medium">COUNTY</p>
                  <h3 className="text-lg font-semibold">{selectedCounty.name}</h3>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSelectedCounty(null)}
                  className="h-6 w-6 text-muted-foreground"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">FIPS Code</span>
                  <span>{selectedCounty.fips}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Population</span>
                  <span>{selectedCounty.population.toLocaleString()}</span>
                </div>
              </div>
              <Button
                onClick={handleDemoParcelClick}
                size="sm"
                className="w-full mt-4 btn-premium text-primary-foreground"
              >
                View Demo Parcel
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Parcel Intelligence Panel */}
        <AnimatePresence>
          {selectedParcel && (
            <motion.div
              initial={{ opacity: 0, x: 300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 300 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute top-0 right-0 bottom-0 w-full md:w-96 glass-strong border-l border-border/50 overflow-y-auto z-20"
            >
              <div className="p-6">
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

                <div className="mb-6">
                  <p className="text-sm text-foreground">{selectedParcel.address}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {selectedParcel.county} County, Texas
                  </p>
                </div>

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
