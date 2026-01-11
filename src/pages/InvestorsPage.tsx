import { motion } from "framer-motion";
import { Users, TrendingUp, Eye, Bell, PlusCircle } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const InvestorsPage = () => {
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
            <Users className="h-4 w-4" />
            Investor Dashboard
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Investment Intelligence
          </h1>
          <p className="text-muted-foreground">
            Portfolio tracking, opportunity alerts, and market insights
          </p>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8"
        >
          <Button 
            variant="outline" 
            className="h-auto py-6 flex-col gap-2 border-primary/30 hover:bg-primary/10"
          >
            <Eye className="h-6 w-6 text-primary" />
            <span>My Watchlist</span>
          </Button>
          <Button 
            variant="outline" 
            className="h-auto py-6 flex-col gap-2 border-accent/30 hover:bg-accent/10"
          >
            <Bell className="h-6 w-6 text-accent" />
            <span>Opportunity Alerts</span>
          </Button>
          <Button 
            variant="outline" 
            className="h-auto py-6 flex-col gap-2 border-secondary/30 hover:bg-secondary/10"
          >
            <PlusCircle className="h-6 w-6 text-secondary" />
            <span>New Search</span>
          </Button>
        </motion.div>

        {/* Portfolio Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid lg:grid-cols-2 gap-6"
        >
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Portfolio Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-48 flex items-center justify-center text-muted-foreground border border-dashed border-border/50 rounded-lg">
                <div className="text-center">
                  <Users className="h-10 w-10 mx-auto mb-3 opacity-30" />
                  <p>Sign in to view your portfolio</p>
                  <p className="text-sm mt-1">Track investments across Texas</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle>Recent Opportunities</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { county: "Travis", type: "Opportunity Zone", match: 94 },
                  { county: "Dallas", type: "Value-Add", match: 89 },
                  { county: "Harris", type: "Development", match: 87 },
                ].map((opp, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-lg bg-muted/20 border border-border/30 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-medium">{opp.county} County</p>
                      <p className="text-sm text-muted-foreground">{opp.type}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-primary">{opp.match}%</p>
                      <p className="text-xs text-muted-foreground">match</p>
                    </div>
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

export default InvestorsPage;
