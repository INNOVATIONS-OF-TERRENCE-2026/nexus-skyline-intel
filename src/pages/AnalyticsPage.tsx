import { motion } from "framer-motion";
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  DollarSign,
  Building2,
  FileText,
  MapPin
} from "lucide-react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const stats = [
  {
    title: "Median Price/Acre",
    value: "$45,200",
    change: "+12.4%",
    trend: "up",
    icon: DollarSign,
  },
  {
    title: "Active Permits",
    value: "24,851",
    change: "+8.2%",
    trend: "up",
    icon: FileText,
  },
  {
    title: "Avg Days on Market",
    value: "34",
    change: "-5.1%",
    trend: "down",
    icon: Building2,
  },
  {
    title: "Counties Tracked",
    value: "254",
    change: "100%",
    trend: "neutral",
    icon: MapPin,
  },
];

const topCounties = [
  { name: "Travis", appreciation: 18.4, permits: 3240, volume: "$2.4B" },
  { name: "Harris", appreciation: 12.1, permits: 8920, volume: "$5.1B" },
  { name: "Dallas", appreciation: 14.7, permits: 6180, volume: "$4.2B" },
  { name: "Bexar", appreciation: 11.2, permits: 2890, volume: "$1.8B" },
  { name: "Tarrant", appreciation: 13.8, permits: 4120, volume: "$2.9B" },
];

const AnalyticsPage = () => {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            <BarChart3 className="h-4 w-4" />
            Market Analytics
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Texas Market Intelligence
          </h1>
          <p className="text-muted-foreground">
            Real-time analytics across all 254 counties
          </p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
        >
          {stats.map((stat, index) => (
            <Card 
              key={stat.title}
              className="bg-card/50 border-border/50 hover:border-primary/30 transition-colors"
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <stat.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div className={`flex items-center gap-1 text-sm font-medium ${
                    stat.trend === "up" ? "text-accent" : 
                    stat.trend === "down" ? "text-destructive" : 
                    "text-muted-foreground"
                  }`}>
                    {stat.trend === "up" && <TrendingUp className="h-4 w-4" />}
                    {stat.trend === "down" && <TrendingDown className="h-4 w-4" />}
                    {stat.change}
                  </div>
                </div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{stat.title}</p>
              </CardContent>
            </Card>
          ))}
        </motion.div>

        {/* Charts Section */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2"
          >
            <Card className="bg-card/50 border-border/50 h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Statewide Appreciation Trend
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-muted-foreground border border-dashed border-border/50 rounded-lg">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p>Connect to Supabase to view live charts</p>
                    <p className="text-sm mt-1">PostGIS + Time-series analytics</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Top Counties */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-card/50 border-border/50 h-full">
              <CardHeader>
                <CardTitle>Top Performing Counties</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topCounties.map((county, index) => (
                    <div
                      key={county.name}
                      className="flex items-center justify-between py-2 border-b border-border/30 last:border-0"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-muted-foreground w-4">
                          {index + 1}
                        </span>
                        <span className="font-medium">{county.name}</span>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-accent">
                          +{county.appreciation}%
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {county.volume}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Permit Velocity Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-6"
        >
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-secondary" />
                Permit Velocity by Region
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {topCounties.map((county) => (
                  <div
                    key={county.name}
                    className="p-4 rounded-lg bg-muted/20 border border-border/30 text-center"
                  >
                    <p className="text-lg font-bold text-secondary">
                      {county.permits.toLocaleString()}
                    </p>
                    <p className="text-sm text-muted-foreground">{county.name}</p>
                    <p className="text-xs text-muted-foreground/60 mt-1">
                      permits/90 days
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
};

export default AnalyticsPage;
