import {createContext,useContext,useState,useEffect,useCallback,useRef,type ReactNode} from 'react';
import {useAuth} from './AuthContext';
import {useQueryClient} from '@tanstack/react-query';
import {mapKeys} from '@/features/maps/hooks/mapKeys';
import {invalidateOfferRelatedQueries} from '@/features/offers/hooks/invalidateOfferQueries';
import {notificationKeys} from '@/features/notifications/hooks/notificationKeys';
import {useToast} from '@/components/feedback/Toast';
import {chatApi} from '@/features/chat/api/chatApi';
import {UniPassChatSocket} from '@/features/chat/api/chatSocket';
import {conversationPreview} from '@/features/chat/utils/conversationPreview';
import type {ChatMessageDTO,ConversationDTO} from '@/types/api';
import type {ChatContextType,ChatMessage,ConversationItem} from '@/types';
const EMPTY:ConversationItem={conversation_id:0,partner:{user_id:0,full_name:'Chọn hội thoại',avatar:'/placeholder.svg',university:'',is_online:false},last_message:{content:'',created_at:'',is_read:true}};
const Context=createContext<ChatContextType|undefined>(undefined);
export function ChatProvider({children}:{children:ReactNode}) {
 const {user}=useAuth();const {showToast}=useToast();const cache=useQueryClient();
 const [conversations,setConversations]=useState<ConversationItem[]>([]);
 const [activeConversation,setActive]=useState<ConversationItem>(EMPTY);
 const [messagesMap,setMessages]=useState<Record<number,ChatMessage[]>>({});
 const [isDropdownOpen,setDropdown]=useState(false);const [isChatWindowOpen,setWindow]=useState(false);
  const sessionUser=useRef(user?.id);
  useEffect(()=>{sessionUser.current=user?.id;},[user?.id]);
 const openConversation=useRef(0);
 useEffect(()=>{openConversation.current=isChatWindowOpen?activeConversation.conversation_id:0;},[isChatWindowOpen,activeConversation.conversation_id]);
 const mapMessage=useCallback((dto:ChatMessageDTO):ChatMessage=>({message_id:dto.messageId,conversation_id:dto.conversationId,
  sender_id:dto.senderId,content:dto.content,message_type:dto.messageType,created_at:new Date(dto.createdAt).toLocaleString('vi-VN'),
  attachment:dto.messageType==='IMAGE'?{image_url:dto.content}:undefined}),[]);
 const mapConversation=useCallback((dto:ConversationDTO):ConversationItem=>({conversation_id:dto.conversationId,item_id:dto.itemId,
  partner:{user_id:dto.otherUser.userId,full_name:dto.otherUser.fullName,avatar:dto.otherUser.avatar||'/placeholder.svg',university:'',is_online:false},
   last_message:{content:conversationPreview(dto),created_at:dto.lastMessageAt?new Date(dto.lastMessageAt).toLocaleString('vi-VN'):'',is_read:dto.unreadCount===0},
   trade_context:{type:dto.tradeType==='SALE'?'SELL':dto.tradeType??'EXCHANGE',title:dto.item.title}}),[]);
 const refresh=useCallback(async()=>{
  if(!user)return;
  const response=await chatApi.getMyConversations({page:0,size:50});const rows=response.data.map(mapConversation);
   if(sessionUser.current!==user.id)return;
  setConversations(rows);setActive(prev=>rows.find(row=>row.conversation_id===prev.conversation_id)||rows[0]||EMPTY);
 },[user,mapConversation]);
 const append=useCallback((dto:ChatMessageDTO)=>{
  const message=mapMessage(dto);
  setMessages(prev=>{const list=prev[dto.conversationId]||[];return list.some(m=>m.message_id===dto.messageId)?prev:{...prev,[dto.conversationId]:[...list,message]};});
   setConversations(prev=>prev.map(c=>c.conversation_id===dto.conversationId?{...c,last_message:{content:dto.messageType==='IMAGE'?'[Hình ảnh]':dto.content,created_at:message.created_at,is_read:dto.senderId===Number(user?.id)||openConversation.current===dto.conversationId}}:c));
 },[mapMessage,user?.id]);
 useEffect(()=>{
  if(!user){setConversations([]);setActive(EMPTY);setMessages({});setWindow(false);setDropdown(false);return;}
  let active=true;refresh().catch(()=>{});
  const socket=new UniPassChatSocket(event=>{
   if(!active)return;
   if(event.type==='MESSAGE_CREATED'&&event.data&&'messageId' in event.data){const message=event.data as ChatMessageDTO;append(message);if(openConversation.current===message.conversationId&&message.senderId!==Number(user.id)){chatApi.markAsRead(message.conversationId,{throughMessageId:message.messageId}).catch(()=>{});}refresh().catch(()=>{});}
   if(event.type==='MESSAGES_READ')refresh().catch(()=>{});
   if(event.type==='AUTH_OK'){refresh().catch(()=>{});void cache.invalidateQueries({queryKey:notificationKeys.all});}
   if(['NOTIFICATION_CREATED','NOTIFICATIONS_AVAILABLE','NOTIFICATIONS_READ'].includes(event.type))void cache.invalidateQueries({queryKey:notificationKeys.all});
   if(event.type==='MEETING_UPDATED'||event.type==='EXCHANGE_UPDATED'){
    void cache.invalidateQueries({queryKey:mapKeys.meetings});
    void invalidateOfferRelatedQueries(cache);
   }
  });socket.connect();
  return()=>{active=false;socket.disconnect();};
 },[user,refresh,append,cache]);
 useEffect(()=>{
  if(!user||!isChatWindowOpen||!activeConversation.conversation_id)return;
  let cancelled=false;const id=activeConversation.conversation_id;
  (async()=>{
   const all:ChatMessageDTO[]=[];let afterId=0;
   while(true){const {data}=await chatApi.getMessages(id,{afterId,size:50});if(cancelled)return;all.push(...data.content);if(!data.hasMore||data.nextAfterId<=afterId)break;afterId=data.nextAfterId;}
    if(cancelled)return;setMessages(prev=>{
      const merged=new Map(all.map(dto=>[dto.messageId,mapMessage(dto)]));
      for(const message of prev[id]||[])merged.set(message.message_id,message);
      return {...prev,[id]:[...merged.values()].sort((a,b)=>a.message_id-b.message_id)};
    });
   const through=all.at(-1)?.messageId;if(through){await chatApi.markAsRead(id,{throughMessageId:through});if(!cancelled)refresh().catch(()=>{});}
  })().catch(()=>{if(!cancelled)showToast({type:'error',message:'Không tải được lịch sử tin nhắn.'});});
  return()=>{cancelled=true;};
 },[user,activeConversation.conversation_id,isChatWindowOpen,mapMessage,refresh,showToast]);
 const selectConversation:ChatContextType['selectConversation']=item=>{setActive(item);setWindow(true);setDropdown(false);};
 const sendMessage:ChatContextType['sendMessage']=async(content,type='TEXT',attachment)=>{
   if(!user||!activeConversation.conversation_id)return false;
   try {const {data}=await chatApi.sendMessage(activeConversation.conversation_id,{messageType:type==='IMAGE'?'IMAGE':'TEXT',content:type==='IMAGE'?attachment?.image_url||content:content});if(sessionUser.current!==user.id)return false;append(data);return true;}
   catch(error){showToast({type:'error',message:(error as Error).message||'Không gửi được tin nhắn.'});return false;}
 };
 const sendImage:ChatContextType['sendImage']=async file=>{
  if(!user||!activeConversation.conversation_id)return false;
  try {const {data}=await chatApi.uploadImage(activeConversation.conversation_id,file);if(sessionUser.current!==user.id)return false;append(data);refresh().catch(()=>{});return true;}
  catch(error){showToast({type:'error',message:(error as Error).message||'Không gửi được ảnh.'});return false;}
 };
 const openChatWithPartner:ChatContextType['openChatWithPartner']=async params=>{
  if(!user){showToast({type:'info',message:'Vui lòng đăng nhập để nhắn tin.'});return;}
  if(!params.itemId||!params.partnerId){showToast({type:'info',message:'Chọn một bài đăng để mở hội thoại.'});return;}
  try {
   const {data}=await chatApi.createOrGetConversation({itemId:params.itemId,otherUserId:params.partnerId});
   const row=mapConversation(data);setConversations(prev=>[row,...prev.filter(c=>c.conversation_id!==row.conversation_id)]);selectConversation(row);
   if(params.initialMessage){const {data:message}=await chatApi.sendMessage(data.conversationId,{messageType:'TEXT',content:params.initialMessage});append(message);}
  }catch(error){showToast({type:'error',message:(error as Error).message||'Không mở được hội thoại.'});}
 };
 const value:ChatContextType={conversations,messagesMap,activeConversation,unreadCount:conversations.filter(c=>!c.last_message.is_read).length,
  isDropdownOpen,isChatWindowOpen,openMessageDropdown:()=>setDropdown(true),closeMessageDropdown:()=>setDropdown(false),toggleMessageDropdown:()=>setDropdown(v=>!v),
  selectConversation,closeChatWindow:()=>setWindow(false),sendMessage,sendImage,openChatWithPartner,
  scheduleMeetup:()=>showToast({type:'info',message:'Vào Đề xuất → Xem chi tiết → Chọn điểm hẹn để chọn bản đồ và lưu giờ gặp.'})};
 return <Context.Provider value={value}>{children}</Context.Provider>;
}
export const useChat=()=>{const value=useContext(Context);if(!value)throw new Error('ChatProvider is required');return value;};
