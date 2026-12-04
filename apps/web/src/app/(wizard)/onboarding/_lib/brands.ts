import { CampaignBrandRole, CampaignBrandStatus } from "@gc/shared";
import type { CampaignDetail } from "@gc/shared";

const SHARING_STATUSES: string[] = [CampaignBrandStatus.INVITED, CampaignBrandStatus.ACCEPTED];

// Same rule as the API's activeInvitedBrands: only invited or joined brands take a share.
export const activeInvitedBrands = (campaign: CampaignDetail) =>
  campaign.brands.filter(
    (brand) => brand.role === CampaignBrandRole.PARTNER && SHARING_STATUSES.includes(brand.status),
  );
