import type { BackendItem, BackendTradeType, CreatePostFormValues, ItemCondition, ItemRequest, PostType, ItemCatalog } from '../../types';
const TYPE_TO_BACKEND:Record<PostType,BackendTradeType>={SELL:'SALE',EXCHANGE:'EXCHANGE',GIVE_AWAY:'GIVEAWAY',GIVEAWAY:'GIVEAWAY'};
const BACKEND_TO_TYPE:Record<BackendTradeType,PostType>={SALE:'SELL',EXCHANGE:'EXCHANGE',GIVEAWAY:'GIVE_AWAY'};
export const resolveConditionKey=(percent=90):ItemCondition=>percent>=98?'NEW_100':percent>=94?'LIKE_NEW_95':percent>=88?'GOOD_90':percent>=78?'FAIR_80':'OLD_70';
export const mapBackendItemToFormValues=(item:BackendItem):CreatePostFormValues=>({
 title:item.title,categoryId:String(item.categoryId||''),courseCode:item.courseCode||'',
 university:String(item.universityId||''),campusId:item.campusId??undefined,subjectId:item.subjectId,
 images:[],condition:resolveConditionKey(item.itemCondition),conditionPercent:item.itemCondition??90,
 type:BACKEND_TO_TYPE[item.type],price:item.price??0,quantity:1,isNegotiable:false,
 targetExchangeItem:item.desiredExchange||'',description:item.description,handoverStation:'',agreedToTerms:true,
});
export const getPostFormValidationError=(f:CreatePostFormValues):string|null=>{
 if(!f.title.trim()||f.title.length>200)return 'Tiêu đề cần từ 1 đến 200 ký tự.';
 if(!f.description.trim()||f.description.length>10000)return 'Mô tả cần từ 1 đến 10000 ký tự.';
 if(!Number(f.categoryId)||!f.campusId)return 'Vui lòng chọn danh mục và cơ sở thuộc trường của bạn.';
 if(f.type==='SELL'&&(!Number.isInteger(f.price)||!f.price||f.price<=0||f.price>999999999999))return 'Giá bán phải là số nguyên lớn hơn 0.';
 if(f.images.length>6)return 'Mỗi bài tối đa 6 ảnh.';
 if(!f.agreedToTerms)return 'Vui lòng xác nhận tình trạng sản phẩm.';
 return null;
};
export const isPostFormComplete=(f:CreatePostFormValues):boolean=>!getPostFormValidationError(f);
export const mapFormToItemPayload=(f:CreatePostFormValues,catalog?:ItemCatalog):ItemRequest=>({
 title:f.title.trim(),description:f.description.trim(),categoryId:Number(f.categoryId),
 subjectId:catalog?.subjects?.find(s=>s.code===f.courseCode&&s.universityId===Number(f.university))?.id??null,
 campusId:f.campusId!,tradeType:TYPE_TO_BACKEND[f.type],
 price:f.type==='EXCHANGE'?null:f.type==='SELL'?f.price:0,
 desiredExchange:f.type==='EXCHANGE'?f.targetExchangeItem.trim()||null:null,
 itemCondition:f.conditionPercent,conditionNote:f.condition,
});
