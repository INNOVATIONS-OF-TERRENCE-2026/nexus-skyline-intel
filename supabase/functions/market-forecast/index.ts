import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import OpenAI from "https://esm.sh/openai@4.20.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ForecastRequest {
  county_fips?: string;
  geo_hash?: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const openaiKey = Deno.env.get("OPENAI_API_KEY")!;

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const openai = new OpenAI({ apiKey: openaiKey });

    const { county_fips, geo_hash }: ForecastRequest = await req.json();

    if (!county_fips && !geo_hash) {
      return new Response(
        JSON.stringify({ error: "Provide county_fips or geo_hash" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Fetch market metrics
    let metricsQuery = supabase
      .from("market_metrics")
      .select("*")
      .order("metric_date", { ascending: false })
      .limit(12);

    if (county_fips) {
      metricsQuery = metricsQuery.eq("county_fips", county_fips);
    } else if (geo_hash) {
      metricsQuery = metricsQuery.eq("geo_hash", geo_hash);
    }

    const { data: metrics, error: metricsError } = await metricsQuery;

    if (metricsError) {
      console.error("Metrics error:", metricsError);
    }

    // Fetch county summary if we have a county_fips
    let countySummary = null;
    if (county_fips) {
      const { data } = await supabase.rpc("get_county_summary", {
        p_county_fips: county_fips,
      });
      countySummary = data?.[0] || null;
    }

    // Generate forecast using AI
    const forecastPrompt = `You are a real estate market analyst for Texas.

Based on this market data, provide a forecast:

County/Area: ${county_fips || geo_hash}
${countySummary ? `
County Summary:
- Total Parcels: ${countySummary.total_parcels?.toLocaleString()}
- Total Land: ${countySummary.total_land_acres?.toLocaleString()} acres
- Avg Price/Acre: $${countySummary.avg_price_per_acre?.toLocaleString()}
- 12-Month Appreciation: ${countySummary.appreciation_12mo}%
- 90-Day Permit Count: ${countySummary.permit_count_90d}
` : ""}

Recent Market Metrics (${metrics?.length || 0} data points):
${metrics?.slice(0, 6).map(m => 
  `- ${m.metric_date}: $${m.price_per_acre}/acre, ${m.appreciation_12mo}% YoY, ${m.permit_velocity} permits/90d`
).join("\n") || "Limited data available"}

Provide:
1. Market Health Score (1-10) with brief justification
2. 6-Month Price Forecast (bullish/neutral/bearish) with reasoning
3. Top 2 opportunities in this market
4. Top 2 risks to watch

Be data-driven and specific. Format as JSON with keys: health_score, health_justification, forecast_direction, forecast_reasoning, opportunities, risks`;

    const forecastResponse = await openai.chat.completions.create({
      model: "gpt-4o",
      max_tokens: 600,
      messages: [{ role: "user", content: forecastPrompt }],
      response_format: { type: "json_object" },
    });

    let forecast;
    try {
      forecast = JSON.parse(forecastResponse.choices[0]?.message?.content || "{}");
    } catch {
      forecast = {
        health_score: 5,
        health_justification: "Insufficient data for analysis",
        forecast_direction: "neutral",
        forecast_reasoning: "More data needed for accurate forecasting",
        opportunities: [],
        risks: [],
      };
    }

    return new Response(
      JSON.stringify({
        success: true,
        county_fips,
        geo_hash,
        county_summary: countySummary,
        metrics: metrics || [],
        forecast,
        generated_at: new Date().toISOString(),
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
