import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useToast } from '@/components/feedback/Toast';

import { adminApi } from '../api/adminApi';
import { AdminUserActionPayload, AdminUserNotePayload } from '../types';
import { adminKeys } from './adminKeys';

export const useAdminUserMutation = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const actionMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: AdminUserActionPayload }) =>
      adminApi.handleUserAction(id, payload),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
      showToast({
        message: response.message || 'Đã cập nhật trạng thái tài khoản!',
        type: variables.payload.action === 'SUSPEND' ? 'info' : 'success',
      });
    },
    onError: (error: Error) => {
      showToast({
        message: error.message || 'Không thể cập nhật tài khoản sinh viên.',
        type: 'error',
      });
    },
  });

  const noteMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: AdminUserNotePayload }) =>
      adminApi.updateUserNote(id, payload),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
      showToast({
        message: response.message || 'Đã lưu ghi chú nội bộ BQT!',
        type: 'success',
      });
    },
    onError: (error: Error) => {
      showToast({
        message: error.message || 'Không thể lưu ghi chú nội bộ.',
        type: 'error',
      });
    },
  });

  return {
    executeUserAction: actionMutation.mutate,
    executeUserActionAsync: actionMutation.mutateAsync,
    isActingUser: actionMutation.isPending,
    saveUserNoteAsync: noteMutation.mutateAsync,
    isSavingNote: noteMutation.isPending,
  };
};
