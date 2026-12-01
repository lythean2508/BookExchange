import { useState, type FormEvent } from 'react';
import { useItemCatalog } from '@/features/posts/hooks/useItemCatalog';
import type { GoogleRegistrationOffer, GoogleRegisterRequest } from '../types';

type Props = {
  offer: GoogleRegistrationOffer;
  disabled?: boolean;
  onRegister: (event: FormEvent<HTMLFormElement>, request: GoogleRegisterRequest) => void;
  onCancel: () => void;
};

export function GoogleProfileForm({ offer, disabled, onRegister, onCancel }: Props) {
  const { data, isPending, isError, refetch } = useItemCatalog();
  const [fullName, setFullName] = useState(offer.fullName);
  const [studentCode, setStudentCode] = useState('');
  const [universityId, setUniversityId] = useState(0);
  const [campusId, setCampusId] = useState(0);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const campusOptions = (data?.campuses ?? []).filter(campus => campus.universityId === universityId);
  const canSubmit = fullName.trim().length >= 2 && studentCode.trim().length >= 4
    && universityId > 0 && campusOptions.some(campus => campus.id === campusId) && acceptedTerms;

  return (
    <form className="rounded-xl border border-border-card bg-white p-4 space-y-3"
      onSubmit={event => onRegister(event, {
        registrationToken: offer.registrationToken, fullName: fullName.trim(),
        studentCode: studentCode.trim(), universityId, campusId, acceptedTerms,
      })}>
      <h2 className="font-semibold">Hoàn tất đăng ký bằng Google</h2>
      <p className="break-all text-sm text-text-muted">{offer.email}</p>
      <fieldset disabled={disabled} className="space-y-3">
        <label className="block text-sm">
          Họ và tên
          <input className="ui-input mt-1 w-full" required minLength={2} maxLength={100} autoComplete="name"
            value={fullName} onChange={event => setFullName(event.target.value)} />
        </label>
        <label className="block text-sm">
          Mã số sinh viên
          <input className="ui-input mt-1 w-full" required minLength={4} maxLength={30}
            value={studentCode} onChange={event => setStudentCode(event.target.value)} />
        </label>
        <label className="block text-sm">
          Trường
          <select required className="ui-input mt-1 w-full" value={universityId || ''} disabled={isPending || isError}
            onChange={event => { setUniversityId(Number(event.target.value)); setCampusId(0); }}>
            <option value="">{isPending ? 'Đang tải danh sách trường…' : 'Chọn trường'}</option>
            {data?.universities?.map(school => <option key={school.id} value={school.id}>{school.name}</option>)}
          </select>
        </label>
        <label className="block text-sm">
          Cơ sở
          <select required className="ui-input mt-1 w-full" value={campusId || ''} disabled={!universityId || !campusOptions.length}
            onChange={event => setCampusId(Number(event.target.value))}>
            <option value="">{universityId && !campusOptions.length ? 'Trường chưa có cơ sở' : 'Chọn cơ sở'}</option>
            {campusOptions.map(campus => <option key={campus.id} value={campus.id}>{campus.name}</option>)}
          </select>
        </label>
        {isError && <button type="button" className="ui-text-link" onClick={() => void refetch()}>Tải lại danh sách trường</button>}
        <label className="flex gap-2 items-start text-sm">
          <input type="checkbox" required className="mt-1 accent-[#9C3B00]" checked={acceptedTerms}
            onChange={event => setAcceptedTerms(event.target.checked)} />
          Tôi đồng ý với Quy chế hoạt động và Điều khoản bảo mật của UniPass.
        </label>
        <div className="flex flex-wrap gap-3">
          <button type="submit" className="ui-button ui-button-primary" disabled={!canSubmit}>Tạo tài khoản</button>
          <button type="button" className="ui-button ui-button-outline" onClick={onCancel}>Quay lại</button>
        </div>
      </fieldset>
    </form>
  );
}
