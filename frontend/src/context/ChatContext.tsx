import {createContext,useContext,useState,useEffect,useCallback,useRef,type ReactNode} from 'react';
import {useAuth} from './AuthContext';
import {useToast} from '@/components/feedback/Toast';
import {chatApi} from '@/features/chat/api/chatApi';
import {UniPassChatSocket} from '@/features/chat/api/chatSocket';
import type {ChatMessageDTO,ConversationDTO} from '@/types/api';
import type {ChatContextType,ChatMessage,ConversationItem} from '@/types';
const EMPTY:ConversationItem={conversation_id:0,partner:{user_id:0,full_name:'Chọn hội thoại',avatar:'/placeholder.svg',university:'',is_online:false},last_message:{content:'',created_at:'',is_read:true}};
const Context=createContext<ChatContextType|undefined>(undefined);
export function ChatProvider({children}:{children:ReactNode}) {
 const {user}=useAuth();const {showToast}=useToast();
 const [conversations,setConversations]=useState<ConversationItem[]>([]);
 const [activeConversation,setActive]=useState<ConversationItem>(EMPTY);
 const [messagesMap,setMessages]=useState<Record<number,ChatMessage[]>>({});
 const [isDropdownOpen,setDropdown]=useState(false);const [isChatWindowOpen,setWindow]=useState(false);
 const openConversation=useRef(0);
 useEffect(()=>{openConversation.current=isChatWindowOpen?activeConversation.conversation_id:0;},[isChatWindowOpen,activeConversation.conversation_id]);
 const mapMessage=useCallback((dto:ChatMessageDTO):ChatMessage=>({message_id:dto.messageId,conversation_id:dto.conversationId,
  sender_id:dto.senderId,content:dto.content,message_type:dto.messageType,created_at:new Date(dto.createdAt).toLocaleString('vi-VN'),
  attachment:dto.messageType==='IMAGE'?{image_url:dto.content}:undefined}),[]);
 const mapConversation=useCallback((dto:ConversationDTO):ConversationItem=>({conversation_id:dto.conversationId,item_id:dto.itemId,
  partner:{user_id:dto.otherUser.userId,full_name:dto.otherUser.fullName,avatar:dto.otherUser.avatar||'/placeholder.svg',university:'',is_online:false},
  last_message:{content:dto.item.title,created_at:dto.lastMessageAt?new Date(dto.lastMessageAt).toLocaleString('vi-VN'):'',is_read:dto.unreadCount===0},
  trade_context:{type:'EXCHANGE',title:dto.item.title}}),[]);
 const refresh=useCallback(async()=>{
  if(!user)return;
  const response=await chatApi.getMyConversations({page:0,size:50});const rows=response.data.map(mapConversation);
  setConversations(rows);setActive(prev=>rows.find(row=>row.conversation_id===prev.conversation_id)||rows[0]||EMPTY);
 },[user,mapConversation]);
 const append=useCallback((dto:ChatMessageDTO)=>{
  const message=mapMessage(dto);
  setMessages(prev=>{const list=prev[dto.conversationId]||[];return list.some(m=>m.message_id===dto.messageId)?prev:{...prev,[dto.conversationId]:[...list,message]};});
  setConversations(prev=>prev.map(c=>c.conversation_id===dto.conversationId?{...c,last_message:{content:dto.content,created_at:message.created_at,is_read:dto.senderId===Number(user?.id)}}:c));
 },[mapMessage,user?.id]);
 useEffect(()=>{
  if(!user){setConversations([]);setActive(EMPTY);setMessages({});setWindow(false);setDropdown(false);return;}
  let active=true;refresh().catch(()=>{});
  const socket=new UniPassChatSocket(event=>{
   if(!active)return;
   if(event.type==='MESSAGE_CREATED'&&event.data&&'messageId' in event.data){const message=event.data as ChatMessageDTO;append(message);if(openConversation.current===message.conversationId&&message.senderId!==Number(user.id)){chatApi.markAsRead(message.conversationId,{throughMessageId:message.messageId}).catch(()=>{});}refresh().catch(()=>{});}
   if(event.type==='MESSAGES_READ')refresh().catch(()=>{});
  });socket.connect();
  return()=>{active=false;socket.disconnect();};
 },[user,refresh,append]);
 useEffect(()=>{
  if(!user||!isChatWindowOpen||!activeConversation.conversation_id)return;
  let cancelled=false;const id=activeConversation.conversation_id;
  (async()=>{
   const all:ChatMessageDTO[]=[];let afterId=0;
   while(true){const {data}=await chatApi.getMessages(id,{afterId,size:50});if(cancelled)return;all.push(...data.content);if(!data.hasMore||data.nextAfterId<=afterId)break;afterId=data.nextAfterId;}
   if(cancelled)return;setMessages(prev=>({...prev,[id]:all.map(mapMessage)}));
   const through=all.at(-1)?.messageId;if(through){await chatApi.markAsRead(id,{throughMessageId:through});if(!cancelled)refresh().catch(()=>{});}
  })().catch(()=>{if(!cancelled)showToast({type:'error',message:'Không tải được lịch sử tin nhắn.'});});
  return()=>{cancelled=true;};
 },[user,activeConversation.conversation_id,isChatWindowOpen,mapMessage,refresh,showToast]);
 const selectConversation:ChatContextType['selectConversation']=item=>{setActive(item);setWindow(true);setDropdown(false);};
 const sendMessage:ChatContextType['sendMessage']=async(content,type='TEXT',attachment)=>{
  if(!user||!activeConversation.conversation_id)return;
  try {const {data}=await chatApi.sendMessage(activeConversation.conversation_id,{messageType:type==='IMAGE'?'IMAGE':'TEXT',content:type==='IMAGE'?attachment?.image_url||content:content});append(data);}
  catch(error){showToast({type:'error',message:(error as Error).message||'Không gửi được tin nhắn.'});}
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
  selectConversation,closeChatWindow:()=>setWindow(false),sendMessage,openChatWithPartner,
  scheduleMeetup:()=>showToast({type:'info',message:'Gửi thời gian và địa điểm hẹn cụ thể trong tin nhắn để hai bên thống nhất.'})};
 return <Context.Provider value={value}>{children}</Context.Provider>;
}
export const useChat=()=>{const value=useContext(Context);if(!value)throw new Error('ChatProvider is required');return value;};
