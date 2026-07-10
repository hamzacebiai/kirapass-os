-- CreateEnum
CREATE TYPE "HeatingType" AS ENUM ('NATURAL_GAS', 'CENTRAL', 'STOVE', 'AIR_CONDITIONING', 'UNDERFLOOR', 'NONE');

-- AlterTable (additive only — all nullable / defaulted, no data migration required)
ALTER TABLE "listings"
  ADD COLUMN "monthlyDues" DECIMAL(12,2),
  ADD COLUMN "primaryPhotoUrl" TEXT,
  ADD COLUMN "galleryUrls" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN "neighborhood" TEXT,
  ADD COLUMN "publicAddress" TEXT,
  ADD COLUMN "roomCount" TEXT,
  ADD COLUMN "grossArea" INTEGER,
  ADD COLUMN "netArea" INTEGER,
  ADD COLUMN "buildingAge" INTEGER,
  ADD COLUMN "heatingType" "HeatingType",
  ADD COLUMN "furnished" BOOLEAN;
