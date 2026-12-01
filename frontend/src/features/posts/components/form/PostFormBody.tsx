import React from 'react';
import { useParams } from 'react-router-dom';

import {
  ItemCondition,
  PostFormBodyProps,
  PostType,
} from '../../types';
import { useItemDetail } from '../../hooks';
import { PostServerImagesSection } from './PostServerImagesSection';
import { ImageUploadSection } from './ImageUploadSection';
import { BasicCourseInfoSection } from './BasicCourseInfoSection';
import { ItemConditionSection } from './ItemConditionSection';
import { PricingTransactionSection } from './PricingTransactionSection';
import { DetailedDescriptionSection } from './DetailedDescriptionSection';
import { useItemCatalog } from '../../hooks';
import { useMyProfile } from '@/features/profile/hooks';
import { useEffect } from 'react';
import { CreatePostFooter } from './CreatePostFooter';

export const PostFormBody: React.FC<PostFormBodyProps> = ({
  formData,
  onChange,
  onAddImages,
  onRemoveImage,
  onSecondaryAction,
  onSubmit,
  isSubmitting,
  isSubmitDisabled,
  submitLabel,
  submittingLabel,
  secondaryLabel,
}) => {
  const {data:catalogResponse}=useItemCatalog();
  const {data:profile}=useMyProfile();
  useEffect(()=>{if(profile)onChange(prev=>({...prev,university:prev.university||String(profile.universityId),campusId:prev.campusId??profile.campusId??undefined}));},[profile,onChange]);
  const { id: editPostId } = useParams<{ id: string }>();
  const { data: existingItem } = useItemDetail(editPostId);

  const handleConditionChange = (condition: ItemCondition, percent: number) => {
    onChange((prev) => ({
      ...prev,
      condition,
      conditionPercent: percent,
    }));
  };

  const handleAddQuickTag = (tag: string) => {
    onChange((prev) => {
      const currentDesc = prev.description.trim();
      const updatedDesc = currentDesc ? `${currentDesc}\n- ${tag}` : `- ${tag}`;
      return {
        ...prev,
        description: updatedDesc,
      };
    });
  };

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-5">
      {/* Existing Server Images Manager (Edit mode only) */}
      {editPostId && existingItem?.images && existingItem.images.length > 0 && (
        <PostServerImagesSection
          itemId={editPostId}
          images={existingItem.images}
        />
      )}

      {/* Section 1: Images */}
      <ImageUploadSection
        maxImages={Math.max(0,6-(existingItem?.images?.length||0))}
        images={formData.images}
        onAddImages={onAddImages}
        onRemoveImage={onRemoveImage}
      />

      {/* Section 2: Basic Info & Course */}
      <BasicCourseInfoSection
        categoryId={formData.categoryId}
        onCategoryChange={(cat) =>
          onChange((prev) => ({ ...prev, categoryId: cat }))
        }
        courseCode={formData.courseCode}
        onCourseCodeChange={(code) =>
          onChange((prev) => ({ ...prev, courseCode: code }))
        }
        university={formData.university}
        onUniversityChange={(uni) =>
          onChange((prev) => ({ ...prev, university: uni,campusId:undefined,courseCode:'' }))
        }
        title={formData.title}
        onTitleChange={(t) => onChange((prev) => ({ ...prev, title: t }))}
      />

      {/* Section 3: Item Condition */}
      <ItemConditionSection
        condition={formData.condition}
        onConditionChange={handleConditionChange}
      />

      {/* Section 4: Pricing & Transaction */}
      <PricingTransactionSection
        type={formData.type}
        onTypeChange={(t: PostType) => onChange((prev) => ({ ...prev, type: t }))}
        price={formData.price || 0}
        onPriceChange={(p) => onChange((prev) => ({ ...prev, price: p }))}
        quantity={formData.quantity || 1}
        onQuantityChange={(q) => onChange((prev) => ({ ...prev, quantity: q }))}
        isNegotiable={!!formData.isNegotiable}
        onNegotiableChange={(neg) =>
          onChange((prev) => ({ ...prev, isNegotiable: neg }))
        }
        targetExchangeItem={formData.targetExchangeItem || ''}
        onTargetExchangeItemChange={(item) =>
          onChange((prev) => ({ ...prev, targetExchangeItem: item }))
        }
      />

      {/* Section 5: Detailed Description */}
      <DetailedDescriptionSection
        description={formData.description}
        onDescriptionChange={(desc) =>
          onChange((prev) => ({ ...prev, description: desc }))
        }
        onAddQuickTag={handleAddQuickTag}
      />

      {/* Section 6: Handover Location */}
      <section className="bg-white rounded-2xl p-5 border border-[#EFE6DC]">
        <label className="block font-bold">Cơ sở trao đổi<select aria-label="Cơ sở trao đổi" required className="mt-3 p-3 border rounded-xl w-full" value={formData.campusId||''}
          onChange={event=>onChange(prev=>({...prev,campusId:Number(event.target.value)}))}>
          <option value="">Chọn cơ sở</option>{catalogResponse?.campuses?.filter(c=>c.universityId===profile?.universityId&&c.universityId===Number(formData.university)).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
        </select></label><p className="text-sm mt-2">Thời gian và điểm hẹn cụ thể sẽ được thống nhất trong đề xuất hoặc tin nhắn.</p>
      </section>

      {/* Footer Actions */}
      <CreatePostFooter
        agreedToTerms={formData.agreedToTerms}
        onAgreedToTermsChange={(agreed) =>
          onChange((prev) => ({ ...prev, agreedToTerms: agreed }))
        }
        onSaveDraft={onSecondaryAction}
        onSubmit={onSubmit}
        isSubmitting={isSubmitting}
        isSubmitDisabled={isSubmitDisabled}
        submitLabel={submitLabel}
        submittingLabel={submittingLabel}
        secondaryLabel={secondaryLabel}
      />
    </form>
  );
};
