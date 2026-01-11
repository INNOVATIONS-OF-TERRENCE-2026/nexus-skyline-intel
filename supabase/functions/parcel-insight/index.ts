import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import OpenAI from "https://esm.sh/openai@4.20.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface InsightRequest {
  parcel_id: string;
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

    const { parcel_id }: InsightRequest = await req.json();

    if (!parcel_id || typeof parcel_id !== "string") {
      return new Response(
        JSON.stringify({ error: "Invalid parcel_id" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Fetch parcel data
    const { data: parcel, error: parcelError } = await supabase
      .from("parcels")
      .select("*")
      .eq("parcel_id", parcel_id)
      .maybeSingle();

    if (parcelError || !parcel) {
      return new Response(
        JSON.stringify({ error: "Parcel not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Fetch valuation history
    const { data: valuations } = await supabase
      .from("valuations")
      .select("*")
      .eq("parcel_id", parcel_id)
      .order("tax_year", { ascending: false })
      .limit(5);

    // Fetch sales history
    const { data: sales } = await supabase
      .from("sales_history")
      .select("*")
      .eq("parcel_id", parcel_id)
      .order("sale_date", { ascending: false })
      .limit(5);

    // Fetch permits
    const { data: permits } = await supabase
      .from("permits")
      .select("*")
      .eq("parcel_id", parcel_id)
      .order("issue_date", { ascending: false })
      .limit(10);

    // Fetch current owner
    const { data: ownership } = await supabase
      .from("parcel_ownership")
      .select(`
        *,
        owners:owner_id (
          normalized_name,
          entity_type
        )
      `)
      .eq("parcel_id", parcel_id)
      .eq("is_current", true)
      .limit(1);

    // Generate AI insight
    const dataContext = {
      parcel,
      valuations: valuations || [],
      sales: sales || [],
      permits: permits || [],
      ownership: ownership || [],
    };

    const insightPrompt = `You are a real estate analyst for a Texas property intelligence platform.

Analyze this parcel data and provide insights:

Parcel ID: ${parcel.parcel_id}
Address: ${parcel.situs_address}, ${parcel.situs_city}
County: ${parcel.county_name}
Land Area: ${parcel.land_area_acres} acres
Zoning: ${parcel.zoning_code}
Land Use: ${parcel.land_use}
Opportunity Zone: ${parcel.opportunity_zone ? "Yes" : "No"}

Valuation History (${valuations?.length || 0} years):
${valuations?.map(v => `- ${v.tax_year}: $${v.total_value?.toLocaleString()}`).join("\n") || "No data"}

Sales History (${sales?.length || 0} transactions):
${sales?.map(s => `- ${s.sale_date}: $${s.sale_price?.toLocaleString()}`).join("\n") || "No data"}

Permits (${permits?.length || 0} records):
${permits?.map(p => `- ${p.issue_date}: ${p.permit_type} - $${p.estimated_cost?.toLocaleString()}`).join("\n") || "No data"}

Provide:
1. A 2-3 sentence summary of this property
2. Key investment considerations (2-3 points)
3. Potential opportunities or risks (2-3 points)

Be concise, data-driven, and professional.`;

    const insightResponse = await openai.chat.completions.create({
      model: "gpt-4o",
      max_tokens: 500,
      messages: [{ role: "user", content: insightPrompt }],
    });

    const insight = insightResponse.choices[0]?.message?.content || "Unable to generate insight.";

    // Calculate appreciation if we have valuation data
    let appreciation = null;
    if (valuations && valuations.length >= 2) {
      const currentValue = valuations[0].total_value;
      const previousValue = valuations[1].total_value;
      if (currentValue && previousValue) {
        appreciation = ((currentValue - previousValue) / previousValue * 100).toFixed(2);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        parcel_id,
        parcel,
        valuations: valuations || [],
        sales: sales || [],
        permits: permits || [],
        ownership: ownership || [],
        analysis: {
          insight,
          appreciation_yoy: appreciation,
          permit_activity: permits?.length || 0,
          sale_count: sales?.length || 0,
        },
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
