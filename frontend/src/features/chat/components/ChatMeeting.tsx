import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';

import { ROUTES } from '@/constants/routes';
import { MeetingPanel } from '@/features/maps/components/MeetingPanel';
import { canEditMeeting } from '@/features/maps/utils/meeting';
import { offerApi } from '@/features/offers/api/offerApi';
import { offerKeys } from '@/features/offers/hooks/offerKeys';
import type { ExchangeRequest } from '@/features/posts/types';

import type { ChatMeetingProps } from '../types';

export default function ChatMeeting({ itemId, partnerId, currentUserId }: ChatMeetingProps) {
  const query = useQuery({
    queryKey: offerKeys.chatMeeting(currentUserId, itemId, partnerId),
    queryFn: async ({ signal }) => {
      let fallback: ExchangeRequest | null = null;
      for (let page = 0; ; page += 1) {
        const { data, meta } = await offerApi.getMyOffers({ page, size: 50 }, signal);
        for (const offer of data) {
          const matchesPair = (offer.senderId === currentUserId && offer.receiverId === partnerId)
            || (offer.receiverId === currentUserId && offer.senderId === partnerId);
          if (offer.targetItemId !== itemId || !matchesPair) continue;
          if (canEditMeeting(offer.status, currentUserId, offer.senderId, offer.receiverId)) return offer;
          if (offer.meetingTime || offer.meetingLocation) fallback ??= offer;
        }
        if (!meta.hasNextPage) return fallback;
      }
    },
    staleTime: 15_000,
  });

  if (query.isPending) return <p role="status" className="text-sm">Đang tìm đề xuất của hội thoại…</p>;
  if (query.isError) return (
    <div role="alert" className="space-y-2 text-sm">
      <p>Không tải được thông tin đề xuất.</p>
      <button type="button" className="ui-text-link" onClick={() => void query.refetch()}>Thử lại</button>
    </div>
  );
  const offer = query.data;
  if (!offer) return (
    <div className="space-y-2 text-sm">
      <p>Để lưu điểm hẹn cho cả hai bên, hãy mở bài đăng và tạo đề xuất trao đổi trước.</p>
      <Link className="ui-text-link" to={ROUTES.POSTS.DETAIL(itemId)}>Xem bài đăng</Link>
    </div>
  );
  return (
    <MeetingPanel
      key={offer.requestId}
      offer={offer}
      currentUserId={currentUserId}
      initiallyEditing={canEditMeeting(offer.status, currentUserId, offer.senderId, offer.receiverId)}
    />
  );
}
