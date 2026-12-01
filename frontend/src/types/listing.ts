export type TradeType = 'SELL' | 'EXCHANGE' | 'GIVEAWAY';

export type ItemCondition = 'NEW_100' | 'LIKE_NEW_95' | 'GOOD_90' | 'FAIR_80' | 'OLD_70';

export interface ListingImageItem {
  id: string;
  url: string;
  file?: File;
  isThumbnail: boolean;
  label?: string;
}

export interface CreateListingFormState {
  // Section 1: Images
  images: ListingImageItem[];

  // Section 2: Basic info & Subject
  category_id: number | string;
  subject_id?: number | string;
  campus_id: number | string;
  title: string;

  // Section 3: Condition
  item_condition: ItemCondition;

  // Section 4: Trade & Price
  trade_type: TradeType;
  price: number | null;
  quantity: number;
  is_negotiable: boolean;
  desired_exchange?: string; // Nhu cầu đổi đồ (nếu có)

  // Section 5: Description
  description: string;

  // Section 6: Meetup Location
  meeting_location_detail: string;
  agreed_terms: boolean;
}
