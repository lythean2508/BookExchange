import { Leaf, MapPin, MessageCircle } from 'lucide-react';

const MEETING_RULES = [
  { icon: MapPin, text: 'Hẹn gặp ở trường hoặc nơi công cộng.' },
  { icon: MessageCircle, text: 'Thống nhất tình trạng món đồ, giá và điểm hẹn trước.' },
  { icon: Leaf, text: 'Kiểm tra món đồ trực tiếp trước khi xác nhận giao dịch.' },
] as const;

export function MeetingSafetyRules() {
  return (
    <ul className="space-y-2 text-xs leading-relaxed text-text-muted">
      {MEETING_RULES.map(({ icon: Icon, text }) => (
        <li key={text} className="flex items-start gap-2">
          <Icon size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-secondary-600" />
          <span>{text}</span>
        </li>
      ))}
    </ul>
  );
}
