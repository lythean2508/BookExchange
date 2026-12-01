import type {CreatePostFormValues,ItemCatalog,BackendItem} from '../src/features/posts/types/index.ts';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {apiBaseUrl,assetUrl,privateImage,adaptPayload,itemQuery,validateImages} from '../src/api/contracts.ts';
import {mapFormToItemPayload,mapBackendItemToFormValues,getPostFormValidationError} from '../src/features/posts/components/form/postFormUtils.ts';

test('same origin and remote API bases add the prefix exactly once',()=>{
 assert.equal(apiBaseUrl(undefined),'/api/v1');
 assert.equal(apiBaseUrl(' https://api.example/ '),'https://api.example/api/v1');
 assert.equal(apiBaseUrl('https://api.example/api/v1/'),'https://api.example/api/v1');
});
test('uploaded image URLs use the API origin and unsafe schemes are rejected',()=>{
 assert.equal(assetUrl('/api/v1/items/4/images/8/content','https://api.example/api/v1','http://localhost:5173'),'https://api.example/api/v1/items/4/images/8/content');
 assert.equal(assetUrl('javascript:alert(1)','/api/v1','http://localhost:8080'),'/placeholder.svg');
 assert.equal(assetUrl(null,'/api/v1','http://localhost:8080'),'/placeholder.svg');
});
test('Bearer tokens are eligible only for exact, trusted image endpoints',()=>{
 const args=['https://api.example/api/v1','http://localhost:5173'] as const;
 assert.equal(privateImage('https://api.example/api/v1/reports/2/images/9',...args),true);
 assert.equal(privateImage('https://evil.example/api/v1/reports/2/images/9',...args),false);
 assert.equal(privateImage('https://api.example/api/v1/reports/2/images/9/extra',...args),false);
 assert.equal(privateImage('https://api.example/api/v1/me',...args),false);
 assert.equal(privateImage('https://api.example/api/v1/conversations/7/images/12345678-1234-1234-1234-123456789abc',...args),true);
 assert.equal(privateImage('https://evil.example/api/v1/conversations/7/images/12345678-1234-1234-1234-123456789abc',...args),false);
});
test('search emits actual backend keys without inventing numeric catalogue IDs',()=>{
 assert.deepEqual(itemQuery({query:'Giải tích',type:'SALE',category:'7',campus:'3',sort:'price_asc',page:2,size:10}),{q:'Giải tích',tradeType:'SALE',categoryId:7,campusId:3,sort:'priceAsc',page:2,size:10});
 assert.deepEqual(itemQuery({category:'Books',campus:'KTX',sort:'nearest'}),{sort:'newest',page:0,size:20});
});
test('item adaptation preserves real owner, price and empty search results',()=>{
 const source={itemId:4,tradeType:'EXCHANGE',description:'Book',price:null,categoryName:'Books',subjectCode:'IT001',owner:{userId:9,fullName:'An'},images:[{imageId:1,url:'/api/v1/items/4/images/1/content'}]};
 const result=adaptPayload(source,'/api/v1','http://localhost:8080') as BackendItem;
 assert.ok(result.author);assert.equal(result.author.userId,9);assert.equal(result.price,null);
 assert.equal(result.images[0].imageUrl,'http://localhost:8080/api/v1/items/4/images/1/content');
 assert.deepEqual(adaptPayload([],'/api/v1','http://localhost:8080'),[]);
});
test('attachment validation allows six valid files and rejects overflow, MIME, empty or oversized files',()=>{
 const image=new File(['a'],'proof.png',{type:'image/png'});
 assert.doesNotThrow(()=>validateImages(Array(6).fill(image)));
 assert.throws(()=>validateImages(Array(7).fill(image)));
 assert.throws(()=>validateImages([new File(['bad'],'x.html',{type:'text/html'})]));
 assert.throws(()=>validateImages([new File([],'empty.png',{type:'image/png'})]));
 assert.throws(()=>validateImages([new File([new Uint8Array(5*1024*1024+1)],'large.png',{type:'image/png'})]));
});
const form:CreatePostFormValues={title:' Book ',description:' Description ',categoryId:'7',university:'4',campusId:12,courseCode:'IT001',type:'SELL',price:50000,conditionPercent:0,condition:'OLD_70',targetExchangeItem:' Notebook ',images:[],agreedToTerms:true,quantity:1,isNegotiable:false,handoverStation:''};
const catalog:ItemCatalog={subjects:[{id:44,code:'IT001',name:'Programming',universityId:4},{id:88,code:'IT001',name:'Other programming',universityId:8}]};
for(const [type,expected,price] of [['SELL','SALE',50000],['GIVE_AWAY','GIVEAWAY',0],['EXCHANGE','EXCHANGE',null]] as const){
 test(`post ${type} obeys backend price rules and real catalogue IDs`,()=>{
  const result=mapFormToItemPayload({...form,type},catalog);
  assert.equal(result.tradeType,expected);assert.equal(result.price,price);assert.equal(result.subjectId,44);
  assert.equal(result.categoryId,7);assert.equal(result.campusId,12);assert.equal(result.itemCondition,0);
 });
}
test('post validation rejects missing IDs and invalid sale prices',()=>{
 assert.equal(getPostFormValidationError(form),null);
 assert.ok(getPostFormValidationError({...form,campusId:undefined}));
 assert.ok(getPostFormValidationError({...form,price:0}));
 assert.ok(getPostFormValidationError({...form,price:1.5}));
});
test('edit keeps zero condition and separates existing images from new uploads',()=>{
 const result=mapBackendItemToFormValues({itemId:1,title:'A',description:'B',categoryId:7,universityId:4,campusId:12,type:'SALE',price:1,itemCondition:0,images:[{imageId:1,imageUrl:'x'}]} as BackendItem);
 assert.equal(result.conditionPercent,0);assert.equal(result.categoryId,'7');assert.deepEqual(result.images,[]);
});
