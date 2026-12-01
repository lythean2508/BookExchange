export interface UniversityItem {
  id: number;
  code?: string;
  name: string;
}

export interface CampusItem {
  id: number;
  universityId: number;
  name: string;
}

export interface CategoryItem {
  parentId?: number | null;
  id: string | number;
  name: string;
  slug?: string;
  icon?: string;
}

export interface SubjectItem { id:number; code:string; name:string; universityId:number; }

export interface ItemCatalog {
  universities?: UniversityItem[];
  campuses?: CampusItem[];
  categories?: (string | CategoryItem)[];
  subjects?: SubjectItem[];
}

export interface ItemImageDTO {
  imageId: number;
  imageUrl: string;
  isThumbnail?: boolean;
}

export type BackendTradeType = 'EXCHANGE' | 'SALE' | 'GIVEAWAY';
export type BackendItemStatus = 'AVAILABLE' | 'PENDING' | 'RESERVED' | 'COMPLETED' | 'REJECTED' | 'HIDDEN';

export interface ItemRequest {
  title: string;
  description: string;
  category?:string;
  categoryId:number;
  subjectId?:number | null;
  tradeType:BackendTradeType;
  type?: BackendTradeType;
  price?: number | null;
  desiredExchange?: string | null;
  itemCondition: number;
  conditionNote?: string | null;
  universityId?: number;
  campusId?: number | null;
}

export interface BackendItem {
  itemId: number;
  userId: number;
  title: string;
  description: string;
  category?: string;
  categoryId?: number;
  subjectId?: number | null;
  universityName?: string;
  courseCode?: string;
  faculty?: string;
  type: BackendTradeType;
  price?: number | null;
  originalPrice?: number | null;
  desiredExchange?: string | null;
  itemCondition?: number;
  conditionNote?: string | null;
  universityId?: number;
  campusId?: number | null;
  campusCode?: string;
  campusName?: string;
  isUrgent?: boolean;
  status: BackendItemStatus;
  createdAt: string;
  updatedAt?: string;
  rejectionReason?: string | null;
  images: ItemImageDTO[];
  author?: {
    userId?: number;
    fullName?: string;
    studentCode?: string;
    universityShort?: string;
    trustScore?: number;
    avatar?: string | null;
  };
}

export interface GetItemsParams {
  authorId?: number;
  subjectCode?: string;
  type?: BackendTradeType | string;
  subjectId?: number;
  categoryId?: number;
  category?: string;
  query?: string;
  courseCode?: string;
  campus?: string;
  faculty?: string;
  minPrice?: number;
  maxPrice?: number;
  minCondition?: number;
  maxCondition?: number;
  condition?: number;
  tag?: string;
  universityId?: number;
  campusId?: number;
  page?: number;
  size?: number;
  sort?: string;
}
