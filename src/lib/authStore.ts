import type { AllowedProfileFields } from './rules';
import type { AuraPlan } from './auraData';

export interface PayoutAccountDetails {
  bankName: string;
  bankCode: string;
  accountNumber: string;
  accountName: string;
  payoutVerified: boolean;
  referredByCode: string;
}

export interface MemberSessionUser {
  id: string;
  email: string;
  emailConfirmed: boolean;
  isAdmin: boolean;
  serverVerifiedRole: 'owner_verified' | null;
  profile: AllowedProfileFields;
  payoutAccount: PayoutAccountDetails;
  selectedPlanId: AuraPlan['id'] | null;
  authMode: 'firebase_google';
  syncStatus: 'syncing' | 'synced' | 'offline';
  createdAt: string;
}

/** Alias kept for clean imports across existing components. */
export type PreviewSessionUser = MemberSessionUser;
