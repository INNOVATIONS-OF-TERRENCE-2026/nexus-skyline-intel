/**
 * Permit Tracking Page
 * Real-time permit tracking with map + table sync
 */

import { useState } from "react";
import { motion } from "framer-motion";
import { FileText, Filter, MapPin, Calendar, DollarSign, Building2, ArrowUpRight } from "lucide-react";
import { Layout } from "@/components/Layout";
import { BackButton } from "@/components/BackButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { SkeletonTable, EmptyState } from "@/components/LoadingStates";
import { staggerContainer, staggerChild } from "@/lib/motion";

// Sample permit data
const samplePermits = [
  { id: "P-2024-001", type: "New Construction", address: "1234 Main St, Dallas", county: "Dallas", value: 2450000, status: "Approved", date: "2024-01-15" },
  { id: "P-2024-002", type: "Commercial Renovation", address: "5678 Commerce Blvd, Houston", county: "Harris", value: 890000, status: "Under Review", date: "2024-01-14" },
  { id: "P-2024-003", type: "Multi-Family", address: "910 Oak Ave, Austin", county: "Travis", value: 5200000, status: "Approved", date: "2024-01-13" },
  { id: "P-2024-004", type: "New Construction", address: "2468 Cedar Ln, Fort Worth", county: "Tarrant", value: 1750000, status: "Pending", date: "2024-01-12" },
  { id: "P-2024-005", type: "Industrial", address: "1357 Industrial Dr, San Antonio", county: "Bexar", value: 3100000, status: "Approved", date: "2024-01-11" },
  { id: "P-2024-006", type: "Mixed Use", address: "7890 Downtown Ave, Dallas", county: "Dallas", value: 8500000, status: "Under Review", date: "2024-01-10" },
];

const statusColors: Record<string, string> = {
  "Approved": "bg-accent/20 text-accent border-accent/30",
  "Under Review": "bg-secondary/20 text-secondary border-secondary/30",
  "Pending": "bg-muted text-muted-foreground border-border",
};

const PermitTrackingPage = () => {
  const [selectedCounty, setSelectedCounty] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading] = useState(false);

  const filteredPermits = samplePermits.filter(permit => {
    const matchesCounty = selectedCounty === "all" || permit.county === selectedCounty;
    const matchesSearch = permit.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          permit.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCounty && matchesSearch;
  });

  const totalValue = filteredPermits.reduce((sum, p) => sum + p.value, 0);

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <BackButton />
        
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 text-secondary text-sm font-medium mb-4">
            <FileText className="h-4 w-4" />
            Permit Intelligence
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Permit Tracking</h1>
          <p className="text-muted-foreground">Real-time building permit monitoring across Texas</p>
        </motion.div>

        {/* Stats Cards */}
        <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <motion.div variants={staggerChild}>
            <Card className="glass border-border/50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <FileText className="h-4 w-4" />
                  <span className="text-xs uppercase tracking-wide">Total Permits</span>
                </div>
                <p className="text-2xl font-bold text-gradient-gold">{filteredPermits.length}</p>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div variants={staggerChild}>
            <Card className="glass border-border/50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <DollarSign className="h-4 w-4" />
                  <span className="text-xs uppercase tracking-wide">Total Value</span>
                </div>
                <p className="text-2xl font-bold">${(totalValue / 1000000).toFixed(1)}M</p>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div variants={staggerChild}>
            <Card className="glass border-border/50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Building2 className="h-4 w-4" />
                  <span className="text-xs uppercase tracking-wide">Approved</span>
                </div>
                <p className="text-2xl font-bold text-accent">{filteredPermits.filter(p => p.status === "Approved").length}</p>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div variants={staggerChild}>
            <Card className="glass border-border/50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Calendar className="h-4 w-4" />
                  <span className="text-xs uppercase tracking-wide">This Week</span>
                </div>
                <p className="text-2xl font-bold">{filteredPermits.length}</p>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        {/* Filters */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="flex flex-wrap gap-4 mb-6">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select value={selectedCounty} onValueChange={setSelectedCounty}>
              <SelectTrigger className="w-40 glass border-border/50">
                <SelectValue placeholder="County" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Counties</SelectItem>
                <SelectItem value="Dallas">Dallas</SelectItem>
                <SelectItem value="Harris">Harris</SelectItem>
                <SelectItem value="Travis">Travis</SelectItem>
                <SelectItem value="Tarrant">Tarrant</SelectItem>
                <SelectItem value="Bexar">Bexar</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Input placeholder="Search permits..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-64 glass border-border/50" />
        </motion.div>

        {/* Permits Table */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          {isLoading ? (
            <SkeletonTable rows={6} />
          ) : filteredPermits.length === 0 ? (
            <EmptyState message="No permits match your filters" />
          ) : (
            <Card className="glass border-border/50 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border/50">
                      <th className="text-left p-4 text-xs uppercase tracking-wide text-muted-foreground font-medium">Permit ID</th>
                      <th className="text-left p-4 text-xs uppercase tracking-wide text-muted-foreground font-medium">Type</th>
                      <th className="text-left p-4 text-xs uppercase tracking-wide text-muted-foreground font-medium">Address</th>
                      <th className="text-left p-4 text-xs uppercase tracking-wide text-muted-foreground font-medium">County</th>
                      <th className="text-left p-4 text-xs uppercase tracking-wide text-muted-foreground font-medium">Value</th>
                      <th className="text-left p-4 text-xs uppercase tracking-wide text-muted-foreground font-medium">Status</th>
                      <th className="text-left p-4 text-xs uppercase tracking-wide text-muted-foreground font-medium">Date</th>
                      <th className="p-4"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPermits.map((permit, index) => (
                      <motion.tr 
                        key={permit.id} 
                        initial={{ opacity: 0, x: -10 }} 
                        animate={{ opacity: 1, x: 0 }} 
                        transition={{ delay: index * 0.05 }}
                        className="border-b border-border/30 hover:bg-muted/30 transition-colors"
                      >
                        <td className="p-4 font-mono text-sm text-primary">{permit.id}</td>
                        <td className="p-4 text-sm">{permit.type}</td>
                        <td className="p-4 text-sm flex items-center gap-2">
                          <MapPin className="h-3 w-3 text-muted-foreground" />
                          {permit.address}
                        </td>
                        <td className="p-4 text-sm text-muted-foreground">{permit.county}</td>
                        <td className="p-4 text-sm font-medium">${permit.value.toLocaleString()}</td>
                        <td className="p-4">
                          <Badge variant="outline" className={statusColors[permit.status]}>{permit.status}</Badge>
                        </td>
                        <td className="p-4 text-sm text-muted-foreground">{permit.date}</td>
                        <td className="p-4">
                          <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">
                            <ArrowUpRight className="h-4 w-4" />
                          </Button>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </motion.div>
      </div>
    </Layout>
  );
};

export default PermitTrackingPage;
