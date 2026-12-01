import { ReceivedReviewItemDTO } from '@/types/api';

export type PublicProfileTab = 'REVIEWS' | 'ITEMS';

export interface GetUserReviewsParams {
  page?: number;
  size?: number;
}

export interface PublicProfileSummary {
  userId: number;
  fullName: string;
  avatar?: string | null;
  universityShort: string;
  campusName: string;
  bioFaculty: string;
  verifiedEdu: boolean;
  completedTradesCount: number;
}

export interface PublicProfileHeaderProps {
  profile: PublicProfileSummary;
  trustScore: number;
  totalReviews: number;
  isOwnProfile: boolean;
  onMessageUser: () => void;
  onReportUser: () => void;
}

export interface UserReviewsListProps {
  reviews: ReceivedReviewItemDTO[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}
