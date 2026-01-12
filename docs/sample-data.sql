-- NEXUS REALTY INTELLIGENCE - Sample Texas Parcels
-- 50+ sample parcels for Dallas, Harris, and Travis counties

-- Dallas County Parcels (20)
INSERT INTO nexus.parcels (parcel_id, county, situs_address, situs_city, situs_zip, land_use, zoning, acreage, market_value, centroid, is_sample) VALUES
('DAL-001', 'Dallas', '1234 Commerce St', 'Dallas', '75201', 'Commercial', 'C-1', 2.45, 4250000, ST_SetSRID(ST_MakePoint(-96.7970, 32.7767), 4326), true),
('DAL-002', 'Dallas', '5678 Main St', 'Dallas', '75202', 'Commercial', 'C-2', 1.80, 2890000, ST_SetSRID(ST_MakePoint(-96.7998, 32.7810), 4326), true),
('DAL-003', 'Dallas', '910 Oak Lawn Ave', 'Dallas', '75219', 'Multi-Family', 'R-3', 3.20, 5600000, ST_SetSRID(ST_MakePoint(-96.8102, 32.8121), 4326), true),
('DAL-004', 'Dallas', '2345 Industrial Blvd', 'Dallas', '75207', 'Industrial', 'I-1', 8.50, 3200000, ST_SetSRID(ST_MakePoint(-96.8234, 32.7654), 4326), true),
('DAL-005', 'Dallas', '6789 Preston Rd', 'Dallas', '75230', 'Commercial', 'C-1', 1.20, 1850000, ST_SetSRID(ST_MakePoint(-96.8012, 32.8890), 4326), true),
('DAL-006', 'Dallas', '1111 Mockingbird Ln', 'Dallas', '75206', 'Single-Family', 'R-1', 0.45, 890000, ST_SetSRID(ST_MakePoint(-96.7856, 32.8345), 4326), true),
('DAL-007', 'Dallas', '2222 Greenville Ave', 'Dallas', '75206', 'Mixed-Use', 'MU', 1.80, 3400000, ST_SetSRID(ST_MakePoint(-96.7701, 32.8401), 4326), true),
('DAL-008', 'Dallas', '3333 Harry Hines Blvd', 'Dallas', '75235', 'Industrial', 'I-2', 12.00, 4500000, ST_SetSRID(ST_MakePoint(-96.8456, 32.8123), 4326), true),
('DAL-009', 'Dallas', '4444 Ross Ave', 'Dallas', '75204', 'Commercial', 'C-1', 0.95, 2100000, ST_SetSRID(ST_MakePoint(-96.7823, 32.7912), 4326), true),
('DAL-010', 'Dallas', '5555 Belt Line Rd', 'Dallas', '75254', 'Commercial', 'C-2', 4.20, 6700000, ST_SetSRID(ST_MakePoint(-96.8234, 32.9456), 4326), true),
('DAL-011', 'Dallas', '6666 LBJ Fwy', 'Dallas', '75240', 'Office', 'O-1', 3.80, 8900000, ST_SetSRID(ST_MakePoint(-96.7890, 32.9234), 4326), true),
('DAL-012', 'Dallas', '7777 Stemmons Fwy', 'Dallas', '75247', 'Industrial', 'I-1', 15.00, 5200000, ST_SetSRID(ST_MakePoint(-96.8567, 32.8234), 4326), true),
('DAL-013', 'Dallas', '8888 Northwest Hwy', 'Dallas', '75225', 'Commercial', 'C-1', 2.10, 4100000, ST_SetSRID(ST_MakePoint(-96.7945, 32.8678), 4326), true),
('DAL-014', 'Dallas', '9999 Inwood Rd', 'Dallas', '75209', 'Multi-Family', 'R-3', 2.80, 4800000, ST_SetSRID(ST_MakePoint(-96.8234, 32.8345), 4326), true),
('DAL-015', 'Dallas', '1010 Cedar Springs Rd', 'Dallas', '75201', 'Mixed-Use', 'MU', 1.50, 5500000, ST_SetSRID(ST_MakePoint(-96.8045, 32.7989), 4326), true),
('DAL-016', 'Dallas', '1212 Maple Ave', 'Dallas', '75201', 'Commercial', 'C-1', 0.80, 1600000, ST_SetSRID(ST_MakePoint(-96.8078, 32.7934), 4326), true),
('DAL-017', 'Dallas', '1313 McKinney Ave', 'Dallas', '75204', 'Mixed-Use', 'MU', 2.20, 6200000, ST_SetSRID(ST_MakePoint(-96.7912, 32.7978), 4326), true),
('DAL-018', 'Dallas', '1414 Deep Ellum', 'Dallas', '75226', 'Entertainment', 'E-1', 1.10, 2800000, ST_SetSRID(ST_MakePoint(-96.7734, 32.7845), 4326), true),
('DAL-019', 'Dallas', '1515 Design District', 'Dallas', '75207', 'Commercial', 'C-2', 3.50, 4900000, ST_SetSRID(ST_MakePoint(-96.8189, 32.7878), 4326), true),
('DAL-020', 'Dallas', '1616 Victory Park', 'Dallas', '75219', 'Mixed-Use', 'MU', 5.00, 12000000, ST_SetSRID(ST_MakePoint(-96.8112, 32.7901), 4326), true);

