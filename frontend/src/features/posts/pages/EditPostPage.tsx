import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { useItemCatalog } from '../hooks';
import { ROUTES } from '@/constants/routes';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/feedback';
import { useToast } from '@/components/feedback/Toast';

import {
  CreatePostHeader,
  PostFormBody,
  getPostFormValidationError,
  isPostFormComplete,
  mapBackendItemToFormValues,
  mapFormToItemPayload,
} from '../components/form';
import { useItemDetail, useUpdatePost, useUploadItemImages } from '../hooks';
import { CreatePostFormValues } from '../types';

const EditPostFormInner: React.FC<{
  postId: string;
  initialValues: CreatePostFormValues;
}> = ({ postId, initialValues }) => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const updatePostMutation = useUpdatePost();
  const {data:catalogResponse}=useItemCatalog();
  const uploadImagesMutation = useUploadItemImages();

  const [formData, setFormData] = useState<CreatePostFormValues>(initialValues);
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

  const handleCancel = () => {
    navigate(ROUTES.PROFILE.MY_POST_DETAIL(postId));
  };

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

    const payload = mapFormToItemPayload(formData,catalogResponse);

    try {
      await updatePostMutation.mutateAsync({ id: postId, payload });

      if (selectedFiles.length > 0) {
        await uploadImagesMutation.mutateAsync({
          id: postId,
          files: selectedFiles,
        });
      }

      navigate(ROUTES.PROFILE.MY_POST_DETAIL(postId));
    } catch {
      // Errors handled by mutation hook callbacks
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] py-8 sm:py-12">
      <div className="max-w-[720px] mx-auto px-4 sm:px-6">
        <CreatePostHeader
          onBack={handleCancel}
          title="Chỉnh sửa bài đăng"
          subtitle="Cập nhật lại hình ảnh, mức giá, nhu cầu đổi đồ hoặc điểm hẹn bàn giao tại ký túc xá"
        />

        <PostFormBody
          formData={formData}
          onChange={setFormData}
          onAddImages={handleAddImages}
          onRemoveImage={handleRemoveImage}
          onSecondaryAction={handleCancel}
          onSubmit={handleSubmit}
          isSubmitting={
            updatePostMutation.isPending || uploadImagesMutation.isPending
          }
          isSubmitDisabled={!isFormValid}
          submitLabel="Lưu thay đổi"
          submittingLabel="Đang cập nhật..."
          secondaryLabel="Hủy thay đổi"
        />
      </div>
    </div>
  );
};

export const EditPostPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: item, isLoading, isError } = useItemDetail(id);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] py-8 sm:py-12">
        <div className="max-w-[720px] mx-auto px-4 sm:px-6 space-y-5">
          <Skeleton className="h-6 w-24 rounded" />
          <Skeleton className="h-10 w-72 rounded-xl" />
          <Skeleton className="h-44 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-52 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isError || !item || !id) {
    return (
      <div className="w-full max-w-lg mx-auto py-12 font-body">
        <EmptyState
          title="Không tìm thấy bài đăng cần chỉnh sửa"
          description="Bài đăng này không tồn tại, đã bị xóa hoặc bạn không có quyền chỉnh sửa."
          actionText="Quay lại quản lý bài đăng"
          onAction={() => navigate('/profile/me?tab=posts')}
        />
      </div>
    );
  }

  return (
    <EditPostFormInner
      key={`${id}-${item.itemId}`}
      postId={id}
      initialValues={mapBackendItemToFormValues(item)}
    />
  );
};

export default EditPostPage;
