import React, { useEffect, useRef, useState } from 'react';
import {
  Backpack,
  BadgeCheck,
  BookOpen,
  Cpu,
  FolderPlus,
  ImagePlus,
  Laptop,
  Lightbulb,
  PlusCircle,
  RotateCcw,
  Ruler,
  X,
} from 'lucide-react';

import {
  AdminCatalogStatus,
  AdminCategoryIconKey,
  AdminCategoryModalBodyProps,
  AdminCategoryModalProps,
} from '../../types';

const ICON_OPTIONS: Array<{
  key: AdminCategoryIconKey;
  label: string;
}> = [
  { key: 'BOOKS', label: 'Sách giáo trình' },
  { key: 'DRAFTING', label: 'Thước & Vẽ KT' },
  { key: 'LAPTOP', label: 'Laptop & Phụ kiện' },
  { key: 'ELECTRONICS', label: 'Kit & Linh kiện' },
  { key: 'DORM', label: 'Đồ sinh hoạt KTX' },
];

const renderIconGlyph = (key: AdminCategoryIconKey) => {
  switch (key) {
    case 'BOOKS':
      return <BookOpen className="w-3.5 h-3.5" />;
    case 'DRAFTING':
      return <Ruler className="w-3.5 h-3.5" />;
    case 'LAPTOP':
      return <Laptop className="w-3.5 h-3.5" />;
    case 'ELECTRONICS':
      return <Cpu className="w-3.5 h-3.5" />;
    case 'DORM':
      return <Backpack className="w-3.5 h-3.5" />;
    default:
      return <ImagePlus className="w-3.5 h-3.5" />;
  }
};