-- Harris County Parcels (20)
INSERT INTO nexus.parcels (parcel_id, county, situs_address, situs_city, situs_zip, land_use, zoning, acreage, market_value, centroid, is_sample) VALUES
('HAR-001', 'Harris', '1000 Main St', 'Houston', '77002', 'Commercial', 'C-1', 1.50, 8500000, ST_SetSRID(ST_MakePoint(-95.3698, 29.7604), 4326), true),
('HAR-002', 'Harris', '2000 Post Oak Blvd', 'Houston', '77056', 'Office', 'O-1', 2.80, 15000000, ST_SetSRID(ST_MakePoint(-95.4612, 29.7512), 4326), true),
('HAR-003', 'Harris', '3000 Westheimer Rd', 'Houston', '77027', 'Commercial', 'C-2', 3.20, 6700000, ST_SetSRID(ST_MakePoint(-95.4234, 29.7401), 4326), true),
('HAR-004', 'Harris', '4000 Washington Ave', 'Houston', '77007', 'Mixed-Use', 'MU', 2.10, 4200000, ST_SetSRID(ST_MakePoint(-95.3945, 29.7689), 4326), true),
('HAR-005', 'Harris', '5000 Heights Blvd', 'Houston', '77008', 'Multi-Family', 'R-3', 1.80, 3100000, ST_SetSRID(ST_MakePoint(-95.3978, 29.7934), 4326), true),
('HAR-006', 'Harris', '6000 Kirby Dr', 'Houston', '77030', 'Commercial', 'C-1', 1.20, 4800000, ST_SetSRID(ST_MakePoint(-95.4145, 29.7234), 4326), true),
('HAR-007', 'Harris', '7000 Memorial Dr', 'Houston', '77024', 'Single-Family', 'R-1', 2.50, 2900000, ST_SetSRID(ST_MakePoint(-95.4567, 29.7656), 4326), true),
('HAR-008', 'Harris', '8000 Gulf Fwy', 'Houston', '77017', 'Industrial', 'I-1', 18.00, 4100000, ST_SetSRID(ST_MakePoint(-95.3123, 29.6789), 4326), true),
('HAR-009', 'Harris', '9000 I-10 East', 'Houston', '77029', 'Industrial', 'I-2', 25.00, 5500000, ST_SetSRID(ST_MakePoint(-95.2789, 29.7456), 4326), true),
('HAR-010', 'Harris', '1001 Energy Corridor', 'Houston', '77079', 'Office', 'O-1', 8.50, 22000000, ST_SetSRID(ST_MakePoint(-95.5623, 29.7678), 4326), true),
('HAR-011', 'Harris', '1102 Galleria Area', 'Houston', '77057', 'Commercial', 'C-1', 2.00, 9800000, ST_SetSRID(ST_MakePoint(-95.4589, 29.7389), 4326), true),
('HAR-012', 'Harris', '1203 Medical Center', 'Houston', '77030', 'Medical', 'M-1', 4.50, 18000000, ST_SetSRID(ST_MakePoint(-95.3978, 29.7089), 4326), true),
('HAR-013', 'Harris', '1304 Midtown', 'Houston', '77004', 'Mixed-Use', 'MU', 1.60, 5200000, ST_SetSRID(ST_MakePoint(-95.3789, 29.7456), 4326), true),
('HAR-014', 'Harris', '1405 Montrose', 'Houston', '77006', 'Multi-Family', 'R-3', 1.40, 2800000, ST_SetSRID(ST_MakePoint(-95.3912, 29.7512), 4326), true),
('HAR-015', 'Harris', '1506 River Oaks', 'Houston', '77019', 'Single-Family', 'R-1', 1.80, 4500000, ST_SetSRID(ST_MakePoint(-95.4234, 29.7534), 4326), true),
('HAR-016', 'Harris', '1607 Ship Channel', 'Houston', '77015', 'Industrial', 'I-1', 45.00, 8900000, ST_SetSRID(ST_MakePoint(-95.2345, 29.7234), 4326), true),
('HAR-017', 'Harris', '1708 Spring Branch', 'Houston', '77055', 'Commercial', 'C-2', 3.80, 4100000, ST_SetSRID(ST_MakePoint(-95.4789, 29.7889), 4326), true),
('HAR-018', 'Harris', '1809 Sugar Land', 'Sugar Land', '77478', 'Commercial', 'C-1', 5.20, 6700000, ST_SetSRID(ST_MakePoint(-95.6234, 29.6189), 4326), true),
('HAR-019', 'Harris', '1910 The Woodlands', 'The Woodlands', '77380', 'Mixed-Use', 'MU', 8.00, 12500000, ST_SetSRID(ST_MakePoint(-95.4912, 30.1578), 4326), true),
('HAR-020', 'Harris', '2011 Katy Fwy', 'Katy', '77494', 'Commercial', 'C-2', 12.00, 8200000, ST_SetSRID(ST_MakePoint(-95.7567, 29.7856), 4326), true);

