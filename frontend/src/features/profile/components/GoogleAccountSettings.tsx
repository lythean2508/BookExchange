import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authApi } from '@/features/auth/api/authApi';
import { GoogleSignIn } from '@/features/auth/components/GoogleSignIn';
import type { GoogleCredential } from '@/features/auth/types';
import { profileKeys } from '../hooks/profileKeys';

export function GoogleAccountSettings() {
  const cache = useQueryClient();
  const queryKey = [...profileKeys.all, 'google'] as const;
  const status = useQuery({ queryKey, queryFn: async () => (await authApi.googleStatus()).data });
  const change = useMutation({
    mutationFn: async (credential: GoogleCredential | null) => (
      credential ? await authApi.linkGoogle(credential) : await authApi.unlinkGoogle()
    ).data,
    onSuccess: data => cache.setQueryData(queryKey, data),
  });

  return (
    <section className="space-y-3" aria-labelledby="google-settings-title">
      <h2 className="font-semibold" id="google-settings-title">Đăng nhập bằng Google</h2>
      {status.isPending && <p role="status" className="text-sm">Đang kiểm tra liên kết Google…</p>}
      {status.isError && <button type="button" className="ui-text-link" onClick={() => void status.refetch()}>Tải lại trạng thái</button>}
      {status.data?.linked ? (
        <>
          <p className="text-sm text-text-muted">Tài khoản đã liên kết với Google.</p>
          <button type="button" className="ui-button ui-button-outline" disabled={change.isPending}
            onClick={() => change.mutate(null)}>Hủy liên kết</button>
        </>
      ) : status.data?.enabled ? (
        <>
          <p className="text-sm text-text-muted">Chọn tài khoản Google có cùng email với tài khoản UniPass.</p>
          <GoogleSignIn linking disabled={change.isPending} onCredential={change.mutateAsync} />
        </>
      ) : status.data && <p className="text-sm text-text-muted">Đăng nhập Google chưa được bật.</p>}
      {change.isPending && <p role="status" className="text-sm">Đang cập nhật liên kết…</p>}
      {change.isError && <p role="alert" className="text-sm text-red-700">{change.error.message}</p>}
    </section>
  );
}
