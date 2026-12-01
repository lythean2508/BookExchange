import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  X,
  CheckCircle2,
  Loader2,
  Target,
} from 'lucide-react';
import {
  ProductBreadcrumbs,
  ProductGallery,
  ProductMainInfo,
  ProductSellerCard,
  NearbyRecommendations,
} from '@/features/posts/components/detail';

import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/feedback/Toast';
import { useChat } from '@/context/ChatContext';
import { ProductDetailPageProps } from '@/types';
import { useItemDetail, useCreateExchangeRequest } from '../hooks';
import { ROUTES } from '@/constants/routes';
import { useMyItems } from '@/features/profile/hooks';

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  itemId: propsItemId,
}) => {
  const { id: routeId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { openChatWithPartner } = useChat();

  const activeId = propsItemId || routeId || '';

  // Luôn đảm bảo cuộn lên đầu trang ngay khi mở trang chi tiết hoặc chuyển bài đăng
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    });
  }, [activeId]);

  const {user}=useAuth();
  const { data: itemData, isLoading, isError } = useItemDetail(activeId);
  const { data: myItemsResponse } = useMyItems({ status: 'AVAILABLE' });
  const myAvailableItems = myItemsResponse?.data || [];
  const createExchangeMutation = useCreateExchangeRequest();

  const productData = useMemo(() => ({
    item_id:itemData?.itemId||0,title:itemData?.title||'',trade_type:(itemData?.type==='SALE'?'SELL':itemData?.type||'GIVEAWAY') as 'SELL'|'EXCHANGE'|'GIVEAWAY',
    price:itemData?.price??null,desired_exchange:itemData?.desiredExchange||undefined,item_condition:`Độ mới ${itemData?.itemCondition??0}%`,
    condition_notes:itemData?.description.split('\n')||[],created_at:itemData?new Date(itemData.createdAt).toLocaleString('vi-VN'):'',
    subject:{subject_code:itemData?.courseCode||'',subject_name:itemData?.category||'',faculty_university:itemData?.universityName||''},
    campus:{campus_name:itemData?.campusName||'',safe_meeting_spot:'Thống nhất điểm hẹn cụ thể qua tin nhắn.'},
    images:itemData?.images.length?itemData.images.map(img=>({image_id:img.imageId,image_url:img.imageUrl,label:img.isThumbnail?'Ảnh bìa':'Ảnh sản phẩm',is_thumbnail:!!img.isThumbnail})):[{image_id:0,image_url:'/placeholder.svg',label:'Chưa có ảnh',is_thumbnail:true}],
    seller:{user_id:itemData?.userId||0,full_name:itemData?.author?.fullName||'',avatar:itemData?.author?.avatar||'/placeholder.svg',university_role:itemData?.universityName||'',bio_faculty:'',trust_score:itemData?.author?.trustScore??0,total_completed_trades:0},
  }),[itemData]);

  // Modal state for Barter Proposal
  const [isBarterModalOpen, setIsBarterModalOpen] = useState(false);
  const [selectedOfferedItemId, setSelectedOfferedItemId] = useState<string>('');
  const [offeredItemName, setOfferedItemName] = useState('');
  const [barterNote, setBarterNote] = useState('');

  const handleMakeBarterOffer = () => {
    if(!user){navigate(ROUTES.AUTH.LOGIN);return;}
    if(Number(user.id)===itemData?.userId||itemData?.status!=='AVAILABLE'){showToast({type:'info',message:'Chỉ gửi đề xuất cho bài đang có sẵn của người khác.'});return;}
    setIsBarterModalOpen(true);
  };

  const handleSendMessage = () => {
    openChatWithPartner({
      partnerId: productData.seller.user_id,
      partnerName: productData.seller.full_name,
      partnerSchool: productData.seller.university_role || 'ĐHQG',
      partnerAvatar: productData.seller.avatar,
      itemId: Number(productData.item_id) || undefined,
      itemTitle: productData.title,
      tradeType: productData.trade_type,
    });
  };

  const handleSubmitBarter = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      productData.trade_type === 'EXCHANGE' &&
      !selectedOfferedItemId
    ) {
      showToast({
        type: 'error',
        message: 'Vui lòng chọn một bài đăng đang có sẵn của bạn để trao đổi.',
      });
      return;
    }

    const offeredId = selectedOfferedItemId ? Number(selectedOfferedItemId) : null;
    const finalNote =
      barterNote.trim() ||
      (offeredItemName.trim() ? `Đề xuất đổi: ${offeredItemName.trim()}` : 'Muốn gửi đề xuất trao đổi');

    createExchangeMutation.mutate(
      {
        itemId: productData.item_id,
        payload: {
          offeredItemId: offeredId,
          note: finalNote,
        },
      },
      {
        onSuccess: () => {
          setIsBarterModalOpen(false);
          setSelectedOfferedItemId('');
          setOfferedItemName('');
          setBarterNote('');
        },
      }
    );
  };

  if(isLoading)return <p role="status">Đang tải bài đăng…</p>;
  if(isError||!itemData)return <div className="p-8"><h1>Không tìm thấy bài đăng</h1><p>Bài đăng không tồn tại hoặc hiện không thể xem.</p><button onClick={()=>navigate('/posts')}>Quay lại danh sách</button></div>;
  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#2D241E] font-body">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* 1. Thanh Breadcrumbs Điều Hướng */}
        <ProductBreadcrumbs
          categoryName={itemData.category||'Danh mục'}
          subCategoryName={itemData.universityName||''}
          title={productData.title}
        />

        {/* 2. Khối Chi Tiết Chính (2-Column Grid) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
          {/* Cột Trái (Gallery Ảnh & Tiện ích chia sẻ - 5 Cột) */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-4 sm:p-5 border border-[#EFE6DC] shadow-warm-xs">
            <ProductGallery
              images={productData.images}
              itemCondition={productData.item_condition}
              itemTitle={productData.title}
              product={{
                item_id: productData.item_id,
                title: productData.title,
                price: productData.price,
                seller_name: productData.seller.full_name,
                campus_name: productData.campus.campus_name,
              }}
            />
          </div>

          {/* Cột Phải (Thông tin chi tiết, Giá, CTAs & Người bán - 7 Cột) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Box Thông Tin Chính */}
            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-[#EFE6DC] shadow-warm-xs">
              <ProductMainInfo
                product={productData}
                onMakeBarterOffer={handleMakeBarterOffer}
                onSendMessage={handleSendMessage}
              />

              {/* Box Người bán & Điểm hẹn an toàn */}
              <ProductSellerCard
                seller={productData.seller}
                campus={productData.campus}
                onMessageSeller={handleSendMessage}
              />
            </div>
          </div>
        </div>

        {/* 3. Khối Gợi ý Sản phẩm liên quan cùng KTX */}
        <NearbyRecommendations
          items={[]}
          campusName={productData.campus.campus_name.split(',')[0] || 'KTX Khu B'}
          onExploreMore={()=>navigate(`/posts?campus=${itemData.campusId}`)}
          onSelectItem={(id) => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            navigate(`/posts/${id}`);
          }}
        />
      </div>

      {/* MODAL: Đề xuất đổi đồ (Barter Proposal Modal) */}
      {isBarterModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsBarterModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in-0 duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-[480px] max-w-full bg-white rounded-2xl p-6 shadow-warm-lg border border-[#E6DACD]"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#EFE6DC]">
              <div className="flex items-center gap-2 text-[#1E824C]">
                <ArrowLeftRight className="w-5 h-5 stroke-[2.5]" />
                <h3 className="font-heading font-bold text-base text-[#2D241E]">
                  Gửi đề xuất giao dịch
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsBarterModalOpen(false)}
                className="text-[#756A63] hover:text-[#2D241E] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitBarter} className="mt-4 space-y-3.5">
              <div className="bg-[#FAF6F0] p-3 rounded-xl border border-[#EFE6DC] text-xs text-[#756A63]">
                <span>Bạn đang gửi đề xuất giao dịch cho: </span>
                <strong className="text-[#2D241E] font-semibold block truncate mt-0.5">
                  {productData.title}
                </strong>
                {productData.desired_exchange && (
                  <span className="text-[#1E824C] font-medium flex items-center gap-1.5 mt-1">
                    <Target className="w-3.5 h-3.5 shrink-0" />
                    <span>Người bán mong muốn: {productData.desired_exchange}</span>
                  </span>
                )}
              </div>

              {productData.trade_type === 'EXCHANGE' && (
                <div className="space-y-3">
                  {myAvailableItems.length > 0 && (
                    <div>
                      <label className="block text-xs font-semibold text-[#2D241E] mb-1.5">
                        Chọn từ món đồ bạn đã đăng tin:
                      </label>
                      <select
                        value={selectedOfferedItemId}
                        onChange={(e) => {
                          setSelectedOfferedItemId(e.target.value);
                          if (e.target.value) {
                            const selected = myAvailableItems.find(
                              (item) => String(item.itemId) === e.target.value
                            );
                            if (selected) {
                              setOfferedItemName(selected.title);
                            }
                          }
                        }}
                        className="w-full h-10 px-3 border border-[#E6DACD] rounded-xl text-xs sm:text-sm text-[#2D241E] bg-[#FAF6F0] focus:outline-none focus:border-[#1E824C]"
                      >
                        <option value="">-- Chọn món đồ từ tủ đồ của bạn --</option>
                        {myAvailableItems.map((item) => (
                          <option key={item.itemId} value={item.itemId}>
                            {item.title} (Mới {item.itemCondition}%)
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-[#2D241E] mb-1.5">
                      {myAvailableItems.length > 0
                        ? 'Hoặc nhập tên món đồ tự do:'
                        : 'Vật phẩm bạn muốn mang ra đổi:'}{' '}
                      <span className="text-[#C0392B]">*</span>
                    </label>
                    <input
                      type="text"
                      required={!selectedOfferedItemId}
                      value={offeredItemName}
                      onChange={(e) => {
                        setOfferedItemName(e.target.value);
                        if (e.target.value && selectedOfferedItemId) {
                          setSelectedOfferedItemId('');
                        }
                      }}
                      placeholder="Ví dụ: Sách Giải tích 2 còn mới 95% / Chuột Logitech"
                      className="w-full h-10 px-3 border border-[#E6DACD] rounded-xl text-xs sm:text-sm text-[#2D241E] bg-[#FAF6F0] focus:outline-none focus:border-[#1E824C]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#2D241E] mb-1.5">
                  Lời nhắn gửi bạn {productData.seller.full_name}:
                </label>
                <textarea
                  value={barterNote}
                  onChange={(e) => setBarterNote(e.target.value)}
                  placeholder="Ghi chú thêm về tình trạng món đồ, thời gian rảnh hẹn gặp tại KTX..."
                  className="w-full h-20 p-2.5 border border-[#E6DACD] rounded-xl text-xs sm:text-sm text-[#2D241E] bg-[#FAF6F0] focus:outline-none focus:border-[#1E824C] resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsBarterModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#756A63] hover:bg-[#FAF6F0] rounded-lg cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={createExchangeMutation.isPending}
                  className="px-5 py-2.5 text-xs font-bold text-white bg-[#1E824C] hover:bg-[#16683C] disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-warm-xs flex items-center gap-1.5 cursor-pointer active:scale-98 transition-all"
                >
                  {createExchangeMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang gửi đề xuất...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Gửi lời mời đổi đồ</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetailPage;
