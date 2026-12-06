-- AlterTable
ALTER TABLE "Business" ADD COLUMN     "location" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "CampaignBrand" ADD COLUMN     "suggestedBusinessId" TEXT;
