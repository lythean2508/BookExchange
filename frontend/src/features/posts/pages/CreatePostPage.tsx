import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useToast } from '@/components/feedback/Toast';
import { useItemCatalog } from '../hooks';
import { ROUTES } from '@/constants/routes';

import {
  CreatePostHeader,
  PostFormBody,
  getPostFormValidationError,
  isPostFormComplete,
  mapFormToItemPayload,
} from '../components/form';
import { useCreatePost, useUploadItemImages } from '../hooks';
import { CreatePostFormValues } from '../types';

const INITIAL_FORM_VALUES:CreatePostFormValues={title:'',categoryId:'',courseCode:'',university:'',images:[],condition:'GOOD_90',conditionPercent:90,type:'SELL',price:0,quantity:1,isNegotiable:false,targetExchangeItem:'',description:'',handoverStation:'',agreedToTerms:false};

export const CreatePostPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const createPostMutation = useCreatePost();
  const {data:catalogResponse}=useItemCatalog();
  const uploadImagesMutation = useUploadItemImages();

  const [formData, setFormData] =
    useState<CreatePostFormValues>(INITIAL_FORM_VALUES);

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const handleAddImages = (newUrls: string[], files?: File[]) => {
    setFormData((prev) => ({
      ...prev,
      images: [...prev.images, ...newUrls].slice(0, 6),
    }));
    if (files && files.length > 0) {
      setSelectedFiles((prev) => [...prev, ...files].slice(0, 6));
    }
  };

  const handleRemoveImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== index),
    }));
    setSelectedFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const isFormValid = isPostFormComplete(formData);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }

    const validationError = getPostFormValidationError(formData);
    if (validationError) {
      showToast({
        type: 'error',
        message: validationError,
      });
      return;
    }

    const itemPayload = mapFormToItemPayload(formData,catalogResponse);

    let createdItemId:number|undefined;
    try {
      const response = await createPostMutation.mutateAsync(itemPayload);
      createdItemId = response.data?.itemId;
      if (createdItemId && selectedFiles.length > 0) {
        await uploadImagesMutation.mutateAsync({
          id: createdItemId,
          files: selectedFiles,
        });
      }

      if (createdItemId) {
        showToast({type:'success',message:'Đã lưu bài đăng và ảnh. Bài đang chờ duyệt.'});
        navigate(ROUTES.PROFILE.MY_POST_DETAIL(createdItemId));
      } else {
        navigate('/profile/me?tab=posts');
      }
    } catch {
      if(createdItemId){showToast({type:'info',message:'Bài đã được lưu nhưng ảnh chưa tải xong. Hãy bổ sung ảnh trong trang chỉnh sửa.'});navigate(ROUTES.POSTS.EDIT(createdItemId));}
    }
  };

  const handleSaveDraft = () => {
    try {
      localStorage.setItem('unipass_post_draft', JSON.stringify(formData));
      showToast({
        type: 'success',
        message: 'Đã lưu bản nháp vào trình duyệt!',
      });
    } catch {
      showToast({
        type: 'error',
        message: 'Không thể lưu bản nháp.',
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] py-8 sm:py-12">
      <div className="max-w-[720px] mx-auto px-4 sm:px-6">
        <CreatePostHeader onBack={() => navigate(ROUTES.HOME)} />

        <PostFormBody
          formData={formData}
          onChange={setFormData}
          onAddImages={handleAddImages}
          onRemoveImage={handleRemoveImage}
          onSecondaryAction={handleSaveDraft}
          onSubmit={handleSubmit}
          isSubmitting={
            createPostMutation.isPending || uploadImagesMutation.isPending
          }
          isSubmitDisabled={!isFormValid}
        />
      </div>
    </div>
  );
};

export const CreateListingPage = CreatePostPage;
export default CreatePostPage;
