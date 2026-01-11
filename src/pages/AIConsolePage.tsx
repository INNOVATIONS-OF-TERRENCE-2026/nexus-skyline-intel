import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Brain, 
  Send, 
  Sparkles, 
  Clock, 
  FileText, 
  ChevronRight,
  Loader2 
} from "lucide-react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const exampleQueries = [
  "Find all parcels in Travis County over 5 acres with commercial zoning",
  "Show me properties with building permits issued in the last 90 days in Dallas",
  "Which Houston neighborhoods have the highest appreciation rate?",
  "List vacant land in opportunity zones under $500k",
];

interface QueryResult {
  query: string;
  interpretation: string;
  resultCount: number;
  confidence: number;
  executedAt: Date;
}

const AIConsolePage = () => {
  const [query, setQuery] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<QueryResult[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || isProcessing) return;

    setIsProcessing(true);

    // Simulate AI processing (would connect to edge function)
    setTimeout(() => {
      const newResult: QueryResult = {
        query: query,
        interpretation: `Searching for parcels matching: "${query}"`,
        resultCount: Math.floor(Math.random() * 500) + 10,
        confidence: 0.85 + Math.random() * 0.14,
        executedAt: new Date(),
      };
      setResults((prev) => [newResult, ...prev]);
      setQuery("");
      setIsProcessing(false);
    }, 1500);
  };

  const handleExampleClick = (example: string) => {
    setQuery(example);
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            <Brain className="h-4 w-4" />
            AI Intelligence Console
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            Ask Anything About Texas Real Estate
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Natural language queries powered by AI with transparent reasoning.
            Every decision is explainable and auditable.
          </p>
        </motion.div>

        {/* Query Input */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="max-w-3xl mx-auto mb-8"
        >
          <form onSubmit={handleSubmit} className="relative">
            <div className="glass-strong rounded-xl border border-border/50 p-4">
              <Textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask a question about Texas properties, markets, or trends..."
                className="min-h-[100px] bg-transparent border-none resize-none focus-visible:ring-0 text-foreground placeholder:text-muted-foreground"
                disabled={isProcessing}
              />
              <div className="flex items-center justify-between mt-4">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Sparkles className="h-3 w-3 text-primary" />
                  Powered by AI with full audit logging
                </div>
                <Button
                  type="submit"
                  disabled={!query.trim() || isProcessing}
                  className="btn-premium text-primary-foreground font-medium"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Query
                    </>
                  )}
                </Button>
              </div>
            </div>
          </form>
        </motion.div>

        {/* Example Queries */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="max-w-3xl mx-auto mb-12"
        >
          <p className="text-sm text-muted-foreground mb-3">Try an example:</p>
          <div className="flex flex-wrap gap-2">
            {exampleQueries.map((example) => (
              <button
                key={example}
                onClick={() => handleExampleClick(example)}
                className="px-3 py-2 text-sm rounded-lg border border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/30 hover:bg-primary/5 transition-all"
              >
                {example.length > 50 ? `${example.slice(0, 50)}...` : example}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Results */}
        {results.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-3xl mx-auto"
          >
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Query Results
            </h2>
            <div className="space-y-4">
              {results.map((result, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-6 rounded-xl border border-border/50 bg-card/50 hover:border-primary/30 transition-colors"
                >
                  {/* Query */}
                  <p className="text-foreground font-medium mb-3">
                    "{result.query}"
                  </p>

                  {/* Interpretation */}
                  <div className="mb-4 p-3 rounded-lg bg-muted/30">
                    <p className="text-sm text-muted-foreground">
                      <span className="text-primary font-medium">AI Interpretation:</span>{" "}
                      {result.interpretation}
                    </p>
                  </div>

                  {/* Stats */}
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">Results:</span>
                      <span className="text-primary font-semibold">
                        {result.resultCount.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">Confidence:</span>
                      <span className="text-accent font-semibold">
                        {(result.confidence * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {result.executedAt.toLocaleTimeString()}
                    </div>
                  </div>

                  {/* Action */}
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4 border-primary/30 text-primary hover:bg-primary/10"
                  >
                    View on Map
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Empty State */}
        {results.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-center text-muted-foreground py-12"
          >
            <Brain className="h-12 w-12 mx-auto mb-4 opacity-30" />
            <p>Your query results will appear here.</p>
            <p className="text-sm mt-1">
              All queries are logged for transparency and auditability.
            </p>
          </motion.div>
        )}
      </div>
    </Layout>
  );
};

export default AIConsolePage;
