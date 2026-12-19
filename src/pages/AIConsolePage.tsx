/**
 * AI Console Page - question -> filters -> equivalent SQL -> results -> audit log
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useSearchParams } from "react-router-dom";
import { Brain, Send, Sparkles, Clock, ChevronRight, ChevronDown, Loader2, Map, Terminal, Database, Trash2 } from "lucide-react";
import { Layout } from "@/components/Layout";
import { BackButton } from "@/components/BackButton";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { PARCELS, formatMoney, getParcel } from "@/lib/nexus";
import { AuditEntry, executeQuery, loadAudit, saveAudit } from "@/lib/nexusQuery";

const exampleQueries = [
  "Find all parcels in Travis County over 5 acres with commercial zoning",
  "Show me properties with building permits issued in the last 90 days in Dallas",
  "Which Houston parcels have the highest appreciation?",
  "Most underutilized industrial land under $6M",
];

const SQL_KEYWORDS = /\b(SELECT|FROM|WHERE|AND|JOIN|ON|IN|EXISTS|ORDER BY|DESC|LIMIT|DATE|INTERVAL)\b/g;

const SqlBlock = ({ sql }: { sql: string }) => (
  <pre className="text-xs font-mono leading-relaxed whitespace-pre-wrap rounded-lg bg-background/70 border border-border/40 p-3 overflow-x-auto" data-testid="sql-block">
    {sql.split(SQL_KEYWORDS).map((part, i) =>
      i % 2 === 1 ? <span key={i} className="text-primary">{part}</span> : <span key={i} className="text-muted-foreground">{part}</span>,
    )}
  </pre>
);

const Typewriter = ({ text, active }: { text: string; active: boolean }) => {
  const [count, setCount] = useState(active ? 0 : text.length);
  useEffect(() => {
    if (!active) return;
    setCount(0);
    const timer = setInterval(() => setCount((c) => {
      if (c >= text.length) { clearInterval(timer); return c; }
      return c + 3;
    }), 16);
    return () => clearInterval(timer);
  }, [text, active]);
  return (
    <p className="text-sm leading-relaxed" aria-label={text}>
      {text.slice(0, count)}
      {count < text.length && <span className="inline-block w-2 h-4 bg-primary ml-1 align-middle animate-pulse" />}
    </p>
  );
};

const AIConsolePage = () => {
  const [query, setQuery] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [entries, setEntries] = useState<AuditEntry[]>(() => loadAudit());
  const [typingId, setTypingId] = useState<string | null>(null);
  const [openAudit, setOpenAudit] = useState<string | null>(null);
  const [params, setParams] = useSearchParams();
  const { user } = useAuth();
  const autoRan = useRef(false);

  const run = useCallback((text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setIsProcessing(true);
    window.setTimeout(() => {
      const entry = executeQuery(clean);
      setEntries((prev) => {
        const next = [entry, ...prev];
        saveAudit(next);
        return next;
      });
      setTypingId(entry.id);
      setQuery("");
      setIsProcessing(false);
    }, 350);
  }, []);

  // A question handed over from the map search runs straight away
  const incoming = params.get("q");
  useEffect(() => {
    if (!incoming || autoRan.current) return;
    autoRan.current = true;
    run(incoming);
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("q");
      return next;
    }, { replace: true });
  }, [incoming, run, setParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isProcessing) run(query);
  };

  const clearLog = () => {
    setEntries([]);
    saveAudit([]);
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <BackButton />

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            <Terminal className="h-4 w-4" />
            AI Intelligence Console
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Query Intelligence</h1>
          <p className="text-muted-foreground">Ask in plain English. Every answer shows how it was read, the query it ran and what it found.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-8">
          <form onSubmit={handleSubmit}>
            <Card className="glass-strong border-primary/20 intelligence-ring">
              <CardContent className="p-4">
                <Textarea
                  aria-label="Your question"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (!isProcessing) run(query); } }}
                  placeholder="Ask a question about Texas properties, markets, or trends..."
                  className="min-h-[100px] bg-transparent border-none resize-none focus-visible:ring-0"
                  disabled={isProcessing}
                />
                <div className="flex items-center justify-between gap-3 mt-4 pt-4 border-t border-border/30">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Sparkles className="h-3 w-3 text-primary shrink-0" />
                    Built-in query engine · {PARCELS.length} sample parcels · every query logged
                  </div>
                  <Button type="submit" disabled={!query.trim() || isProcessing} className="btn-premium text-background">
                    {isProcessing ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Processing...</> : <><Send className="h-4 w-4 mr-2" />Query</>}
                  </Button>
                </div>
                <AnimatePresence>
                  {isProcessing && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-4 pt-4 border-t border-border/30">
                      <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        <div className="flex gap-1">
                          {[0, 0.2, 0.4].map((delay, i) => (
                            <motion.div key={i} className="w-2 h-2 rounded-full bg-primary" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay }} />
                          ))}
                        </div>
                        <span>Reading intent, building filters, running query...</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </form>
        </motion.div>

        <div className="mb-8">
          <p className="text-sm text-muted-foreground mb-3">Try an example:</p>
          <div className="flex flex-wrap gap-2">
            {exampleQueries.map((example) => (
              <button key={example} type="button" onClick={() => run(example)} disabled={isProcessing} className="px-3 py-2 text-sm text-left rounded-lg border border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/30 hover:bg-primary/5 transition-all disabled:opacity-50">
                {example}
              </button>
            ))}
          </div>
        </div>

        {entries.length > 0 && (
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Audit log · {entries.length} {entries.length === 1 ? "query" : "queries"} this session</p>
            <Button variant="ghost" size="sm" onClick={clearLog} className="text-muted-foreground hover:text-foreground"><Trash2 className="h-3 w-3 mr-1" />Clear log</Button>
          </div>
        )}

        <div className="space-y-6">
          <AnimatePresence initial={false}>
            {entries.map((entry) => {
              const rows = entry.resultIds.map((id) => getParcel(id)).filter(Boolean) as typeof PARCELS;
              const auditOpen = openAudit === entry.id;
              return (
                <motion.div key={entry.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} layout data-testid="query-result">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-medium">{user?.email?.charAt(0).toUpperCase() || "U"}</span>
                    </div>
                    <div className="glass rounded-lg p-4 flex-grow border border-border/50">
                      <p className="text-sm">"{entry.query}"</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 sm:ml-8">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                      <Brain className="h-4 w-4 text-primary" />
                    </div>
                    <Card className="glass-strong border-primary/20 flex-grow min-w-0">
                      <CardContent className="p-4 space-y-4">
                        <Typewriter text={entry.explanation} active={typingId === entry.id} />

                        {entry.recognised.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {entry.recognised.map((item) => (
                              <Badge key={item} variant="outline" className="bg-primary/10 text-primary border-primary/30 text-xs">{item}</Badge>
                            ))}
                          </div>
                        )}

                        <div className="flex flex-wrap gap-3">
                          <Badge variant="outline" className="bg-accent/10 text-accent border-accent/30"><Database className="h-3 w-3 mr-1" />{entry.resultCount} results</Badge>
                          <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30"><Sparkles className="h-3 w-3 mr-1" />{Math.round(entry.confidence * 100)}% confidence</Badge>
                          <Badge variant="outline" className="bg-muted"><Clock className="h-3 w-3 mr-1" />{entry.executionMs}ms</Badge>
                        </div>

                        {rows.length > 0 && (
                          <div className="rounded-lg border border-border/40 divide-y divide-border/30">
                            {rows.slice(0, 5).map((p) => (
                              <Link key={p.id} to={`/parcel/${p.id}`} className="flex items-center justify-between gap-3 px-3 py-2 text-sm hover:bg-primary/5 transition-colors">
                                <span className="min-w-0 truncate"><span className="font-mono text-xs text-primary mr-2">{p.id}</span>{p.address}, {p.city}</span>
                                <span className="shrink-0 text-xs text-muted-foreground">{p.acres} ac · {formatMoney(p.totalValue)}</span>
                              </Link>
                            ))}
                            {rows.length > 5 && <p className="px-3 py-2 text-xs text-muted-foreground">+ {rows.length - 5} more — open the map to see them all</p>}
                          </div>
                        )}

                        <div className="flex flex-wrap gap-2">
                          {rows.length > 0 && (
                            <Button asChild variant="outline" size="sm" className="border-primary/30 text-primary hover:bg-primary/10">
                              <Link to={`/map?parcels=${entry.resultIds.join(",")}`}><Map className="h-4 w-4 mr-1" />Show on Map<ChevronRight className="h-4 w-4 ml-1" /></Link>
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" aria-expanded={auditOpen} onClick={() => setOpenAudit(auditOpen ? null : entry.id)} className="text-muted-foreground hover:text-foreground">
                            Reasoning &amp; audit<ChevronDown className={`h-4 w-4 ml-1 transition-transform ${auditOpen ? "rotate-180" : ""}`} />
                          </Button>
                        </div>

                        <AnimatePresence initial={false}>
                          {auditOpen && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                              <div className="space-y-3 pt-3 border-t border-border/30">
                                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                                  {[
                                    ["Intent", entry.intent],
                                    ["Engine", entry.engine],
                                    ["Logged", new Date(entry.at).toLocaleTimeString()],
                                    ["Audit ID", entry.id],
                                  ].map(([label, value]) => (
                                    <div key={label} className="min-w-0">
                                      <dt className="uppercase tracking-wider text-muted-foreground">{label}</dt>
                                      <dd className="font-mono truncate" title={value}>{value}</dd>
                                    </div>
                                  ))}
                                </dl>
                                <div>
                                  <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Equivalent SQL</p>
                                  <SqlBlock sql={entry.sql} />
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  Confidence starts at 60% and rises 10 points for each part of the question that was recognised ({entry.recognised.length} here), up to 95%. Nothing recognised scores 30%.
                                </p>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </CardContent>
                    </Card>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {entries.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="text-center py-12">
            <div className="w-16 h-16 rounded-full border border-primary/30 flex items-center justify-center mx-auto mb-4">
              <Brain className="h-8 w-8 text-primary/50" />
            </div>
            <p className="text-muted-foreground">Your query results will appear here.</p>
            <p className="text-sm text-muted-foreground/60 mt-1">All queries are logged for transparency.</p>
          </motion.div>
        )}
      </div>
    </Layout>
  );
};

export default AIConsolePage;
