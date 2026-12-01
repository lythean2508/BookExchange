import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { reportApi } from '../api/reportApi';
import { GetMyReportsParams } from '../types';
import { reportKeys } from './reportKeys';

export const useMyReports = (params?: GetMyReportsParams) => {
  return useQuery({
    queryKey: reportKeys.myList(params),
    queryFn: () => reportApi.getMyReports(params),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 30,
  });
};
