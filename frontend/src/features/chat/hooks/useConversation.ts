import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { chatApi } from '../api/chatApi';
import { chatKeys } from './chatKeys';
export const useConversation = (id: number, enabled: boolean) => {
  const { user } = useAuth();
  return useQuery({ queryKey: chatKeys.detail(Number(user?.id), id), queryFn: () => chatApi.getConversationDetail(id), enabled: Boolean(user) && enabled && id > 0 });
};
