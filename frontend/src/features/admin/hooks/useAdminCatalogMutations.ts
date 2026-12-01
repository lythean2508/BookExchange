import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useToast } from '@/components/feedback/Toast';

import { adminApi } from '../api/adminApi';
import {
  AdminCategoryFormPayload,
  AdminSubjectFormPayload,
  AdminSuggestionDecisionPayload,
} from '../types';
import { adminKeys } from './adminKeys';

export const useAdminCatalogMutations = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: adminKeys.all });
  };

  const createSubjectMutation = useMutation({
    mutationFn: (payload: AdminSubjectFormPayload) => adminApi.createSubject(payload),
    onSuccess: (res) => {
      invalidate();
      showToast({
        message: res.message || 'Đã thêm mã học phần mới!',
        type: 'success',
      });
    },
    onError: (err: Error) => {
      showToast({ message: err.message || 'Không thể tạo mã học phần.', type: 'error' });
    },
  });

  const updateSubjectMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<AdminSubjectFormPayload> }) =>
      adminApi.updateSubject(id, payload),
    onSuccess: (res) => {
      invalidate();
      showToast({
        message: res.message || 'Đã cập nhật mã học phần!',
        type: 'success',
      });
    },
    onError: (err: Error) => {
      showToast({ message: err.message || 'Không thể cập nhật mã học phần.', type: 'error' });
    },
  });

  const createCategoryMutation = useMutation({
    mutationFn: (payload: AdminCategoryFormPayload) => adminApi.createCategoryGroup(payload),
    onSuccess: (res) => {
      invalidate();
      showToast({
        message: res.message || 'Đã tạo danh mục mới!',
        type: 'success',
      });
    },
    onError: (err: Error) => {
      showToast({ message: err.message || 'Không thể tạo danh mục.', type: 'error' });
    },
  });

  const updateCategoryMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<AdminCategoryFormPayload> }) =>
      adminApi.updateCategoryGroup(id, payload),
    onSuccess: (res) => {
      invalidate();
      showToast({
        message: res.message || 'Đã cập nhật danh mục!',
        type: 'success',
      });
    },
    onError: (err: Error) => {
      showToast({ message: err.message || 'Không thể cập nhật danh mục.', type: 'error' });
    },
  });

  const suggestionDecisionMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: AdminSuggestionDecisionPayload;
    }) => adminApi.decideCatalogSuggestion(id, payload),
    onSuccess: (res, vars) => {
      invalidate();
      showToast({
        message:
          res.message ||
          (vars.payload.decision === 'APPROVED'
            ? 'Đã tiếp nhận đề xuất từ sinh viên!'
            : 'Đã từ chối đề xuất.'),
        type: vars.payload.decision === 'APPROVED' ? 'success' : 'info',
      });
    },
    onError: (err: Error) => {
      showToast({ message: err.message || 'Không thể xử lý đề xuất.', type: 'error' });
    },
  });

  return {
    createSubjectAsync: createSubjectMutation.mutateAsync,
    updateSubjectAsync: updateSubjectMutation.mutateAsync,
    createCategoryAsync: createCategoryMutation.mutateAsync,
    updateCategoryAsync: updateCategoryMutation.mutateAsync,
    decideSuggestionAsync: suggestionDecisionMutation.mutateAsync,
    isSubmittingSubject:
      createSubjectMutation.isPending || updateSubjectMutation.isPending,
    isSubmittingCategory:
      createCategoryMutation.isPending || updateCategoryMutation.isPending,
    isSubmittingSuggestion: suggestionDecisionMutation.isPending,
  };
};
