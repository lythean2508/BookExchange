import { useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

import {
  CAMPUS_AREA_FILTER_OPTIONS,
  CONDITION_FILTER_OPTIONS,
  FACULTY_FILTER_OPTIONS,
  POST_LIST_PAGE_SIZE,
  PRICE_RANGE_FILTER_OPTIONS,
  TRADE_TYPE_FILTER_OPTIONS,
} from '@/constants/post';
import { useItemCatalog } from './useItemCatalog';
import { useDebounce } from '@/hooks/useDebounce';
import { mockMainCategories } from '@/mocks/data/ui/categories';

import {
  ActiveFilterChip,
  BackendTradeType,
  GetItemsParams,
  PostConditionRangeId,
  PostListFilterState,
  PostListViewMode,
  PostPriceRangeId,
  PostSortId,
} from '../types';

const VALID_TRADE_TYPES: readonly string[] = ['EXCHANGE', 'SALE', 'GIVEAWAY'];
const VALID_SORTS: readonly string[] = ['newest', 'price_asc'];
const VALID_PRICES: readonly string[] = ['free', 'under-30', '30-70', 'over-70'];
const VALID_CONDITIONS: readonly string[] = ['above-90', '70-90', 'below-70'];

const parseCsvParam = (value: string | null): string[] => {
  if (!value) return [];
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

const resolveCategoryMeta = (
  categorySlug: string
): { mainName: string; subName: string } | null => {
  if (!categorySlug) return null;
  const normalized = categorySlug.toLowerCase();
  const matchedMain = mockMainCategories.find(
    (c) => c.slug.toLowerCase() === normalized
  );
  if (matchedMain) {
    return { mainName: matchedMain.name, subName: '' };
  }
  for (const mainCat of mockMainCategories) {
    const matchedSub = mainCat.groups
      ?.flatMap((group) => group.items)
      .find((item) => item.slug.toLowerCase() === normalized);
    if (matchedSub) {
      return { mainName: mainCat.name, subName: matchedSub.name };
    }
  }
  return { mainName: categorySlug, subName: '' };
};

export const usePostListFilters = () => {
  const {data:catalogResponse}=useItemCatalog();
  const [searchParams, setSearchParams] = useSearchParams();

  const filters: PostListFilterState = useMemo(() => {
    const rawType = searchParams.get('type') || 'ALL';
    const type: BackendTradeType | 'ALL' = VALID_TRADE_TYPES.includes(rawType)
      ? (rawType as BackendTradeType)
      : 'ALL';

    const rawSort = searchParams.get('sort') || 'newest';
    const sort: PostSortId = VALID_SORTS.includes(rawSort)
      ? (rawSort as PostSortId)
      : 'newest';

    const rawPrice = searchParams.get('price') || '';
    const priceRange: PostPriceRangeId = VALID_PRICES.includes(rawPrice)
      ? (rawPrice as PostPriceRangeId)
      : '';

    const rawCondition = searchParams.get('condition') || '';
    const conditionRange: PostConditionRangeId = VALID_CONDITIONS.includes(rawCondition)
      ? (rawCondition as PostConditionRangeId)
      : '';

    const rawView = searchParams.get('view');
    const view: PostListViewMode = rawView === 'list' ? 'list' : 'grid';

    const parsedPage = Number(searchParams.get('page') || '1');
    const page = Number.isFinite(parsedPage) && parsedPage >= 1 ? Math.floor(parsedPage) : 1;

    return {
      query: searchParams.get('q') || '',
      type,
      category: searchParams.get('category') || '',
      campuses: parseCsvParam(searchParams.get('campus')),
      courseCode: searchParams.get('course') || '',
      faculties: parseCsvParam(searchParams.get('faculty')),
      priceRange,
      conditionRange,
      tag: searchParams.get('tag') || '',
      sort,
      view,
      page,
    };
  }, [searchParams]);

  const debouncedCourseCode = useDebounce(filters.courseCode, 350);

  const updateParams = useCallback(
    (mutator: (next: URLSearchParams) => void, resetPage = true) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          mutator(next);
          if (resetPage) {
            next.delete('page');
          }
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const setType = useCallback(
    (type: BackendTradeType | 'ALL') => {
      updateParams((next) => {
        if (type === 'ALL') {
          next.delete('type');
        } else {
          next.set('type', type);
        }
      });
    },
    [updateParams]
  );

  const toggleCampus = useCallback(
    (campusId: string) => {
      updateParams((next) => {
        const current = parseCsvParam(next.get('campus'));
        const updated = current.includes(campusId) ? [] : [campusId];
        if (updated.length > 0) {
          next.set('campus', updated.join(','));
        } else {
          next.delete('campus');
        }
      });
    },
    [updateParams]
  );

  const setCourseCode = useCallback(
    (courseCode: string) => {
      updateParams((next) => {
        if (courseCode.trim()) {
          next.set('course', courseCode);
        } else {
          next.delete('course');
        }
      });
    },
    [updateParams]
  );

  const toggleFaculty = useCallback(
    (facultyId: string) => {
      updateParams((next) => {
        const current = parseCsvParam(next.get('faculty'));
        const updated = current.includes(facultyId)
          ? current.filter((f) => f !== facultyId)
          : [...current, facultyId];
        if (updated.length > 0) {
          next.set('faculty', updated.join(','));
        } else {
          next.delete('faculty');
        }
      });
    },
    [updateParams]
  );

  const setPriceRange = useCallback(
    (rangeId: PostPriceRangeId) => {
      updateParams((next) => {
        if (!rangeId || next.get('price') === rangeId) {
          next.delete('price');
        } else {
          next.set('price', rangeId);
        }
      });
    },
    [updateParams]
  );

  const setConditionRange = useCallback(
    (conditionId: PostConditionRangeId) => {
      updateParams((next) => {
        if (!conditionId || next.get('condition') === conditionId) {
          next.delete('condition');
        } else {
          next.set('condition', conditionId);
        }
      });
    },
    [updateParams]
  );

  const setSort = useCallback(
    (sort: PostSortId) => {
      updateParams((next) => {
        if (sort === 'newest') {
          next.delete('sort');
        } else {
          next.set('sort', sort);
        }
      });
    },
    [updateParams]
  );

  const setViewMode = useCallback(
    (view: PostListViewMode) => {
      updateParams(
        (next) => {
          if (view === 'grid') {
            next.delete('view');
          } else {
            next.set('view', view);
          }
        },
        false
      );
    },
    [updateParams]
  );

  const setPage = useCallback(
    (page: number) => {
      updateParams(
        (next) => {
          if (page <= 1) {
            next.delete('page');
          } else {
            next.set('page', String(page));
          }
        },
        false
      );
    },
    [updateParams]
  );

  const resetFilters = useCallback(() => {
    setSearchParams(new URLSearchParams(), { replace: true });
  }, [setSearchParams]);

  const apiParams: GetItemsParams = useMemo(() => {
    const priceOption = PRICE_RANGE_FILTER_OPTIONS.find(
      (p) => p.id === filters.priceRange
    );
    const conditionOption = CONDITION_FILTER_OPTIONS.find(
      (c) => c.id === filters.conditionRange
    );

    return {
      type: filters.type !== 'ALL' ? filters.type : undefined,
      category: filters.category || undefined,
      query: filters.query.trim() || undefined,
      subjectId: catalogResponse?.subjects?.find(s=>s.code.toLowerCase()===debouncedCourseCode.trim().toLowerCase())?.id,
      campus: filters.campuses.length > 0 ? filters.campuses.join(',') : undefined,
      faculty: filters.faculties.length > 0 ? filters.faculties.join(',') : undefined,
      minPrice: priceOption?.minPrice,
      maxPrice: priceOption?.maxPrice,
      minCondition: conditionOption?.minCondition,
      maxCondition: conditionOption?.maxCondition,
      tag: filters.tag || undefined,
      sort: filters.sort,
      page: filters.page - 1,
      size: POST_LIST_PAGE_SIZE,
    };
  }, [filters, debouncedCourseCode, catalogResponse]);

  const categoryMeta = useMemo(
    () => {const category=catalogResponse?.categories?.find(c=>typeof c==='object'&&String(c.id)===filters.category);return category&&typeof category==='object'?{mainName:category.name,subName:''}:resolveCategoryMeta(filters.category);},
    [filters.category,catalogResponse]
  );

  const activeChips: ActiveFilterChip[] = useMemo(() => {
    const chips: ActiveFilterChip[] = [];

    if (filters.query.trim()) {
      chips.push({
        key: `query-${filters.query}`,
        label: `Từ khóa: "${filters.query.trim()}"`,
        onRemove: () => updateParams((next) => next.delete('q')),
      });
    }

    if (filters.tag === 'urgent') {
      chips.push({
        key: 'tag-urgent',
        label: 'Pass gấp 24h',
        onRemove: () => updateParams((next) => next.delete('tag')),
      });
    }

    if (filters.category && categoryMeta) {
      chips.push({
        key: `cat-${filters.category}`,
        label: categoryMeta.subName || categoryMeta.mainName,
        onRemove: () => updateParams((next) => next.delete('category')),
      });
    }

    filters.campuses.forEach((campusId) => {
      const campusOption = CAMPUS_AREA_FILTER_OPTIONS.find((c) => c.id === campusId);
      chips.push({
        key: `campus-${campusId}`,
        label: campusOption?.shortLabel || campusId,
        onRemove: () => toggleCampus(campusId),
      });
    });

    if (filters.type !== 'ALL') {
      const typeOption = TRADE_TYPE_FILTER_OPTIONS.find((t) => t.id === filters.type);
      chips.push({
        key: `type-${filters.type}`,
        label: typeOption?.label || filters.type,
        onRemove: () => setType('ALL'),
      });
    }

    if (filters.courseCode.trim()) {
      chips.push({
        key: `course-${filters.courseCode}`,
        label: `Mã môn: ${filters.courseCode.trim().toUpperCase()}`,
        onRemove: () => setCourseCode(''),
      });
    }

    filters.faculties.forEach((facultyId) => {
      const facultyOption = FACULTY_FILTER_OPTIONS.find((f) => f.id === facultyId);
      chips.push({
        key: `faculty-${facultyId}`,
        label: facultyOption?.label || facultyId,
        onRemove: () => toggleFaculty(facultyId),
      });
    });

    if (filters.priceRange) {
      const priceOption = PRICE_RANGE_FILTER_OPTIONS.find(
        (p) => p.id === filters.priceRange
      );
      chips.push({
        key: `price-${filters.priceRange}`,
        label: priceOption?.label || filters.priceRange,
        onRemove: () => setPriceRange(''),
      });
    }

    if (filters.conditionRange) {
      const condOption = CONDITION_FILTER_OPTIONS.find(
        (c) => c.id === filters.conditionRange
      );
      chips.push({
        key: `cond-${filters.conditionRange}`,
        label: `Độ mới ${condOption?.label || filters.conditionRange}`,
        onRemove: () => setConditionRange(''),
      });
    }

    return chips;
  }, [
    filters,
    categoryMeta,
    updateParams,
    toggleCampus,
    setType,
    setCourseCode,
    toggleFaculty,
    setPriceRange,
    setConditionRange,
  ]);

  const headerInfo = useMemo(() => {
    const breadcrumbItems = ['Trang chủ'];
    let title = 'Giáo trình & Tài liệu ôn thi ĐHQG';

    if (categoryMeta) {
      breadcrumbItems.push(categoryMeta.mainName);
      if (categoryMeta.subName) {
        breadcrumbItems.push(categoryMeta.subName);
        title = categoryMeta.subName;
      } else {
        title = categoryMeta.mainName;
      }
    } else if (filters.type === 'GIVEAWAY') {
      breadcrumbItems.push('Góc Trao Tặng 0đ');
      title = 'Góc Trao Tặng 0đ Sinh viên ĐHQG';
    } else if (filters.type === 'EXCHANGE') {
      breadcrumbItems.push('Phòng Trao Đổi Ngang');
      title = 'Phòng Trao Đổi Ngang (Barter)';
    } else if (filters.type === 'SALE') {
      breadcrumbItems.push('Pass Thanh Lý Giá Rẻ');
      title = 'Pass Thanh Lý Giáo Trình & Đồ KTX';
    } else if (filters.tag === 'urgent') {
      breadcrumbItems.push('Pass gấp 24h');
      title = 'Tin Pass Gấp 24h Giá Sinh Viên';
    } else if (filters.query.trim()) {
      breadcrumbItems.push(`Tìm kiếm "${filters.query.trim()}"`);
      title = `Kết quả tìm kiếm cho "${filters.query.trim()}"`;
    } else {
      breadcrumbItems.push('Chợ Sinh Viên ĐHQG');
    }

    return { breadcrumbItems, title };
  }, [categoryMeta, filters.type, filters.tag, filters.query]);

  return {
    filters,
    apiParams,
    activeChips,
    headerInfo,
    shouldFocusCourse: searchParams.get('focus') === 'course',
    setType,
    toggleCampus,
    setCourseCode,
    toggleFaculty,
    setPriceRange,
    setConditionRange,
    setSort,
    setViewMode,
    setPage,
    resetFilters,
  };
};
