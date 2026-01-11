-- NEXUS REALTY INTELLIGENCE
-- Complete Database Schema for Texas Real Estate Intelligence
-- Execute this in Supabase SQL Editor

-- ============================================
-- STEP 1: Enable Required Extensions
-- ============================================

CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================
-- STEP 2: Create Nexus Schema
-- ============================================

CREATE SCHEMA IF NOT EXISTS nexus;

-- ============================================
-- STEP 3: Create User Roles (Security Best Practice)
-- ============================================

CREATE TYPE public.app_role AS ENUM ('admin', 'analyst', 'user');

CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL DEFAULT 'user',
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles (prevents RLS recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- ============================================
-- STEP 4: Core Tables
-- ============================================

-- Parcels: The heart of the system
CREATE TABLE nexus.parcels (
    parcel_id TEXT PRIMARY KEY,
    county_fips TEXT NOT NULL,
    county_name TEXT,
    geometry GEOMETRY(MULTIPOLYGON, 4326),
    centroid GEOMETRY(POINT, 4326),
    situs_address TEXT,
    situs_city TEXT,
    situs_zip TEXT,
    land_area_acres NUMERIC,
    land_use TEXT,
    zoning_code TEXT,
    flood_zone TEXT,
    opportunity_zone BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Spatial index for fast queries
CREATE INDEX idx_parcels_geometry ON nexus.parcels USING GIST (geometry);
CREATE INDEX idx_parcels_centroid ON nexus.parcels USING GIST (centroid);
CREATE INDEX idx_parcels_county ON nexus.parcels (county_fips);
CREATE INDEX idx_parcels_zoning ON nexus.parcels (zoning_code);

-- Owners: Normalized entity records
CREATE TABLE nexus.owners (
    owner_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    normalized_name TEXT NOT NULL,
    entity_type TEXT,
    mailing_address TEXT,
    mailing_city TEXT,
    mailing_state TEXT,
    mailing_zip TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_owners_name ON nexus.owners (normalized_name);
CREATE INDEX idx_owners_entity_type ON nexus.owners (entity_type);

-- Parcel Ownership: Junction table with history
CREATE TABLE nexus.parcel_ownership (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parcel_id TEXT REFERENCES nexus.parcels(parcel_id) ON DELETE CASCADE,
    owner_id UUID REFERENCES nexus.owners(owner_id) ON DELETE CASCADE,
    ownership_percentage NUMERIC DEFAULT 100,
    acquisition_date DATE,
    is_current BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE (parcel_id, owner_id, acquisition_date)
);

CREATE INDEX idx_ownership_parcel ON nexus.parcel_ownership (parcel_id);
CREATE INDEX idx_ownership_owner ON nexus.parcel_ownership (owner_id);
CREATE INDEX idx_ownership_current ON nexus.parcel_ownership (is_current) WHERE is_current = TRUE;

-- Valuations: Historical tax assessments
CREATE TABLE nexus.valuations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parcel_id TEXT REFERENCES nexus.parcels(parcel_id) ON DELETE CASCADE,
    tax_year INT NOT NULL,
    land_value NUMERIC,
    improvement_value NUMERIC,
    total_value NUMERIC,
    appraised_value NUMERIC,
    taxable_value NUMERIC,
    source TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE (parcel_id, tax_year)
);

CREATE INDEX idx_valuations_parcel ON nexus.valuations (parcel_id);
CREATE INDEX idx_valuations_year ON nexus.valuations (tax_year);
CREATE INDEX idx_valuations_total ON nexus.valuations (total_value);

-- Sales History: Transaction records
CREATE TABLE nexus.sales_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parcel_id TEXT REFERENCES nexus.parcels(parcel_id) ON DELETE CASCADE,
    sale_date DATE NOT NULL,
    sale_price NUMERIC,
    price_per_acre NUMERIC,
    deed_type TEXT,
    grantor TEXT,
    grantee TEXT,
    document_number TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_sales_parcel ON nexus.sales_history (parcel_id);
CREATE INDEX idx_sales_date ON nexus.sales_history (sale_date);
CREATE INDEX idx_sales_price ON nexus.sales_history (sale_price);

-- Permits: Building permit tracking
CREATE TABLE nexus.permits (
    permit_id TEXT PRIMARY KEY,
    parcel_id TEXT REFERENCES nexus.parcels(parcel_id) ON DELETE SET NULL,
    permit_type TEXT,
    permit_subtype TEXT,
    description TEXT,
    issue_date DATE,
    expiration_date DATE,
    estimated_cost NUMERIC,
    actual_cost NUMERIC,
    status TEXT,
    contractor_name TEXT,
    county_fips TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_permits_parcel ON nexus.permits (parcel_id);
CREATE INDEX idx_permits_type ON nexus.permits (permit_type);
CREATE INDEX idx_permits_date ON nexus.permits (issue_date);
CREATE INDEX idx_permits_status ON nexus.permits (status);
CREATE INDEX idx_permits_county ON nexus.permits (county_fips);

-- Market Metrics: Geo-hashed market indicators
CREATE TABLE nexus.market_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    geo_hash TEXT NOT NULL,
    county_fips TEXT,
    metric_date DATE NOT NULL,
    price_per_acre NUMERIC,
    median_sale_price NUMERIC,
    appreciation_12mo NUMERIC,
    appreciation_36mo NUMERIC,
    permit_velocity NUMERIC,
    liquidity_score NUMERIC,
    days_on_market_avg NUMERIC,
    inventory_count INT,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE (geo_hash, metric_date)
);

CREATE INDEX idx_metrics_geohash ON nexus.market_metrics (geo_hash);
CREATE INDEX idx_metrics_county ON nexus.market_metrics (county_fips);
CREATE INDEX idx_metrics_date ON nexus.market_metrics (metric_date);

-- AI Audit Logs: MANDATORY - Every AI decision logged
CREATE TABLE nexus.ai_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT now(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    session_id TEXT,
    query_text TEXT NOT NULL,
    interpreted_intent TEXT,
    spatial_filters JSONB,
    financial_filters JSONB,
    temporal_filters JSONB,
    executed_query TEXT,
    result_count INT,
    execution_time_ms INT,
    confidence_score NUMERIC,
    model_version TEXT,
    explanation TEXT,
    error_message TEXT
);

CREATE INDEX idx_audit_user ON nexus.ai_audit_logs (user_id);
CREATE INDEX idx_audit_created ON nexus.ai_audit_logs (created_at);
CREATE INDEX idx_audit_session ON nexus.ai_audit_logs (session_id);

-- Texas Counties Reference Table
CREATE TABLE nexus.texas_counties (
    fips_code TEXT PRIMARY KEY,
    county_name TEXT NOT NULL,
    region TEXT,
    population INT,
    land_area_sq_miles NUMERIC,
    geometry GEOMETRY(MULTIPOLYGON, 4326),
    centroid GEOMETRY(POINT, 4326)
);

CREATE INDEX idx_counties_geometry ON nexus.texas_counties USING GIST (geometry);
CREATE INDEX idx_counties_region ON nexus.texas_counties (region);

-- ============================================
-- STEP 5: Enable Row Level Security
-- ============================================

ALTER TABLE nexus.parcels ENABLE ROW LEVEL SECURITY;
ALTER TABLE nexus.owners ENABLE ROW LEVEL SECURITY;
ALTER TABLE nexus.parcel_ownership ENABLE ROW LEVEL SECURITY;
ALTER TABLE nexus.valuations ENABLE ROW LEVEL SECURITY;
ALTER TABLE nexus.sales_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE nexus.permits ENABLE ROW LEVEL SECURITY;
ALTER TABLE nexus.market_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE nexus.ai_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE nexus.texas_counties ENABLE ROW LEVEL SECURITY;

-- ============================================
-- STEP 6: RLS Policies
-- ============================================

-- Public read access for property data
CREATE POLICY "Anyone can read parcels" ON nexus.parcels FOR SELECT USING (true);
CREATE POLICY "Anyone can read valuations" ON nexus.valuations FOR SELECT USING (true);
CREATE POLICY "Anyone can read sales history" ON nexus.sales_history FOR SELECT USING (true);
CREATE POLICY "Anyone can read permits" ON nexus.permits FOR SELECT USING (true);
CREATE POLICY "Anyone can read market metrics" ON nexus.market_metrics FOR SELECT USING (true);
CREATE POLICY "Anyone can read counties" ON nexus.texas_counties FOR SELECT USING (true);

-- Authenticated read for sensitive data
CREATE POLICY "Authenticated can read owners" ON nexus.owners FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated can read ownership" ON nexus.parcel_ownership FOR SELECT TO authenticated USING (true);

-- Audit logs: users see own, admins see all
CREATE POLICY "Users can read own audit logs" ON nexus.ai_audit_logs FOR SELECT TO authenticated
USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- User roles policy
CREATE POLICY "Users can read own roles" ON public.user_roles FOR SELECT TO authenticated
USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- Service role writes only
CREATE POLICY "Service role writes parcels" ON nexus.parcels FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role updates parcels" ON nexus.parcels FOR UPDATE USING (auth.role() = 'service_role');
CREATE POLICY "Service role writes owners" ON nexus.owners FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role writes ownership" ON nexus.parcel_ownership FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role writes valuations" ON nexus.valuations FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role writes sales" ON nexus.sales_history FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role writes permits" ON nexus.permits FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role writes metrics" ON nexus.market_metrics FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role writes audit logs" ON nexus.ai_audit_logs FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service role writes counties" ON nexus.texas_counties FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Admins manage roles" ON public.user_roles FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- ============================================
-- STEP 7: Helper Functions
-- ============================================

CREATE OR REPLACE FUNCTION nexus.search_parcels(
    p_county_fips TEXT DEFAULT NULL,
    p_min_acres NUMERIC DEFAULT NULL,
    p_max_acres NUMERIC DEFAULT NULL,
    p_zoning_codes TEXT[] DEFAULT NULL,
    p_opportunity_zone BOOLEAN DEFAULT NULL,
    p_limit INT DEFAULT 50
)
RETURNS TABLE (
    parcel_id TEXT,
    county_name TEXT,
    situs_address TEXT,
    land_area_acres NUMERIC,
    zoning_code TEXT,
    opportunity_zone BOOLEAN,
    latest_value NUMERIC
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = nexus
AS $$
    SELECT 
        p.parcel_id,
        p.county_name,
        p.situs_address,
        p.land_area_acres,
        p.zoning_code,
        p.opportunity_zone,
        v.total_value AS latest_value
    FROM nexus.parcels p
    LEFT JOIN LATERAL (
        SELECT total_value 
        FROM nexus.valuations 
        WHERE parcel_id = p.parcel_id 
        ORDER BY tax_year DESC 
        LIMIT 1
    ) v ON true
    WHERE 
        (p_county_fips IS NULL OR p.county_fips = p_county_fips)
        AND (p_min_acres IS NULL OR p.land_area_acres >= p_min_acres)
        AND (p_max_acres IS NULL OR p.land_area_acres <= p_max_acres)
        AND (p_zoning_codes IS NULL OR p.zoning_code = ANY(p_zoning_codes))
        AND (p_opportunity_zone IS NULL OR p.opportunity_zone = p_opportunity_zone)
    LIMIT p_limit;
$$;

CREATE OR REPLACE FUNCTION nexus.get_county_summary(p_county_fips TEXT)
RETURNS TABLE (
    county_name TEXT,
    total_parcels BIGINT,
    total_land_acres NUMERIC,
    avg_price_per_acre NUMERIC,
    appreciation_12mo NUMERIC,
    permit_count_90d BIGINT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = nexus
AS $$
    SELECT 
        c.county_name,
        COUNT(DISTINCT p.parcel_id) AS total_parcels,
        SUM(p.land_area_acres) AS total_land_acres,
        AVG(m.price_per_acre) AS avg_price_per_acre,
        AVG(m.appreciation_12mo) AS appreciation_12mo,
        (SELECT COUNT(*) FROM nexus.permits WHERE county_fips = p_county_fips AND issue_date >= CURRENT_DATE - INTERVAL '90 days') AS permit_count_90d
    FROM nexus.texas_counties c
    LEFT JOIN nexus.parcels p ON p.county_fips = c.fips_code
    LEFT JOIN nexus.market_metrics m ON m.county_fips = c.fips_code
    WHERE c.fips_code = p_county_fips
    GROUP BY c.county_name;
$$;

-- Updated at trigger
CREATE OR REPLACE FUNCTION nexus.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER parcels_updated_at BEFORE UPDATE ON nexus.parcels FOR EACH ROW EXECUTE FUNCTION nexus.update_updated_at();
CREATE TRIGGER owners_updated_at BEFORE UPDATE ON nexus.owners FOR EACH ROW EXECUTE FUNCTION nexus.update_updated_at();
CREATE TRIGGER permits_updated_at BEFORE UPDATE ON nexus.permits FOR EACH ROW EXECUTE FUNCTION nexus.update_updated_at();
