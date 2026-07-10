-- Refactor: move Listing presentation data into a dedicated ListingContent (1:1).
-- Runs AFTER 20260708120000_add_listing_marketplace_fields, so those columns
-- (plus the original "description") exist on "listings" and are migrated, not lost.

-- CreateTable
CREATE TABLE "listing_contents" (
  "id" TEXT NOT NULL,
  "listingId" TEXT NOT NULL,
  "description" TEXT,
  "primaryPhotoUrl" TEXT,
  "galleryUrls" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "publicAddress" TEXT,
  "neighborhood" TEXT,
  "roomCount" TEXT,
  "grossArea" INTEGER,
  "netArea" INTEGER,
  "buildingAge" INTEGER,
  "heatingType" "HeatingType",
  "furnished" BOOLEAN,
  "monthlyDues" DECIMAL(12,2),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "listing_contents_pkey" PRIMARY KEY ("id")
);

-- CreateIndex (1:1)
CREATE UNIQUE INDEX "listing_contents_listingId_key" ON "listing_contents"("listingId");

-- AddForeignKey
ALTER TABLE "listing_contents"
  ADD CONSTRAINT "listing_contents_listingId_fkey"
  FOREIGN KEY ("listingId") REFERENCES "listings"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

-- Data migration: one content row per existing listing (preserves description
-- and any WF-015 presentation values).
INSERT INTO "listing_contents" (
  "id", "listingId", "description", "primaryPhotoUrl", "galleryUrls",
  "publicAddress", "neighborhood", "roomCount", "grossArea", "netArea",
  "buildingAge", "heatingType", "furnished", "monthlyDues", "createdAt", "updatedAt"
)
SELECT
  gen_random_uuid(), "id", "description", "primaryPhotoUrl",
  COALESCE("galleryUrls", ARRAY[]::TEXT[]), "publicAddress", "neighborhood",
  "roomCount", "grossArea", "netArea", "buildingAge", "heatingType",
  "furnished", "monthlyDues", CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM "listings";

-- Drop moved columns from listings (Listing now owns lifecycle/pricing only).
ALTER TABLE "listings"
  DROP COLUMN "description",
  DROP COLUMN "primaryPhotoUrl",
  DROP COLUMN "galleryUrls",
  DROP COLUMN "publicAddress",
  DROP COLUMN "neighborhood",
  DROP COLUMN "roomCount",
  DROP COLUMN "grossArea",
  DROP COLUMN "netArea",
  DROP COLUMN "buildingAge",
  DROP COLUMN "heatingType",
  DROP COLUMN "furnished",
  DROP COLUMN "monthlyDues";
