import type {PricingTransactionSectionProps,PostType} from '../../types';
export function PricingTransactionSection({type,onTypeChange,price,onPriceChange,targetExchangeItem,onTargetExchangeItemChange,className=''}:PricingTransactionSectionProps){
 const choices:Array<[PostType,string]>=[['SELL','Bán lại'],['EXCHANGE','Trao đổi'],['GIVE_AWAY','Tặng miễn phí']];
 return <section className={`bg-white rounded-2xl border border-[#EFE6DC] p-5 space-y-4 ${className}`}>
  <h2 className="font-bold">Hình thức giao dịch & mức giá</h2>
  <div className="grid grid-cols-3 rounded-xl bg-[#F3E9DD] p-1 gap-1">{choices.map(([value,label])=><button type="button" key={value} aria-pressed={type===value||(value==='GIVE_AWAY'&&type==='GIVEAWAY')} className={`p-3 text-sm font-bold rounded-xl ${type===value||(value==='GIVE_AWAY'&&type==='GIVEAWAY')?'bg-[#9E3D00] text-white':''}`} onClick={()=>onTypeChange(value)}>{label}</button>)}</div>
  {type==='SELL'&&<label className="block text-sm">Giá bán (VNĐ)<input aria-label="Giá bán (VNĐ)" type="number" min={1} max={999999999999} step={1} required value={price||''} onChange={e=>onPriceChange(Number(e.target.value))} className="w-full p-3 mt-2 border rounded-xl" /></label>}
  {type==='EXCHANGE'&&<label className="block text-sm">Mong muốn đổi lấy<input maxLength={500} value={targetExchangeItem} onChange={e=>onTargetExchangeItemChange(e.target.value)} className="w-full p-3 mt-2 border rounded-xl" /></label>}
  {(type==='GIVE_AWAY'||type==='GIVEAWAY')&&<p>Tặng miễn phí — giá 0 đồng.</p>}
  <p className="text-xs text-[#756A63]">Mỗi bài đại diện một món đồ hoặc một bộ. Hai bên thống nhất địa điểm, thời gian giao nhận qua tin nhắn.</p>
 </section>;
}
