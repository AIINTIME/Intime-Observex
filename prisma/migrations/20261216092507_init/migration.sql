-- CreateEnum
CREATE TYPE "DiscoveryStatus" AS ENUM ('new', 'contacted', 'closed');

-- CreateTable
CREATE TABLE "DiscoveryRequest" (
    "id" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "useCases" TEXT[],
    "siteType" TEXT NOT NULL,
    "cameraRange" TEXT NOT NULL,
    "message" TEXT,
    "consentGivenAt" TIMESTAMP(3) NOT NULL,
    "consentTextVersion" TEXT NOT NULL,
    "ipHash" TEXT NOT NULL,
    "utmSource" TEXT,
    "utmMedium" TEXT,
    "utmCampaign" TEXT,
    "utmTerm" TEXT,
    "utmContent" TEXT,
    "status" "DiscoveryStatus" NOT NULL DEFAULT 'new',

    CONSTRAINT "DiscoveryRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DiscoveryRequest_createdAt_idx" ON "DiscoveryRequest"("createdAt");

-- CreateIndex
CREATE INDEX "DiscoveryRequest_status_idx" ON "DiscoveryRequest"("status");
