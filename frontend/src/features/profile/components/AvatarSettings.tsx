import { useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { Avatar } from '@/components/ui/Avatar';
import { profileApi } from '../api/profileApi';
import { profileKeys } from '../hooks/profileKeys';
import type { UserProfileDTO } from '@/features/auth/types';
import { validateImages } from '@/api/contracts';

export function AvatarSettings({ profile }: { profile: UserProfileDTO }) {
  const input = useRef<HTMLInputElement>(null);
  const cache = useQueryClient();
  const { user, login } = useAuth();
  const save = useMutation({
    mutationFn: async (file: File | null) => {
      if (file) validateImages([file]);
      const response = file ? await profileApi.uploadAvatar(file) : await profileApi.removeAvatar();
      return response.data;
    },
    onSuccess: updated => {
      cache.setQueryData(profileKeys.me(), updated);
      if (user?.id === String(updated.userId)) login({ ...user, avatarUrl: updated.avatar || undefined });
      void cache.invalidateQueries();
    },
  });

  return (
    <section className="space-y-3" aria-labelledby="avatar-settings-title">
      <h2 className="font-semibold" id="avatar-settings-title">Ảnh đại diện</h2>
      <div className="flex flex-wrap items-center gap-4">
        <Avatar name={profile.fullName} src={profile.avatar} className="w-16 h-16 rounded-2xl text-xl" />
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <input ref={input} type="file" accept="image/jpeg,image/png" hidden onChange={event => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (file) save.mutate(file);
            }} />
            <button type="button" className="ui-button ui-button-outline"
              disabled={save.isPending} onClick={() => input.current?.click()}>
              {profile.avatar ? 'Đổi ảnh' : 'Tải ảnh lên'}
            </button>
            {profile.avatar && <button type="button" className="ui-text-link" disabled={save.isPending}
              onClick={() => save.mutate(null)}>Xóa ảnh</button>}
          </div>
          <p className="mt-2 text-xs text-text-muted">JPEG hoặc PNG, tối đa 5 MB. Ảnh hiển thị công khai.</p>
        </div>
      </div>
      {save.isPending && <p role="status" className="text-sm">Đang lưu ảnh…</p>}
      {save.isSuccess && <p role="status" className="text-sm">Đã cập nhật ảnh đại diện.</p>}
      {save.isError && <p role="alert" className="text-sm text-red-700">{save.error.message}</p>}
    </section>
  );
}
