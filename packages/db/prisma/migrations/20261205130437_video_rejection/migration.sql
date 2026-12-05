-- AlterEnum
ALTER TYPE "CampaignCreatorStatus" ADD VALUE 'REJECTED';

-- AlterEnum
ALTER TYPE "VideoReviewAction" ADD VALUE 'REJECTED';

-- AlterTable
ALTER TABLE "VideoReview" ADD COLUMN     "reasons" TEXT[] DEFAULT ARRAY[]::TEXT[];
