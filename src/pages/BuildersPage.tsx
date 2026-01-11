import { motion } from "framer-motion";
import { Building2, FileText, Map, TrendingUp } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const BuildersPage = () => {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 text-secondary text-sm font-medium mb-4">
            <Building2 className="h-4 w-4" />
            Builder & Developer View
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Development Intelligence
          </h1>
          <p className="text-muted-foreground">
            Permit tracking, zoning analysis, and development opportunities
          </p>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <Card className="bg-card/50 border-border/50 hover:border-secondary/30 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-secondary" />
                Permit Tracking
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm mb-4">
                Track building permits across Texas in real-time. Get alerts when
                new permits are filed in your target areas.
              </p>
              <Button variant="outline" className="w-full border-secondary/30 text-secondary hover:bg-secondary/10">
                View Permits
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-border/50 hover:border-secondary/30 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Map className="h-5 w-5 text-secondary" />
                Zoning Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm mb-4">
                Analyze zoning regulations and land use restrictions. Find
                development-friendly parcels that match your criteria.
              </p>
              <Button variant="outline" className="w-full border-secondary/30 text-secondary hover:bg-secondary/10">
                Analyze Zoning
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-border/50 hover:border-secondary/30 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-secondary" />
                Opportunity Finder
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm mb-4">
                AI-powered development opportunity identification. Find
                undervalued land with high development potential.
              </p>
              <Button variant="outline" className="w-full border-secondary/30 text-secondary hover:bg-secondary/10">
                Find Opportunities
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
};

export default BuildersPage;
