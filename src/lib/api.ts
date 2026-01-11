const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "";

interface AIQueryResponse {
  success: boolean;
  query: string;
  interpretation: {
    intent_type: string;
    counties: string[];
    min_acres: number | null;
    max_acres: number | null;
    zoning_codes: string[];
    opportunity_zone: boolean | null;
  };
  results: unknown[];
  result_count: number;
  confidence: number;
  explanation: string;
  execution_time_ms: number;
}

export async function aiSpatialQuery(
  query: string,
  sessionId?: string,
  accessToken?: string
): Promise<AIQueryResponse> {
  const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-spatial-query`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
    },
    body: JSON.stringify({ query, session_id: sessionId }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to execute query");
  }

  return response.json();
}

export async function getParcelInsight(parcelId: string, accessToken?: string) {
  const response = await fetch(`${SUPABASE_URL}/functions/v1/parcel-insight`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
    },
    body: JSON.stringify({ parcel_id: parcelId }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to get parcel insight");
  }

  return response.json();
}

export async function getMarketForecast(
  countyFips?: string,
  geoHash?: string,
  accessToken?: string
) {
  const response = await fetch(`${SUPABASE_URL}/functions/v1/market-forecast`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
    },
    body: JSON.stringify({ county_fips: countyFips, geo_hash: geoHash }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to get market forecast");
  }

  return response.json();
}
