import { Layout } from "@/components/Layout";
import { motion } from "framer-motion";
import { Database, Shield, FileText, Zap } from "lucide-react";

const dataSources = [
  {
    title: "County Assessor Records",
    description: "Direct integration with Texas county Central Appraisal Districts (CADs) for property valuations, ownership records, and parcel boundaries.",
    coverage: "254 Texas Counties",
    updateFrequency: "Daily to Weekly",
  },
  {
    title: "Permit Databases",
    description: "Building permit data from county and municipal permit offices across Texas.",
    coverage: "Major Metropolitan Areas",
    updateFrequency: "Weekly",
  },
  {
    title: "Deed & Transaction Records",
    description: "Property sales history and deed transfers from county clerk offices.",
    coverage: "All Texas Counties",
    updateFrequency: "Daily",
  },
  {
    title: "Zoning & Land Use",
    description: "Zoning designations and land use classifications from municipal planning departments.",
    coverage: "Major Cities & Counties",
    updateFrequency: "Monthly",
  },
  {
    title: "Flood Zone Data",
    description: "FEMA flood zone designations and flood risk assessments.",
    coverage: "Statewide",
    updateFrequency: "As Updated",
  },
  {
    title: "Opportunity Zones",
    description: "Federal Qualified Opportunity Zone designations for tax-advantaged investments.",
    coverage: "All Designated Zones",
    updateFrequency: "Annually",
  },
];

const DataSourcesPage = () => {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            <Database className="h-4 w-4" />
            Data Sources
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            Where Our Data Comes From
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Nexus Realty Intelligence aggregates and normalizes data from authoritative
            public sources across Texas. No MLS dependency.
          </p>
        </motion.div>

        {/* Key Principles */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid md:grid-cols-3 gap-6 mb-16"
        >
          <div className="p-6 rounded-xl border border-border/50 bg-card/30 text-center">
            <Shield className="h-8 w-8 text-primary mx-auto mb-3" />
            <h3 className="font-semibold mb-2">MLS Independent</h3>
            <p className="text-sm text-muted-foreground">
              All data sourced from public records. No MLS restrictions or fees.
            </p>
          </div>
          <div className="p-6 rounded-xl border border-border/50 bg-card/30 text-center">
            <FileText className="h-8 w-8 text-primary mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Authoritative Sources</h3>
            <p className="text-sm text-muted-foreground">
              Direct from county assessors, clerks, and official databases.
            </p>
          </div>
          <div className="p-6 rounded-xl border border-border/50 bg-card/30 text-center">
            <Zap className="h-8 w-8 text-primary mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Regular Updates</h3>
            <p className="text-sm text-muted-foreground">
              Automated pipelines keep data current with source updates.
            </p>
          </div>
        </motion.div>

        {/* Data Sources Grid */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold">Data Categories</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {dataSources.map((source, index) => (
              <motion.div
                key={source.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.05 }}
                className="p-6 rounded-xl border border-border/50 bg-card/30"
              >
                <h3 className="font-semibold mb-2">{source.title}</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {source.description}
                </p>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="px-2 py-1 rounded bg-primary/10 text-primary">
                    {source.coverage}
                  </span>
                  <span className="px-2 py-1 rounded bg-muted text-muted-foreground">
                    Updates: {source.updateFrequency}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Disclaimer */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-12 p-6 rounded-xl border border-border/50 bg-muted/20"
        >
          <h3 className="font-semibold mb-2">Data Accuracy Disclaimer</h3>
          <p className="text-sm text-muted-foreground">
            While Nexus Realty Intelligence strives for accuracy, all data is sourced
            from public records which may contain errors or delays. Property data should
            be verified independently before making investment or legal decisions.
            We do not guarantee the completeness or accuracy of any information displayed.
          </p>
        </motion.div>
      </div>
    </Layout>
  );
};

export default DataSourcesPage;
