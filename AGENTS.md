# Project rules

- Official county parcel records are read live in the browser from each appraisal district's public GIS service through `src/lib/countyRecords.ts`, one bounded request per view; add a county by adding a source there. Why: no backend is connected, and records must never be bulk-loaded or invented.
- Figures a county does not publish stay null and are shown as "Not published"; never fill them with generated values. Why: official and demo data must not be mixed.
