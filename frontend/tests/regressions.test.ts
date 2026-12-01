import {test} from 'node:test';
import assert from 'node:assert/strict';
import {QueryClient} from '@tanstack/react-query';
import {createTokenStorage} from '../src/utils/tokenStorage.ts';
import {STORAGE_KEYS} from '../src/constants/storage.ts';
import {itemQuery} from '../src/api/contracts.ts';
import {withOwnReview} from '../src/features/offers/utils/reviewState.ts';
import {invalidateOfferRelatedQueries} from '../src/features/offers/hooks/invalidateOfferQueries.ts';
import {postKeys} from '../src/features/posts/hooks/postKeys.ts';
import {profileKeys} from '../src/features/profile/hooks/profileKeys.ts';
import {reviewKeys} from '../src/features/reviews/hooks/reviewKeys.ts';
import {offerKeys} from '../src/features/offers/hooks/offerKeys.ts';
import {adminKeys} from '../src/features/admin/hooks/adminKeys.ts';
import {conversationPreview} from '../src/features/chat/utils/conversationPreview.ts';
import type {ExchangeRequest} from '../src/features/posts/types/index.ts';
import type {ConversationDTO} from '../src/types/api.ts';

class MemoryStorage implements Storage {
  private values = new Map<string,string>();
  get length(){return this.values.size;}
  clear(){this.values.clear();}
  getItem(key:string){return this.values.get(key)??null;}
  key(index:number){return [...this.values.keys()][index]??null;}
  removeItem(key:string){this.values.delete(key);}
  setItem(key:string,value:string){this.values.set(key,value);}
}

test('unchecked remember-me keeps token and profile only in the tab session, including bootstrap login',()=>{
  const local=new MemoryStorage(),session=new MemoryStorage();
  const store=createTokenStorage(local,session);
  store.setAccessToken('old-persistent',true);
  store.setAccessToken('session-token',false);
  store.setAccessToken('session-token'); // AuthContext persists the same login a second time.
  store.setUser({id:1});
  assert.equal(local.length,0);
  assert.equal(session.getItem(STORAGE_KEYS.ACCESS_TOKEN),'session-token');
  assert.ok(session.getItem(STORAGE_KEYS.USER));
  session.clear();
  assert.equal(store.getAccessToken(),null);
});
test('remembered login survives a new session, switching modes and logout clear both stores',()=>{
  const local=new MemoryStorage(),session=new MemoryStorage();
  const store=createTokenStorage(local,session);
  store.setAccessToken('temporary',false);store.setAccessToken('persistent',true);
  assert.equal(session.length,0);
  session.clear();assert.equal(store.getAccessToken(),'persistent');
  store.clearTokens();assert.equal(local.length+session.length,0);
});
test('search preserves unknown subject codes and author IDs for server-side filtering',()=>{
  const query=itemQuery({subjectCode:'ZZZ999_NOT_FOUND',authorId:4,page:2});
  assert.equal(query.subjectCode,'ZZZ999_NOT_FOUND');assert.equal(query.authorId,4);assert.equal(query.page,2);
});
test('review state belongs to the viewer, survives reload and never adopts the partner review',()=>{
  const offer={senderId:1,receiverId:2,senderReviewScore:5,receiverReviewScore:null} as ExchangeRequest;
  assert.equal(withOwnReview(offer,1).reviewScore,5);
  assert.equal(withOwnReview(offer,2).reviewScore,null);
});
test('exchange mutations invalidate item detail, public lists, profiles, reviews and Admin stats',async()=>{
  const cache=new QueryClient();
  const keys=[postKeys.itemDetail(5),postKeys.items({type:'GIVEAWAY'}),profileKeys.me(),reviewKeys.user(2),offerKeys.detail(1),adminKeys.liveDashboard(7)];
  keys.forEach(key=>cache.setQueryData(key,{fixture:true}));
  await invalidateOfferRelatedQueries(cache);
  keys.forEach(key=>assert.equal(cache.getQueryState(key)?.isInvalidated,true,JSON.stringify(key)));
  cache.clear();
});
test('inbox preview uses real text, image label or an empty state, never the item title',()=>{
  const row={item:{title:'Tên sách'},lastMessageContent:'Hẹn bạn 14h',lastMessageType:'TEXT'} as ConversationDTO;
  assert.equal(conversationPreview(row),'Hẹn bạn 14h');
  assert.equal(conversationPreview({...row,lastMessageType:'IMAGE'}),'[Hình ảnh]');
  assert.equal(conversationPreview({...row,lastMessageContent:null,lastMessageType:null}),'Chưa có tin nhắn');
});
