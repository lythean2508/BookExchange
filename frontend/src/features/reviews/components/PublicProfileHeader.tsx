import { ApiImage } from '@/components/ui/ApiImage';
import React from 'react';
import {
  CheckCircle2,
  Star,
  MessageSquare,
  Flag,
  Building2,
  Award,
  ShieldCheck,
} from 'lucide-react';
import { PublicProfileHeaderProps } from '../types';

export const PublicProfileHeader: React.FC<PublicProfileHeaderProps> = ({
  profile,
  trustScore,
  totalReviews,
  isOwnProfile,
  onMessageUser,
  onReportUser,
}) => {
  const initials = profile.fullName
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  return (
    <section className="bg-white rounded-2xl border border-[#E6DACD] p-6 shadow-[0px_2px_10px_rgba(45,36,30,0.05)]">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          {/* Avatar */}
          <div className="relative shrink-0 self-start">
            {profile.avatar ? (
              <ApiImage
                src={profile.avatar}
                alt={profile.fullName}
                className="w-20 h-20 rounded-full object-cover border-2 border-[#FAF6F0] shadow-xs"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-[#9E3D00] text-white font-heading font-bold text-2xl flex items-center justify-center border-2 border-[#FAF6F0] shadow-xs">
                {initials || 'SV'}
              </div>
            )}
            {profile.verifiedEdu && (
              <div
                className="absolute -bottom-0.5 -right-0.5 bg-white rounded-full p-0.5 shadow-xs"
                title="Tài khoản sinh viên đã xác thực @edu.vn"
              >
                <CheckCircle2 className="w-5 h-5 text-[#1E824C] fill-[#1E824C] stroke-white" />
              </div>
            )}
          </div>

          {/* Info */}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-heading font-bold text-[22px] text-[#221A14] leading-tight">
                {profile.fullName}
              </h1>
              {profile.universityShort && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#E8F5E9] text-[#006D3B] text-[12px] font-bold">
                  {profile.universityShort}
                </span>
              )}
              {profile.verifiedEdu && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FDF3E1] text-[#9E3D00] text-[11.5px] font-semibold border border-[#F5D7B2]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Đã xác thực SV</span>
                </span>
              )}
            </div>

            {profile.bioFaculty && (
              <p className="text-[13.5px] text-[#756A63] mt-1">{profile.bioFaculty}</p>
            )}

            <div className="flex flex-wrap items-center gap-4 mt-3 text-[13px] text-[#2D241E]">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#FAF6F0] border border-[#EFE6DC]">
                <Star className="w-4 h-4 text-[#D35400] fill-[#D35400]" />
                <span className="font-heading font-bold text-[15px] text-[#D35400]">
                  {trustScore.toFixed(1)}
                </span>
                <span className="text-[#756A63]">({totalReviews} đánh giá)</span>
              </div>

              <div className="inline-flex items-center gap-1.5 text-[#756A63]">
                <Award className="w-4 h-4 text-[#1E824C]" />
                <span>
                  <strong className="text-[#221A14]">{profile.completedTradesCount}</strong> lượt
                  đánh giá đã nhận
                </span>
              </div>

              {profile.campusName && (
                <div className="inline-flex items-center gap-1.5 text-[#756A63]">
                  <Building2 className="w-4 h-4 text-[#D35400]" />
                  <span>{profile.campusName}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        {!isOwnProfile && (
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onMessageUser}
              className="px-4 py-2.5 rounded-xl bg-[#D35400] hover:bg-[#B94600] text-white font-heading font-bold text-[13px] inline-flex items-center gap-2 shadow-xs cursor-pointer transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Nhắn tin</span>
            </button>

            <button
              type="button"
              onClick={onReportUser}
              className="px-4 py-2.5 rounded-xl bg-white border border-[#E6DACD] hover:border-[#C0392B] hover:bg-[#FBECEB] text-[#756A63] hover:text-[#C0392B] font-semibold text-[13px] inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Flag className="w-4 h-4" />
              <span>Báo cáo người dùng</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default PublicProfileHeader;
