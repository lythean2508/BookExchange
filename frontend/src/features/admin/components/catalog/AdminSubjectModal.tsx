import React, { useEffect, useState } from 'react';
import {
  ArchiveRestore,
  ArrowDownToLine,
  ArrowUpRight,
  BookOpen,
  Building2,
  Code2,
  Landmark,
  Lock,
  Save,
  Terminal,
  X,
} from 'lucide-react';

import { ADMIN_DEPARTMENT_OPTIONS } from '@/mocks/data/mockAdminCatalog';

import {
  AdminCatalogStatus,
  AdminSubjectModalBodyProps,
  AdminSubjectModalProps,
} from '../../types';

const AdminSubjectModalBody: React.FC<AdminSubjectModalBodyProps> = ({
  subject,
  prefill,
  isSubmitting,
  onClose,
  onSubmit,
  onSuspendSubject,
}) => {
  const isEditing = Boolean(subject);
  const initialDeptName =
    subject?.departmentName ||
    prefill?.departmentName ||
    ADMIN_DEPARTMENT_OPTIONS[0].name;
  const matchedDept =
    ADMIN_DEPARTMENT_OPTIONS.find((d) => d.name === initialDeptName) ||
    ADMIN_DEPARTMENT_OPTIONS[0];

  const [code, setCode] = useState(subject?.code || prefill?.code || '');
  const [departmentName, setDepartmentName] = useState(matchedDept.name);
  const [name, setName] = useState(subject?.name || prefill?.name || '');
  const [syllabusSummary, setSyllabusSummary] = useState(
    subject?.syllabusSummary || prefill?.syllabusSummary || ''
  );
  const [status, setStatus] = useState<AdminCatalogStatus>(
    subject?.status || prefill?.status || 'ACTIVE'
  );
  const [errorMsg, setErrorMsg] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) {
      setErrorMsg('Vui lòng nhập đầy đủ Mã học phần và Tên học phần đầy đủ.');
      return;
    }

    const deptObj =
      ADMIN_DEPARTMENT_OPTIONS.find((d) => d.name === departmentName) ||
      ADMIN_DEPARTMENT_OPTIONS[0];

    await onSubmit(
      {
        code: code.trim().toUpperCase(),
        name: name.trim(),
        departmentCode: deptObj.code,
        departmentName: deptObj.name,
        syllabusSummary: syllabusSummary.trim(),
        status,
      },
      subject?.id
    );
  };

  return (
    <form
      onSubmit={handleSave}
      className="bg-white w-full max-w-2xl max-h-[92vh] rounded-3xl border border-[#E6DACD] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
    >
      {/* Top Gradient Accent Bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#8C3B0C] via-[#D35400] to-[#1E824C] shrink-0" />

      {/* Header */}
      <div className="shrink-0 px-6 py-4 border-b border-[#EBE3D8] flex items-start justify-between gap-4 bg-white">
        <div className="flex items-start gap-3.5 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-xl bg-[#FDF5EC] border border-[#F3D9BE] flex items-center justify-center shrink-0">
            <Terminal className="w-5 h-5 text-[#9E3D00]" />
          </div>

          <div className="min-w-0">
            <h2 className="font-heading font-bold text-lg text-[#2D241E]">
              {isEditing ? (
                <>
                  Chỉnh sửa mã học phần:{' '}
                  <span className="text-[#9E3D00]">{subject?.code}</span>
                </>
              ) : (
                'Thêm mã học phần mới'
              )}
            </h2>

            <div className="flex flex-wrap items-center gap-2 mt-1">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  status === 'ACTIVE'
                    ? 'bg-[#EAF7EF] text-[#1E824C]'
                    : 'bg-[#EFECE8] text-[#756A63]'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    status === 'ACTIVE' ? 'bg-[#1E824C]' : 'bg-[#9C8D82]'
                  }`}
                />
                {status === 'ACTIVE' ? 'Đang áp dụng' : 'Tạm ẩn mã môn'}
              </span>

              {subject && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FDF5EC] border border-[#F3D9BE] text-[#9E3D00] text-[11px] font-bold">
                  {subject.activePostsCount} tin trao đổi đang hoạt động
                  <ArrowUpRight className="w-3 h-3" />
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng modal mã học phần"
          className="w-9 h-9 rounded-full bg-[#FAF6F0] hover:bg-[#EFE5D8] text-[#5C4E45] flex items-center justify-center transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-4 bg-white">
        {/* Row 1: Code + Department */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label className="font-bold text-[#2D241E]">
                Mã học phần <span className="text-[#D93829]">*</span>
              </label>
              <span className="text-[#8C7A6B]">Định dạng chuẩn ĐHQG</span>
            </div>
            <div className="relative">
              <Code2 className="w-4 h-4 text-[#9E3D00] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={code}
                onChange={(e) => {
                  setErrorMsg('');
                  setCode(e.target.value.toUpperCase());
                }}
                placeholder="VD: IT003, MA006..."
                className="w-full h-10 pl-9 pr-3 rounded-xl bg-white border border-[#EBE3D8] text-sm font-bold text-[#9E3D00] focus:outline-none focus:ring-2 focus:ring-[#D35400]/20 focus:border-[#D35400]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#2D241E]">
              Khoa / Bộ môn phụ trách <span className="text-[#D93829]">*</span>
            </label>
            <div className="relative">
              <Building2 className="w-4 h-4 text-[#756A63] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={departmentName}
                onChange={(e) => setDepartmentName(e.target.value)}
                className="w-full h-10 pl-9 pr-3 rounded-xl bg-white border border-[#EBE3D8] text-xs sm:text-sm font-medium text-[#2D241E] focus:outline-none focus:ring-2 focus:ring-[#D35400]/20 focus:border-[#D35400] cursor-pointer"
              >
                {ADMIN_DEPARTMENT_OPTIONS.map((dept) => (
                  <option key={dept.code} value={dept.name}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Full Name */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[#2D241E]">
            Tên học phần đầy đủ <span className="text-[#D93829]">*</span>
          </label>
          <div className="relative">
            <BookOpen className="w-4 h-4 text-[#756A63] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setErrorMsg('');
                setName(e.target.value);
              }}
              placeholder="VD: Cấu trúc Dữ liệu & Giải thuật"
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-white border border-[#EBE3D8] text-sm font-medium text-[#2D241E] focus:outline-none focus:ring-2 focus:ring-[#D35400]/20 focus:border-[#D35400]"
            />
          </div>
        </div>

        {/* University Scope (Locked) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#2D241E]">Trường ĐH / Cơ sở đào tạo</span>
            <span className="inline-flex items-center gap-1 text-[#8C7A6B]">
              <Lock className="w-3 h-3" />
              Đã cố định theo phân quyền
            </span>
          </div>
          <div className="rounded-xl bg-[#F7EEE6] border border-[#EBDCCB] px-3.5 py-2.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#4E4239]">
              <Landmark className="w-4 h-4 text-[#756A63] shrink-0" />
              {subject?.universityName ||
                'Trường Đại học Công nghệ Thông tin – ĐHQG-HCM'}
            </span>
            <span className="px-2.5 py-0.5 rounded-md bg-white border border-[#E6DACD] text-[11px] font-bold text-[#756A63] shrink-0">
              {subject?.universityShortCode || 'UIT - VNUHCM'}
            </span>
          </div>
        </div>

        {/* Syllabus Summary */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label className="font-bold text-[#2D241E]">
              Đề cương tóm tắt &amp; Gợi ý tài liệu trao đổi
            </label>
            <span className="text-[#8C7A6B]">Hỗ trợ sinh viên đối chiếu</span>
          </div>
          <textarea
            rows={3}
            value={syllabusSummary}
            onChange={(e) => setSyllabusSummary(e.target.value)}
            placeholder="Mô tả nội dung giáo trình, slide bài giảng, đề cương ôn tập..."
            className="w-full rounded-xl bg-white border border-[#EBE3D8] p-3 text-xs sm:text-sm text-[#2D241E] placeholder:text-[#9C8D82] focus:outline-none focus:ring-2 focus:ring-[#D35400]/20 focus:border-[#D35400] resize-none"
          />
        </div>

        {/* Display Status Cards */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-[#2D241E]">
            Trạng thái hiển thị trong bộ lọc đăng tin
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setStatus('ACTIVE')}
              className={`text-left rounded-xl p-3.5 border transition-all flex items-start gap-2.5 cursor-pointer ${
                status === 'ACTIVE'
                  ? 'bg-[#FDF5EC] border-[#D35400] ring-1 ring-[#D35400]/20'
                  : 'bg-[#FAF6F0]/60 border-[#EBE3D8] hover:border-[#D7C4B0]'
              }`}
            >
              <span
                className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                  status === 'ACTIVE' ? 'border-[#1E824C]' : 'border-[#C8B9AA]'
                }`}
              >
                {status === 'ACTIVE' && (
                  <span className="w-2 h-2 rounded-full bg-[#1E824C]" />
                )}
              </span>
              <div>
                <p className="text-xs font-bold text-[#1E824C]">• Đang áp dụng</p>
                <p className="text-[11px] text-[#5C4E45] mt-0.5">
                  Sinh viên tìm kiếm &amp; gắn nhãn bài đăng bình thường
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setStatus('HIDDEN')}
              className={`text-left rounded-xl p-3.5 border transition-all flex items-start gap-2.5 cursor-pointer ${
                status === 'HIDDEN'
                  ? 'bg-[#FDF5EC] border-[#D35400] ring-1 ring-[#D35400]/20'
                  : 'bg-[#FAF6F0]/60 border-[#EBE3D8] hover:border-[#D7C4B0]'
              }`}
            >
              <span
                className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                  status === 'HIDDEN' ? 'border-[#9E3D00]' : 'border-[#C8B9AA]'
                }`}
              >
                {status === 'HIDDEN' && (
                  <span className="w-2 h-2 rounded-full bg-[#9E3D00]" />
                )}
              </span>
              <div>
                <p className="text-xs font-bold text-[#2D241E]">• Tạm ẩn mã môn</p>
                <p className="text-[11px] text-[#756A63] mt-0.5">
                  Ẩn khỏi menu chọn môn mới, giữ nguyên tin cũ
                </p>
              </div>
            </button>
          </div>
        </div>

        {errorMsg && (
          <p className="text-xs font-medium text-[#D93829] bg-[#FDF1F1] border border-[#F5D0CD] rounded-xl px-3 py-2">
            {errorMsg}
          </p>
        )}
      </div>

      {/* Footer */}
      <div className="shrink-0 px-6 py-4 border-t border-[#EBE3D8] bg-white flex flex-wrap items-center justify-between gap-3">
        <div>
          {subject && onSuspendSubject && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => onSuspendSubject(subject)}
              className={`inline-flex items-center gap-1.5 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                subject.status === 'ACTIVE'
                  ? 'text-[#D93829] hover:underline'
                  : 'text-[#1E824C] hover:underline'
              }`}
            >
              {subject.status === 'ACTIVE' ? (
                <>
                  <ArrowDownToLine className="w-3.5 h-3.5" />
                  Tạm ngưng môn học
                </>
              ) : (
                <>
                  <ArchiveRestore className="w-3.5 h-3.5" />
                  Kích hoạt lại môn học
                </>
              )}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#FAF6F0] hover:bg-[#EFE5D8] border border-[#EBE3D8] text-xs sm:text-sm font-bold text-[#5C4E45] transition-colors cursor-pointer"
          >
            Hủy bỏ
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#8C3B0C] hover:bg-[#753009] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {isSubmitting
              ? 'Đang lưu...'
              : isEditing
              ? 'Lưu thay đổi'
              : 'Tạo mã môn học'}
          </button>
        </div>
      </div>
    </form>
  );
};

export const AdminSubjectModal: React.FC<AdminSubjectModalProps> = ({
  subject,
  prefill,
  isOpen,
  isSubmitting = false,
  onClose,
  onSubmit,
  onSuspendSubject,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={subject ? `Chỉnh sửa mã học phần ${subject.code}` : 'Thêm mã học phần mới'}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/55 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <AdminSubjectModalBody
        key={subject?.id || prefill?.code || 'create-subject'}
        subject={subject}
        prefill={prefill}
        isSubmitting={isSubmitting}
        onClose={onClose}
        onSubmit={onSubmit}
        onSuspendSubject={onSuspendSubject}
      />
    </div>
  );
};
