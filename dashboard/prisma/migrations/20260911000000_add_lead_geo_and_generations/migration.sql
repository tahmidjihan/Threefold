-- Add geo/targeting columns to leads + job history for dashboard-triggered generation
ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "city" TEXT;
ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "country" TEXT DEFAULT 'GB';
ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "postcode" TEXT;
ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "address" TEXT;
ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "category" TEXT;
ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "lat" DOUBLE PRECISION;
ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "lon" DOUBLE PRECISION;

CREATE INDEX IF NOT EXISTS "leads_city_idx" ON "leads"("city");
CREATE INDEX IF NOT EXISTS "leads_country_idx" ON "leads"("country");
CREATE INDEX IF NOT EXISTS "leads_created_at_idx" ON "leads"("created_at");

-- LeadGeneration job history
CREATE TABLE IF NOT EXISTS "lead_generations" (
    "id" TEXT NOT NULL,
    "country" TEXT NOT NULL DEFAULT 'GB',
    "city" TEXT NOT NULL,
    "area" TEXT,
    "quantity" INTEGER NOT NULL,
    "categories" TEXT[] NOT NULL DEFAULT '{}',
    "min_audit_score" INTEGER NOT NULL DEFAULT 30,
    "status" TEXT NOT NULL DEFAULT 'COMPLETED',
    "found" INTEGER NOT NULL DEFAULT 0,
    "inserted" INTEGER NOT NULL DEFAULT 0,
    "error" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lead_generations_pkey" PRIMARY KEY ("id")
);
