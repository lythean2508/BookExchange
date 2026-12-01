import React, { useState, useEffect, useRef } from 'react';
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
import { useAuth } from '@/context/AuthContext';
import { postDraftStore } from '../utils/postDraftStore';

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
  const {user}=useAuth();
  const draftUserId=user?.id;
  const [draftLoading,setDraftLoading]=useState(true);
  const [isSavingDraft,setSavingDraft]=useState(false);
  const previewUrls=useRef(new Set<string>());
  useEffect(()=>{
    let active=true;
    if(!draftUserId)return;
    postDraftStore.load(draftUserId).then(draft=>{
      if(!active||!draft||draft.version!==1)return;
      const images=draft.files.map(file=>{const url=URL.createObjectURL(file);previewUrls.current.add(url);return url;});
      setSelectedFiles(draft.files);
      setFormData({...draft.form,images});
    }).catch(()=>{if(active)showToast({type:'error',message:'Không đọc được bản nháp trên trình duyệt này.'});})
      .finally(()=>{if(active)setDraftLoading(false);});
    const urls=previewUrls.current;
    return()=>{active=false;urls.forEach(url=>URL.revokeObjectURL(url));urls.clear();};
  },[draftUserId,showToast]);

  const handleAddImages = (newUrls: string[], files?: File[]) => {
    newUrls.forEach(url=>previewUrls.current.add(url));
    setFormData((prev) => ({
      ...prev,
      images: [...prev.images, ...newUrls].slice(0, 6),
    }));
    if (files && files.length > 0) {
      setSelectedFiles((prev) => [...prev, ...files].slice(0, 6));
    }
  };

  const handleRemoveImage = (index: number) => {
    URL.revokeObjectURL(formData.images[index]);
    previewUrls.current.delete(formData.images[index]);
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
        try {await postDraftStore.clear(user!.id);} catch {showToast({type:'info',message:'Bài đã đăng; không xóa được bản nháp cục bộ.'});}
        showToast({type:'success',message:'Đã lưu bài đăng và ảnh. Bài đang chờ duyệt.'});
        navigate(ROUTES.PROFILE.MY_POST_DETAIL(createdItemId));
      } else {
        navigate('/profile/me?tab=posts');
      }
    } catch {
      if(createdItemId){showToast({type:'info',message:'Bài đã được lưu nhưng ảnh chưa tải xong. Hãy bổ sung ảnh trong trang chỉnh sửa.'});navigate(ROUTES.POSTS.EDIT(createdItemId));}
    }
  };

  const handleSaveDraft = async () => {
    if(!user||isSavingDraft)return;
    setSavingDraft(true);
    try {
      await postDraftStore.save(user.id,{version:1,form:{...formData,images:[]},files:selectedFiles});
      showToast({
        type: 'success',
        message: 'Đã lưu bản nháp vào trình duyệt!',
      });
    } catch {
      showToast({
        type: 'error',
        message: 'Không thể lưu bản nháp.',
      });
    } finally {setSavingDraft(false);}
  };

  if(draftLoading)return <p role="status">Đang khôi phục bản nháp…</p>;
  return (
    <div className="page-stack">
      <div className="form-frame">
        <CreatePostHeader onBack={() => navigate(ROUTES.HOME)} />

        <PostFormBody
          formData={formData}
          onChange={setFormData}
          onAddImages={handleAddImages}
          onRemoveImage={handleRemoveImage}
          onSecondaryAction={handleSaveDraft}
          onSubmit={handleSubmit}
          isSubmitting={
            createPostMutation.isPending || uploadImagesMutation.isPending || isSavingDraft
          }
          isSubmitDisabled={!isFormValid}
        />
      </div>
    </div>
  );
};

export const CreateListingPage = CreatePostPage;
export default CreatePostPage;
