import {
  AdminCampusScope,
  AdminDashboardFilter,
  AdminDashboardStats,
  AdminDateRange,
} from '@/features/admin/types';

const CAMPUS_MULTIPLIER: Record<AdminCampusScope, number> = {
  ALL: 1,
  KTX_B: 0.48,
  KTX_A: 0.31,
  THU_DUC: 0.21,
};

const RANGE_MULTIPLIER: Record<AdminDateRange, number> = {
  '7D': 1,
  TODAY: 0.16,
  '30D': 3.85,
};

const CAMPUS_LABEL_MAP: Record<AdminCampusScope, string> = {
  ALL: 'Khu Ký Túc Xá ĐHQG TP.HCM',
  KTX_B: 'KTX Khu B (ĐHQG TP.HCM)',
  KTX_A: 'KTX Khu A (ĐHQG TP.HCM)',
  THU_DUC: 'Cơ sở Thủ Đức (UIT, KHTN, BK)',
};

const RANGE_LABEL_MAP: Record<AdminDateRange, string> = {
  '7D': 'Chu kỳ 7 ngày gần nhất (28/09 - 04/10/2026)',
  TODAY: 'Hôm nay (29/11/2026)',
  '30D': 'Chu kỳ 30 ngày gần nhất',
};

const BASE_WEEKLY_TREND = [
  { day: 'T2', label: 'T2', newPosts: 178, completedTrades: 96 },
  { day: 'T3', label: 'T3', newPosts: 214, completedTrades: 112 },
  { day: 'T4', label: 'T4 (Đỉnh)', newPosts: 274, completedTrades: 158, isPeak: true },
  { day: 'T5', label: 'T5', newPosts: 205, completedTrades: 124 },
  { day: 'T6', label: 'T6', newPosts: 222, completedTrades: 132 },
  { day: 'T7', label: 'T7', newPosts: 175, completedTrades: 118 },
  { day: 'CN', label: 'CN', newPosts: 152, completedTrades: 100 },
];

const BASE_SUBJECTS = [
  {
    courseCode: 'IT003',
    title: 'Cấu trúc Dữ liệu & Giải thuật',
    searches: 186,
    liquidityPercent: 85,
  },
  {
    courseCode: 'MA006',
    title: 'Giải tích 2 (ĐHQG)',
    searches: 142,
    liquidityPercent: 68,
  },
  {
    courseCode: 'IT005',
    title: 'Lập trình Hướng đối tượng (OOP)',
    searches: 118,
    liquidityPercent: 54,
  },
  {
    courseCode: 'PH002',
    title: 'Vật lý đại cương 1',
    searches: 95,
    liquidityPercent: 42,
  },
];

export const buildMockAdminStats = (
  filter?: Partial<AdminDashboardFilter>
): AdminDashboardStats => {
  const campus: AdminCampusScope = filter?.campus || 'ALL';
  const range: AdminDateRange = filter?.range || '7D';

  const factor = CAMPUS_MULTIPLIER[campus] * RANGE_MULTIPLIER[range];
  const scale = (n: number) => Math.max(1, Math.round(n * factor));

  const newPostsCount = scale(1420);
  const completedTradesCount = scale(840);
  const freeItemsConnectedCount = scale(315);
  const pendingReportsCount = campus === 'ALL' ? 5 : Math.max(1, Math.round(5 * CAMPUS_MULTIPLIER[campus]));

  const completionRatePercent =
    campus === 'KTX_B'
      ? 72.4
      : campus === 'KTX_A'
      ? 66.8
      : campus === 'THU_DUC'
      ? 61.2
      : range === 'TODAY'
      ? 64.0
      : 68.5;

  return {
    rangeLabel: RANGE_LABEL_MAP[range],
    campusLabel: CAMPUS_LABEL_MAP[campus],
    semesterLabel: 'Học kỳ 1 / 2026',
    pendingPostsCount: campus === 'ALL' ? 12 : Math.max(2, Math.round(12 * CAMPUS_MULTIPLIER[campus])),
    pendingReportsCount,
    kpis: {
      newPostsCount,
      newPostsGrowthText: range === 'TODAY' ? '+8% vs hôm qua' : '+12% vs tuần trước',
      completionRatePercent,
      completedTradesCount,
      freeItemsConnectedCount,
      freeItemsShareText: '22% tổng bài đăng',
      pendingReportsCount,
      pendingReportsNote: 'Nghi vấn cọc MoMo / Giả mạo MSSV',
    },
    weeklyTrend: BASE_WEEKLY_TREND.map((point) => ({
      ...point,
      newPosts: scale(point.newPosts),
      completedTrades: scale(point.completedTrades),
    })),
    highDemandSubjects: BASE_SUBJECTS.map((subj) => ({
      ...subj,
      searches: scale(subj.searches),
    })),
  };
};
