import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Building2, 
  DollarSign, 
  FileText, 
  TrendingUp, 
  MapPin,
  Calendar,
  User,
  Layers,
  Droplets,
  Sparkles,
  ArrowUpRight,
  Loader2
} from "lucide-react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Demo data - would come from API
const demoParcel = {
  id: "TX-TRAVIS-001234",
  address: "1234 Congress Ave",
  city: "Austin",
  state: "TX",
  zip: "78701",
  county: "Travis",
  countyFips: "48453",
  acres: 0.45,
  landUse: "Commercial",
  zoning: "CBD - Central Business District",
  floodZone: "Zone X (Minimal Risk)",
  opportunityZone: true,
  owner: {
    name: "Austin Holdings LLC",
    type: "Limited Liability Company",
    address: "PO Box 12345, Austin, TX 78701",
    acquisitionDate: "2019-03-15",
  },
  valuation: {
    year: 2024,
    landValue: 850000,
    improvementValue: 1550000,
    totalValue: 2400000,
    taxableValue: 2400000,
  },
  valuationHistory: [
    { year: 2024, totalValue: 2400000 },
    { year: 2023, totalValue: 2150000 },
    { year: 2022, totalValue: 1950000 },
    { year: 2021, totalValue: 1800000 },
    { year: 2020, totalValue: 1700000 },
  ],
  salesHistory: [
    { date: "2019-03-15", price: 1650000, pricePerAcre: 3666667 },
    { date: "2015-08-22", price: 1200000, pricePerAcre: 2666667 },
  ],
  permits: [
    { id: "BP-2023-45678", type: "Building", description: "Tenant Improvement", date: "2023-06-15", cost: 125000, status: "Final" },
    { id: "EP-2022-12345", type: "Electrical", description: "Panel Upgrade", date: "2022-03-10", cost: 8500, status: "Final" },
  ],
};

const ParcelDetailPage = () => {
  const { parcelId } = useParams();
  const parcel = demoParcel; // Would fetch based on parcelId
  const isLoading = false;

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  const appreciation5yr = ((parcel.valuation.totalValue - parcel.valuationHistory[4].totalValue) / parcel.valuationHistory[4].totalValue * 100).toFixed(1);

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-3">
                <MapPin className="h-3 w-3" />
                {parcel.id || parcelId}
              </div>
              <h1 className="text-2xl md:text-3xl font-bold mb-2">
                {parcel.address}
              </h1>
              <p className="text-muted-foreground">
                {parcel.city}, {parcel.state} {parcel.zip} · {parcel.county} County
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="border-primary/30 text-primary">
                <MapPin className="h-4 w-4 mr-2" />
                View on Map
              </Button>
              <Button className="btn-premium text-primary-foreground">
                <Sparkles className="h-4 w-4 mr-2" />
                AI Analysis
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
        >
          <Card className="bg-card/50 border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                <DollarSign className="h-3 w-3" />
                Total Value
              </div>
              <p className="text-xl font-bold text-primary">
                ${parcel.valuation.totalValue.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground">{parcel.valuation.year} Assessment</p>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                <Building2 className="h-3 w-3" />
                Land Area
              </div>
              <p className="text-xl font-bold">{parcel.acres} acres</p>
              <p className="text-xs text-muted-foreground">{(parcel.acres * 43560).toLocaleString()} sq ft</p>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                <TrendingUp className="h-3 w-3" />
                5-Year Appreciation
              </div>
              <p className="text-xl font-bold text-accent">+{appreciation5yr}%</p>
              <p className="text-xs text-muted-foreground">Since 2020</p>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                <DollarSign className="h-3 w-3" />
                Value/Acre
              </div>
              <p className="text-xl font-bold">
                ${(parcel.valuation.totalValue / parcel.acres).toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </p>
              <p className="text-xs text-muted-foreground">Per acre</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Property Details */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="bg-card/50 border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    Property Details
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div className="flex justify-between py-2 border-b border-border/30">
                        <span className="text-muted-foreground flex items-center gap-2">
                          <Layers className="h-4 w-4" />
                          Land Use
                        </span>
                        <span>{parcel.landUse}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-border/30">
                        <span className="text-muted-foreground">Zoning</span>
                        <span className="text-right">{parcel.zoning}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-border/30">
                        <span className="text-muted-foreground flex items-center gap-2">
                          <Droplets className="h-4 w-4" />
                          Flood Zone
                        </span>
                        <span>{parcel.floodZone}</span>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between py-2 border-b border-border/30">
                        <span className="text-muted-foreground">County FIPS</span>
                        <span>{parcel.countyFips}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-border/30">
                        <span className="text-muted-foreground">Opportunity Zone</span>
                        <span className={parcel.opportunityZone ? "text-accent" : ""}>
                          {parcel.opportunityZone ? "Yes ✓" : "No"}
                        </span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-border/30">
                        <span className="text-muted-foreground">Land Value</span>
                        <span>${parcel.valuation.landValue.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Valuation History */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="bg-card/50 border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-accent" />
                    Valuation History
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {parcel.valuationHistory.map((v, i) => (
                      <div key={v.year} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                        <span className="text-muted-foreground">{v.year}</span>
                        <div className="flex items-center gap-4">
                          <span className="font-semibold">${v.totalValue.toLocaleString()}</span>
                          {i > 0 && (
                            <span className="text-xs text-accent">
                              +{((parcel.valuationHistory[i-1].totalValue - v.totalValue) / v.totalValue * 100).toFixed(1)}%
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Permits */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="bg-card/50 border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-secondary" />
                    Building Permits
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {parcel.permits.map((permit) => (
                      <div key={permit.id} className="p-4 rounded-lg bg-muted/20 border border-border/30">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-medium">{permit.type} Permit</p>
                            <p className="text-sm text-muted-foreground">{permit.description}</p>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded ${
                            permit.status === "Final" ? "bg-accent/10 text-accent" : "bg-secondary/10 text-secondary"
                          }`}>
                            {permit.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>{permit.id}</span>
                          <span>{permit.date}</span>
                          <span>${permit.cost.toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Owner Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="bg-card/50 border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5 text-primary" />
                    Owner Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Owner Name</p>
                      <p className="font-medium">{parcel.owner.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Entity Type</p>
                      <p>{parcel.owner.type}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Mailing Address</p>
                      <p className="text-sm">{parcel.owner.address}</p>
                    </div>
                    <div className="flex items-center gap-2 pt-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        Acquired {new Date(parcel.owner.acquisitionDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Sales History */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="bg-card/50 border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-primary" />
                    Sales History
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {parcel.salesHistory.map((sale, i) => (
                      <div key={i} className="p-3 rounded-lg bg-muted/20">
                        <div className="flex justify-between items-start mb-1">
                          <span className="text-sm text-muted-foreground">
                            {new Date(sale.date).toLocaleDateString()}
                          </span>
                          <span className="font-semibold text-primary">
                            ${sale.price.toLocaleString()}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          ${sale.pricePerAcre.toLocaleString()}/acre
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="bg-primary/5 border-primary/20">
                <CardContent className="p-6 text-center">
                  <Sparkles className="h-8 w-8 text-primary mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">Get AI Insights</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Unlock AI-powered analysis, comparable properties, and investment recommendations.
                  </p>
                  <Button className="w-full btn-premium text-primary-foreground">
                    Generate Report
                    <ArrowUpRight className="h-4 w-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ParcelDetailPage;