const AdminCategoryModalBody: React.FC<AdminCategoryModalBodyProps> = ({
  category,
  prefill,
  parentOptions,
  isSubmitting,
  onClose,
  onSubmit,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isEditing = Boolean(category);

  const [name, setName] = useState(category?.name || prefill?.name || '');
  const [parentId, setParentId] = useState<string>(
    category?.parentId || prefill?.parentId || ''
  );
  const [iconKey, setIconKey] = useState<AdminCategoryIconKey>(
    category?.iconKey || prefill?.iconKey || 'BOOKS'
  );
  const [customSvgName, setCustomSvgName] = useState(category?.customSvgName || '');
  const [description, setDescription] = useState(
    category?.description || prefill?.description || ''
  );
  const [requireCourseCode, setRequireCourseCode] = useState<boolean>(
    category?.requireCourseCode ?? prefill?.requireCourseCode ?? true
  );
  const [status, setStatus] = useState<AdminCatalogStatus>(
    category?.status || prefill?.status || 'ACTIVE'
  );
  const [errorMsg, setErrorMsg] = useState('');

  const handleReset = () => {
    setName('');
    setParentId('');
    setIconKey('BOOKS');
    setCustomSvgName('');
    setDescription('');
    setRequireCourseCode(true);
    setStatus('ACTIVE');
    setErrorMsg('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Vui lòng nhập Tên danh mục đồ dùng.');
      return;
    }

    await onSubmit(
      {
        name: name.trim(),
        parentId: parentId || null,
        iconKey,
        customSvgName: iconKey === 'CUSTOM_SVG' ? customSvgName || 'custom-icon.svg' : undefined,
        description: description.trim(),
        requireCourseCode,
        status,
      },
      category?.id
    );
  };

  return (
    <form
      onSubmit={handleSave}
      className="bg-white w-full max-w-2xl max-h-[92vh] rounded-3xl border border-[#E6DACD] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
    >
      {/* Header */}
      <div className="shrink-0 px-6 py-4 border-b border-[#EBE3D8] flex items-start justify-between gap-4 bg-white">
        <div className="flex items-start gap-3.5 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-xl bg-[#FDF5EC] border border-[#F3D9BE] flex items-center justify-center shrink-0">
            <FolderPlus className="w-5 h-5 text-[#9E3D00]" />
          </div>
          <div>
            <h2 className="font-heading font-bold text-lg text-[#2D241E]">
              {isEditing ? `Chỉnh sửa danh mục: ${category?.name}` : 'Thêm danh mục đồ dùng mới'}
            </h2>
            <p className="text-xs text-[#756A63] mt-0.5">
              Thiết lập danh mục phân cấp để sinh viên dễ dàng phân loại và đăng tin đồ dùng học tập.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng modal danh mục"
          className="w-9 h-9 rounded-full bg-[#FAF6F0] hover:bg-[#EFE5D8] text-[#5C4E45] flex items-center justify-center transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-4 bg-white">
        {/* Category Name */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label className="font-bold text-[#2D241E]">
              Tên danh mục <span className="text-[#D93829]">*</span>
            </label>
            <span className="text-[#8C7A6B]">{name.length}/60 ký tự</span>
          </div>
          <input
            type="text"
            maxLength={60}
            value={name}
            onChange={(e) => {
              setErrorMsg('');
              setName(e.target.value);
            }}
            placeholder="VD: Dụng cụ vẽ kỹ thuật & Kiến trúc, Kit linh kiện điện tử..."
            className="w-full h-10 px-3.5 rounded-xl bg-white border border-[#EBE3D8] text-sm text-[#2D241E] placeholder:text-[#9C8D82] focus:outline-none focus:ring-2 focus:ring-[#D35400]/20 focus:border-[#D35400]"
          />
        </div>

        {/* Hierarchy / Parent */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[#2D241E]">
            Cấp bậc &amp; Danh mục cha
          </label>
          <select
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
            className="w-full h-10 px-3.5 rounded-xl bg-white border border-[#EBE3D8] text-xs sm:text-sm font-medium text-[#2D241E] focus:outline-none focus:ring-2 focus:ring-[#D35400]/20 focus:border-[#D35400] cursor-pointer"
          >
            <option value="">— Là danh mục gốc (Cấp 1) —</option>
            {parentOptions
              .filter((opt) => opt.id !== category?.id)
              .map((opt) => (
                <option key={opt.id} value={opt.id}>
                  Thuộc: {opt.name}
                </option>
              ))}
          </select>
          <p className="flex items-center gap-1.5 text-[11px] text-[#8C7A6B]">
            <Lightbulb className="w-3.5 h-3.5 text-[#D35400] shrink-0" />
            Chọn danh mục cha nếu đây là danh mục con cấp 2 hoặc nhóm đồ chuyên sâu.
          </p>
        </div>

        {/* Icon Picker */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#2D241E]">Biểu tượng nhận diện</span>
            <span className="text-[#8C7A6B]">Hiển thị ở trang chủ sàn</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {ICON_OPTIONS.map((option) => {
              const isSelected = iconKey === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setIconKey(option.key)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#F8EAE0] border-[#D35400] text-[#9E3D00]'
                      : 'bg-[#FAF6F0]/75 border-[#EBE3D8] text-[#5C4E45] hover:border-[#D7C4B0]'
                  }`}
                >
                  {renderIconGlyph(option.key)}
                  <span>{option.label}</span>
                </button>
              );
            })}

            <input
              ref={fileInputRef}
              type="file"
              accept=".svg"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setCustomSvgName(file.name);
                  setIconKey('CUSTOM_SVG');
                }
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                iconKey === 'CUSTOM_SVG'
                  ? 'bg-[#F8EAE0] border-[#D35400] text-[#9E3D00]'
                  : 'bg-[#FDF5EC] border-[#F3D9BE] text-[#9E3D00] hover:bg-[#F9E7D2]'
              }`}
            >
              <ImagePlus className="w-3.5 h-3.5" />
              <span>{customSvgName ? customSvgName : '+ Tải SVG'}</span>
            </button>
          </div>
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[#2D241E]">
            Mô tả &amp; Gợi ý vật phẩm
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Mô tả ngắn các vật phẩm thuộc danh mục này để sinh viên đăng đúng nhóm (VD: Thước chữ T, bút kim rotring, compa kỹ thuật, bảng vẽ kiến trúc A3...)"
            className="w-full rounded-xl bg-white border border-[#EBE3D8] p-3 text-xs sm:text-sm text-[#2D241E] placeholder:text-[#9C8D82] focus:outline-none focus:ring-2 focus:ring-[#D35400]/20 focus:border-[#D35400] resize-none"
          />
        </div>

        {/* Toggle Switch Card */}
        <div className="rounded-2xl bg-[#FAF6F0]/75 border border-[#EBE3D8] p-4 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <BadgeCheck className="w-4 h-4 text-[#1E824C] shrink-0" />
              <span className="text-xs sm:text-sm font-bold text-[#2D241E]">
                Bắt buộc chọn Mã học phần khi đăng tin
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#D6F5E3] text-[#1E824C] text-[10px] font-bold">
                Khuyên dùng cho sách
              </span>
            </div>
            <p className="text-[11px] text-[#756A63] leading-relaxed">
              Bật tùy chọn này cho sách/giáo trình chuyên ngành để hệ thống tự động gắn vào cây môn học &amp; tìm bạn cùng lớp.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={requireCourseCode}
            onClick={() => setRequireCourseCode((prev) => !prev)}
            className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
              requireCourseCode ? 'bg-[#1E824C]' : 'bg-[#D5C9BD]'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                requireCourseCode ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Display Status Radio Cards */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-[#2D241E]">Trạng thái hiển thị trên sàn</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setStatus('ACTIVE')}
              className={`text-left rounded-xl p-3.5 border transition-all flex items-start gap-2.5 cursor-pointer ${
                status === 'ACTIVE'
                  ? 'bg-[#EAF7EF] border-[#1E824C]'
                  : 'bg-[#FAF6F0]/60 border-[#EBE3D8]'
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
                <p className="text-xs font-bold text-[#1E824C]">Đang áp dụng</p>
                <p className="text-[11px] text-[#2E6B49] mt-0.5">
                  Kích hoạt hiển thị ngay trên ứng dụng
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setStatus('HIDDEN')}
              className={`text-left rounded-xl p-3.5 border transition-all flex items-start gap-2.5 cursor-pointer ${
                status === 'HIDDEN'
                  ? 'bg-[#FDF5EC] border-[#D35400]'
                  : 'bg-[#FAF6F0]/60 border-[#EBE3D8]'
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
                <p className="text-xs font-bold text-[#2D241E]">Tạm ẩn (Bản nháp)</p>
                <p className="text-[11px] text-[#756A63] mt-0.5">
                  Chỉ quản trị viên nhìn thấy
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
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#756A63] hover:text-[#2D241E] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Nhập lại
        </button>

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
            <PlusCircle className="w-4 h-4" />
            {isSubmitting
              ? 'Đang lưu...'
              : isEditing
              ? 'Lưu danh mục'
              : 'Tạo danh mục'}
          </button>
        </div>
      </div>
    </form>
  );
};

export const AdminCategoryModal: React.FC<AdminCategoryModalProps> = ({
  category,
  prefill,
  parentOptions,
  isOpen,
  isSubmitting = false,
  onClose,
  onSubmit,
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
      aria-label={category ? `Chỉnh sửa danh mục ${category.name}` : 'Thêm danh mục mới'}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/55 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <AdminCategoryModalBody
        key={category?.id || prefill?.name || 'create-category'}
        category={category}
        prefill={prefill}
        parentOptions={parentOptions}
        isSubmitting={isSubmitting}
        onClose={onClose}
        onSubmit={onSubmit}
      />
    </div>
  );
};
