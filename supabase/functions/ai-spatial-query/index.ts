import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import OpenAI from "https://esm.sh/openai@4.20.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface QueryRequest {
  query: string;
  session_id?: string;
}

interface ParsedIntent {
  intent_type: "search" | "analysis" | "comparison" | "unknown";
  counties: string[];
  min_acres: number | null;
  max_acres: number | null;
  zoning_codes: string[];
  opportunity_zone: boolean | null;
  min_value: number | null;
  max_value: number | null;
  permit_types: string[];
  time_range_days: number | null;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const openaiKey = Deno.env.get("OPENAI_API_KEY")!;

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const openai = new OpenAI({ apiKey: openaiKey });

    // Get user from auth header (optional)
    const authHeader = req.headers.get("authorization");
    let userId: string | null = null;
    if (authHeader) {
      const token = authHeader.replace("Bearer ", "");
      const { data: { user } } = await supabase.auth.getUser(token);
      userId = user?.id || null;
    }

    const { query, session_id }: QueryRequest = await req.json();

    if (!query || typeof query !== "string" || query.length > 1000) {
      return new Response(
        JSON.stringify({ error: "Invalid query" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const startTime = Date.now();

    // Step 1: Use AI to parse natural language into structured filters
    const parsePrompt = `You are an AI that parses natural language real estate queries for Texas properties.

Parse this query and return a JSON object with these fields:
- intent_type: "search" | "analysis" | "comparison" | "unknown"
- counties: array of Texas county names mentioned (empty if none)
- min_acres: minimum acreage if mentioned (null if not)
- max_acres: maximum acreage if mentioned (null if not)
- zoning_codes: array of zoning codes/types mentioned like "commercial", "residential", "agricultural" (empty if none)
- opportunity_zone: true if looking for opportunity zones, false if explicitly not, null if not mentioned
- min_value: minimum property value in dollars if mentioned (null if not)
- max_value: maximum property value in dollars if mentioned (null if not)
- permit_types: array of permit types mentioned like "building", "demolition" (empty if none)
- time_range_days: number of days for time-based queries like "last 90 days" (null if not mentioned)

Query: "${query}"

Respond ONLY with valid JSON, no explanation.`;

    const parseResponse = await openai.chat.completions.create({
      model: "gpt-4o",
      max_tokens: 500,
      messages: [{ role: "user", content: parsePrompt }],
      response_format: { type: "json_object" },
    });

    const parsedContent = parseResponse.choices[0]?.message?.content || "{}";
    let parsedIntent: ParsedIntent;
    
    try {
      parsedIntent = JSON.parse(parsedContent);
    } catch {
      parsedIntent = {
        intent_type: "unknown",
        counties: [],
        min_acres: null,
        max_acres: null,
        zoning_codes: [],
        opportunity_zone: null,
        min_value: null,
        max_value: null,
        permit_types: [],
        time_range_days: null,
      };
    }

    // Step 2: Execute parameterized search using our secure function
    let results: unknown[] = [];
    let resultCount = 0;

    if (parsedIntent.intent_type === "search" || parsedIntent.intent_type === "unknown") {
      // Map county names to FIPS codes (simplified - would have full mapping)
      const countyFipsMap: Record<string, string> = {
        "travis": "48453",
        "harris": "48201",
        "dallas": "48113",
        "bexar": "48029",
        "tarrant": "48439",
        "collin": "48085",
        "denton": "48121",
        "fort bend": "48157",
        "williamson": "48491",
        "montgomery": "48339",
      };

      const countyFips = parsedIntent.counties.length > 0
        ? countyFipsMap[parsedIntent.counties[0].toLowerCase()] || null
        : null;

      // Call our secure search function
      const { data, error } = await supabase.rpc("search_parcels", {
        p_county_fips: countyFips,
        p_min_acres: parsedIntent.min_acres,
        p_max_acres: parsedIntent.max_acres,
        p_zoning_codes: parsedIntent.zoning_codes.length > 0 ? parsedIntent.zoning_codes : null,
        p_opportunity_zone: parsedIntent.opportunity_zone,
        p_limit: 50,
      });

      if (error) {
        console.error("Search error:", error);
      } else {
        results = data || [];
        resultCount = results.length;
      }
    }

    // Step 3: Generate explanation
    const explanationPrompt = `You are an AI assistant for a Texas real estate intelligence platform.

The user asked: "${query}"

You interpreted this as:
- Intent: ${parsedIntent.intent_type}
- Counties: ${parsedIntent.counties.join(", ") || "any"}
- Acreage: ${parsedIntent.min_acres || "any"} to ${parsedIntent.max_acres || "any"} acres
- Zoning: ${parsedIntent.zoning_codes.join(", ") || "any"}
- Opportunity Zone: ${parsedIntent.opportunity_zone === null ? "not specified" : parsedIntent.opportunity_zone ? "yes" : "no"}

Results found: ${resultCount}

Provide a brief (2-3 sentence) explanation of what you searched for and the results. Be professional and precise.`;

    const explanationResponse = await openai.chat.completions.create({
      model: "gpt-4o",
      max_tokens: 200,
      messages: [{ role: "user", content: explanationPrompt }],
    });

    const explanation = explanationResponse.choices[0]?.message?.content || 
      `Searched for properties matching your criteria. Found ${resultCount} results.`;

    const executionTime = Date.now() - startTime;

    // Step 4: Log to audit table (MANDATORY)
    const { error: auditError } = await supabase
      .from("ai_audit_logs")
      .insert({
        user_id: userId,
        session_id: session_id || null,
        query_text: query,
        interpreted_intent: parsedIntent.intent_type,
        spatial_filters: {
          counties: parsedIntent.counties,
          min_acres: parsedIntent.min_acres,
          max_acres: parsedIntent.max_acres,
          opportunity_zone: parsedIntent.opportunity_zone,
        },
        financial_filters: {
          min_value: parsedIntent.min_value,
          max_value: parsedIntent.max_value,
          zoning_codes: parsedIntent.zoning_codes,
        },
        temporal_filters: {
          time_range_days: parsedIntent.time_range_days,
          permit_types: parsedIntent.permit_types,
        },
        executed_query: `search_parcels(county=${parsedIntent.counties[0] || "any"}, acres=${parsedIntent.min_acres}-${parsedIntent.max_acres}, zoning=${parsedIntent.zoning_codes.join(",") || "any"})`,
        result_count: resultCount,
        execution_time_ms: executionTime,
        confidence_score: 0.85,
        model_version: "gpt-4o",
        explanation: explanation,
      })
      .select();

    if (auditError) {
      console.error("Audit log error:", auditError);
    }

    // Return response
    return new Response(
      JSON.stringify({
        success: true,
        query: query,
        interpretation: parsedIntent,
        results: results,
        result_count: resultCount,
        confidence: 0.85,
        explanation: explanation,
        execution_time_ms: executionTime,
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      }
    );

  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ 
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error"
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      }
    );
  }
});
