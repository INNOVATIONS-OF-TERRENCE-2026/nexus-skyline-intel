/**
 * AI Console Page - Terminal Aesthetic
 * Typewriter effects, thinking animations, transparent reasoning
 */

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { 
  Brain, Send, Sparkles, Clock, FileText, ChevronRight,
  Loader2, AlertCircle, Map, Lock, Terminal, Database
} from "lucide-react";
import { Layout } from "@/components/Layout";
import { BackButton } from "@/components/BackButton";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { aiSpatialQuery } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

const exampleQueries = [
  "Find all parcels in Travis County over 5 acres with commercial zoning",
  "Show me properties with building permits issued in the last 90 days in Dallas",
  "Which Houston neighborhoods have the highest appreciation rate?",
  "List vacant land in opportunity zones under $500k",
];

interface QueryResult {
  query: string;
  interpretation: {
    intent_type: string;
    counties: string[];
    min_acres: number | null;
    max_acres: number | null;
    zoning_codes: string[];
    opportunity_zone: boolean | null;
  };
  explanation: string;
  resultCount: number;
  confidence: number;
  executionTime: number;
  executedAt: Date;
  results: unknown[];
}

const AIConsolePage = () => {
  const [query, setQuery] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<QueryResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [displayedText, setDisplayedText] = useState("");
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, session } = useAuth();
  const resultsEndRef = useRef<HTMLDivElement>(null);

  // Typewriter effect
  useEffect(() => {
    if (results.length > 0) {
      const lastResult = results[0];
      let index = 0;
      const text = lastResult.explanation;
      setDisplayedText("");
      
      const timer = setInterval(() => {
        if (index < text.length) {
          setDisplayedText(prev => prev + text[index]);
          index++;
        } else {
          clearInterval(timer);
        }
      }, 12);
      
      return () => clearInterval(timer);
    }
  }, [results]);

  const generateSessionId = () => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || isProcessing) return;

    setIsProcessing(true);
    setError(null);

    try {
      const sessionId = generateSessionId();
      const response = await aiSpatialQuery(query, sessionId, session?.access_token);

      const newResult: QueryResult = {
        query: response.query,
        interpretation: response.interpretation,
        explanation: response.explanation,
        resultCount: response.result_count,
        confidence: response.confidence,
        executionTime: response.execution_time_ms,
        executedAt: new Date(),
        results: response.results,
      };

      setResults((prev) => [newResult, ...prev]);
      setQuery("");
      toast({ title: "Query executed", description: `Found ${response.result_count} results in ${response.execution_time_ms}ms` });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to execute query";
      setError(message);
      toast({ title: "Query failed", description: message, variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <BackButton />

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            <Terminal className="h-4 w-4" />
            AI Intelligence Console
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Query Intelligence</h1>
          <p className="text-muted-foreground">Natural language queries with transparent AI reasoning</p>
        </motion.div>

        {/* Auth Banner */}
        {!user && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6">
            <Card className="glass border-primary/20">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Lock className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm font-medium">Sign in for full access</p>
                    <p className="text-xs text-muted-foreground">Query history and audit logs require authentication</p>
                  </div>
                </div>
                <Button size="sm" onClick={() => navigate("/signin")} className="btn-premium text-background">Sign In</Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Query Input */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-8">
          <form onSubmit={handleSubmit}>
            <Card className="glass-strong border-primary/20 intelligence-ring">
              <CardContent className="p-4">
                <Textarea
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ask a question about Texas properties, markets, or trends..."
                  className="min-h-[100px] bg-transparent border-none resize-none focus-visible:ring-0"
                  disabled={isProcessing}
                />
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/30">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Sparkles className="h-3 w-3 text-primary" />
                    Powered by GPT-4o with full audit logging
                  </div>
                  <Button type="submit" disabled={!query.trim() || isProcessing} className="btn-premium text-background">
                    {isProcessing ? (
                      <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Processing...</>
                    ) : (
                      <><Send className="h-4 w-4 mr-2" />Query</>
                    )}
                  </Button>
                </div>

                {/* Processing Animation */}
                <AnimatePresence>
                  {isProcessing && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-4 pt-4 border-t border-border/30">
                      <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        <div className="flex gap-1">
                          {[0, 0.2, 0.4].map((delay, i) => (
                            <motion.div key={i} className="w-2 h-2 rounded-full bg-primary" animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }} transition={{ duration: 1, repeat: Infinity, delay }} />
                          ))}
                        </div>
                        <span>Processing intelligence query...</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </form>

          {error && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 p-4 rounded-lg bg-destructive/10 border border-destructive/30 flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-destructive shrink-0" />
              <div>
                <p className="text-sm font-medium text-destructive">Query Error</p>
                <p className="text-sm text-muted-foreground mt-1">{error}</p>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Example Queries */}
        {results.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mb-12">
            <p className="text-sm text-muted-foreground mb-3">Try an example:</p>
            <div className="flex flex-wrap gap-2">
              {exampleQueries.map((example) => (
                <button key={example} onClick={() => setQuery(example)} disabled={isProcessing} className="px-3 py-2 text-sm rounded-lg border border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/30 hover:bg-primary/5 transition-all disabled:opacity-50">
                  {example.length > 45 ? `${example.slice(0, 45)}...` : example}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Results */}
        <div className="space-y-6">
          <AnimatePresence mode="popLayout">
            {results.map((result, index) => (
              <motion.div key={index} initial={{ opacity: 0, y: 20, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} layout>
                {/* User Query */}
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-medium">{user?.email?.charAt(0).toUpperCase() || "U"}</span>
                  </div>
                  <div className="glass rounded-lg p-4 flex-grow border border-border/50">
                    <p className="text-sm">"{result.query}"</p>
                  </div>
                </div>

                {/* AI Response */}
                <div className="flex items-start gap-3 ml-8">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <Brain className="h-4 w-4 text-primary" />
                  </div>
                  <Card className="glass-strong border-primary/20 flex-grow">
                    <CardContent className="p-4 space-y-4">
                      {/* Explanation with typewriter for latest */}
                      <p className="text-sm leading-relaxed">
                        {index === 0 ? displayedText : result.explanation}
                        {index === 0 && displayedText.length < result.explanation.length && (
                          <span className="inline-block w-2 h-4 bg-primary ml-1 animate-pulse" />
                        )}
                      </p>

                      {/* Tags */}
                      <div className="flex flex-wrap gap-2">
                        {result.interpretation.counties.length > 0 && (
                          <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30 text-xs">Counties: {result.interpretation.counties.join(", ")}</Badge>
                        )}
                        {result.interpretation.min_acres && (
                          <Badge variant="outline" className="bg-accent/10 text-accent border-accent/30 text-xs">Min: {result.interpretation.min_acres} acres</Badge>
                        )}
                        {result.interpretation.zoning_codes.length > 0 && (
                          <Badge variant="outline" className="bg-secondary/20 text-secondary border-secondary/30 text-xs">Zoning: {result.interpretation.zoning_codes.join(", ")}</Badge>
                        )}
                      </div>

                      {/* Metrics */}
                      <div className="flex flex-wrap gap-3 pt-2">
                        <Badge variant="outline" className="bg-accent/10 text-accent border-accent/30">
                          <Database className="h-3 w-3 mr-1" />{result.resultCount} results
                        </Badge>
                        <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
                          <Sparkles className="h-3 w-3 mr-1" />{(result.confidence * 100).toFixed(0)}%
                        </Badge>
                        <Badge variant="outline" className="bg-muted">
                          <Clock className="h-3 w-3 mr-1" />{result.executionTime}ms
                        </Badge>
                      </div>

                      {/* Action */}
                      <Button variant="outline" size="sm" onClick={() => navigate("/map")} className="border-primary/30 text-primary hover:bg-primary/10">
                        <Map className="h-4 w-4 mr-1" />View on Map<ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={resultsEndRef} />
        </div>

        {/* Empty State */}
        {results.length === 0 && !error && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="text-center py-16">
            <motion.div className="w-16 h-16 rounded-full border border-primary/30 flex items-center justify-center mx-auto mb-4" animate={{ boxShadow: ["0 0 0 0 rgba(212,175,55,0)", "0 0 20px 10px rgba(212,175,55,0.1)", "0 0 0 0 rgba(212,175,55,0)"] }} transition={{ duration: 2, repeat: Infinity }}>
              <Brain className="h-8 w-8 text-primary/50" />
            </motion.div>
            <p className="text-muted-foreground">Your query results will appear here.</p>
            <p className="text-sm text-muted-foreground/60 mt-1">All queries are logged for transparency.</p>
          </motion.div>
        )}
      </div>
    </Layout>
  );
};

export default AIConsolePage;
