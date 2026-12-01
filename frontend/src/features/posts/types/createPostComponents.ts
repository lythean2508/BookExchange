import { ItemCondition, PostType, CreatePostDTO, ItemImageDTO } from './index';
import { SelectedCategoryPath } from '@/types';

export interface CreatePostHeaderProps {
  onBack?: () => void;
  title?: string;
  subtitle?: string;
  className?: string;
}

export interface ImageUploadSectionProps {
  images: string[];
  onAddImages: (urls: string[], files?: File[]) => void;
  onRemoveImage: (index: number) => void;
  maxImages?: number;
  className?: string;
}

export interface BasicCourseInfoSectionProps {
  categoryId: string;
  onCategoryChange: (val: string) => void;
  courseCode: string;
  onCourseCodeChange: (val: string) => void;
  university: string;
  onUniversityChange: (val: string) => void;
  title: string;
  onTitleChange: (val: string) => void;
  className?: string;
  onSelectCategoryPath?: (path: SelectedCategoryPath) => void;
}

export interface ConditionOption {
  key: ItemCondition;
  title: string;
  desc: string;
  percent: number;
}

export interface ItemConditionSectionProps {
  condition: ItemCondition;
  onConditionChange: (condition: ItemCondition, percent: number) => void;
  className?: string;
}

export interface PricingTransactionSectionProps {
  type: PostType;
  onTypeChange: (type: PostType) => void;
  price: number;
  onPriceChange: (price: number) => void;
  quantity: number;
  onQuantityChange: (qty: number) => void;
  isNegotiable: boolean;
  onNegotiableChange: (negotiable: boolean) => void;
  targetExchangeItem: string;
  onTargetExchangeItemChange: (val: string) => void;
  className?: string;
}

export interface DetailedDescriptionSectionProps {
  description: string;
  onDescriptionChange: (val: string) => void;
  onAddQuickTag: (tag: string) => void;
  maxLength?: number;
  className?: string;
}

export interface HandoverLocationSectionProps {
  handoverStation: string;
  onHandoverStationChange: (station: string) => void;
  className?: string;
}

export interface CreatePostFooterProps {
  agreedToTerms: boolean;
  onAgreedToTermsChange: (agreed: boolean) => void;
  onSaveDraft: () => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  isSubmitDisabled: boolean;
  submitLabel?: string;
  submittingLabel?: string;
  secondaryLabel?: string;
  className?: string;
}

export interface CreatePostFormValues extends CreatePostDTO {
  campusId?: number;
  subjectId?: number | null;
  courseCode: string;
  targetExchangeItem: string;
  handoverStation: string;
  agreedToTerms: boolean;
}

export interface PostFormBodyProps {
  formData: CreatePostFormValues;
  onChange: React.Dispatch<React.SetStateAction<CreatePostFormValues>>;
  onAddImages: (newUrls: string[], files?: File[]) => void;
  onRemoveImage: (index: number) => void;
  onSecondaryAction: () => void;
  onSubmit: (e?: React.FormEvent) => void;
  isSubmitting: boolean;
  isSubmitDisabled: boolean;
  submitLabel?: string;
  submittingLabel?: string;
  secondaryLabel?: string;
}

export interface PostServerImagesSectionProps {
  itemId: string | number;
  images: ItemImageDTO[];
  className?: string;
}