-- Travis County Parcels (10)
INSERT INTO nexus.parcels (parcel_id, county, situs_address, situs_city, situs_zip, land_use, zoning, acreage, market_value, centroid, is_sample) VALUES
('TRA-001', 'Travis', '100 Congress Ave', 'Austin', '78701', 'Commercial', 'CBD', 0.80, 12000000, ST_SetSRID(ST_MakePoint(-97.7431, 30.2672), 4326), true),
('TRA-002', 'Travis', '200 6th St', 'Austin', '78701', 'Entertainment', 'E-1', 0.45, 5800000, ST_SetSRID(ST_MakePoint(-97.7412, 30.2678), 4326), true),
('TRA-003', 'Travis', '300 S Lamar Blvd', 'Austin', '78704', 'Mixed-Use', 'MU', 2.20, 7500000, ST_SetSRID(ST_MakePoint(-97.7656, 30.2534), 4326), true),
('TRA-004', 'Travis', '400 Domain Dr', 'Austin', '78758', 'Commercial', 'C-1', 5.50, 18000000, ST_SetSRID(ST_MakePoint(-97.7234, 30.4012), 4326), true),
('TRA-005', 'Travis', '500 E Riverside Dr', 'Austin', '78741', 'Multi-Family', 'R-3', 8.00, 22000000, ST_SetSRID(ST_MakePoint(-97.7234, 30.2389), 4326), true),
('TRA-006', 'Travis', '600 Research Blvd', 'Austin', '78759', 'Office', 'O-1', 12.00, 28000000, ST_SetSRID(ST_MakePoint(-97.7456, 30.3856), 4326), true),
('TRA-007', 'Travis', '700 S Congress Ave', 'Austin', '78704', 'Commercial', 'C-2', 1.80, 4200000, ST_SetSRID(ST_MakePoint(-97.7489, 30.2478), 4326), true),
('TRA-008', 'Travis', '800 E 7th St', 'Austin', '78702', 'Mixed-Use', 'MU', 1.20, 3800000, ST_SetSRID(ST_MakePoint(-97.7289, 30.2645), 4326), true),
('TRA-009', 'Travis', '900 Mueller Blvd', 'Austin', '78723', 'Mixed-Use', 'MU', 15.00, 35000000, ST_SetSRID(ST_MakePoint(-97.7012, 30.2989), 4326), true),
('TRA-010', 'Travis', '1000 Tesla Way', 'Austin', '78725', 'Industrial', 'I-1', 50.00, 45000000, ST_SetSRID(ST_MakePoint(-97.6123, 30.2234), 4326), true);

-- Add sample valuations for each parcel
INSERT INTO nexus.valuations (parcel_id, tax_year, land_value, improvement_value, market_value, assessed_value)
SELECT parcel_id, 2024, market_value * 0.3, market_value * 0.7, market_value, market_value * 0.85
FROM nexus.parcels WHERE is_sample = true;

-- Add sample market metrics
INSERT INTO nexus.market_metrics (geohash, metric_date, median_price_sqft, avg_dom, inventory_months, yoy_appreciation)
VALUES
('9v6k', '2024-01-01', 285.50, 32, 2.4, 8.5),
('9v6m', '2024-01-01', 312.00, 28, 2.1, 9.2),
('9v6q', '2024-01-01', 245.75, 45, 3.2, 6.8),
('9vk1', '2024-01-01', 198.25, 38, 2.8, 7.4),
('9vk4', '2024-01-01', 225.00, 35, 2.5, 8.1);
