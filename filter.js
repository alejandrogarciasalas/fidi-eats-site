// One filter engine for the site (query string or #hash) and the CLI (scripts/query.mjs).
// A meal whose value is unknown never passes a numeric filter on that value, unless unknown=1.
export const NUM={max_kcal:['kcal',-1],min_kcal:['kcal',1],min_protein:['protein_g',1],min_fiber:['fiber_g',1],
  max_carbs:['carbs_g',-1],max_fat:['fat_g',-1],max_sat_fat:['sat_fat_g',-1],max_sugar:['sugar_g',-1],
  max_sodium:['sodium_mg',-1],max_price:['price_usd',-1],max_miles:['miles',-1]};
export const LIST={restaurant:'restaurant_id',protein:'protein',cuisine:'cuisine_id',tier:'tier',id:'id'};
export const AREAS=['fidi','mission'];
export const OTHER=['area','meal','q','estimated','confirmed','unknown','sort','limit','pick','avoid','avoid_restaurant','seed'];
export const KEYS=[...Object.keys(NUM),...Object.keys(LIST),...OTHER];
export const SORTS={kcal:m=>m.kcal,'-kcal':m=>-m.kcal,protein:m=>-(m.protein_g??-1),density:m=>-((m.protein_g??0)/m.kcal),
  fiber:m=>-(m.fiber_g??-1),sodium:m=>m.sodium_mg??1e9,price:m=>m.price_usd??1e9,miles:m=>m.miles??1e9,restaurant:m=>m.restaurant};
const csv=v=>String(v).split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
export const slug=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

export function parse(input){
  const f={},p=input instanceof URLSearchParams?input:new URLSearchParams(input);
  for(const [k,v] of p)if(KEYS.includes(k)&&v!=='')f[k]=v; return f;
}
export function unknownKeys(input){return [...new URLSearchParams(input).keys()].filter(k=>!KEYS.includes(k))}
// Hash form uses only letters, digits and hyphens: #maxkcal-700--protein-chicken-seafood
const flat=k=>k.replace(/_/g,'');
export function toHash(f){return Object.entries(f).filter(([k])=>k!=='q').map(([k,v])=>flat(k)+'-'+String(v).toLowerCase().replace(/^-/,'desc-').replace(/,/g,'-or-').replace(/[^a-z0-9-]/g,'-')).join('--')}
export function fromHash(h){
  const f={}; for(const part of String(h).replace(/^#/,'').split('--')){
    const i=part.indexOf('-'); if(i<0)continue; const k=KEYS.find(k=>flat(k)===part.slice(0,i)); if(!k)continue;
    let v=part.slice(i+1).replace(/-or-/g,','); if(k==='sort')v=v.replace(/^desc-/,'-');
    f[k]=v} return f;
}
export function apply(meals,f){
  // area=mission swaps in the store that serves the Mission. The default is FiDi.
  if(f.area==='mission')meals=meals.filter(m=>m.mission).map(m=>({...m,...m.mission}));
  let out=meals.filter(m=>{
    if(m.active===false)return false;
    if(m.evidence==='estimated'&&f.estimated!=='1')return false;
    for(const [k,[field,dir]] of Object.entries(NUM)){if(f[k]==null)continue; const lim=Number(f[k]); if(!Number.isFinite(lim))continue;
      const v=m[field]; if(v==null){if(f.unknown!=='1')return false} else if(dir<0?v>lim:v<lim)return false}
    for(const [k,field] of Object.entries(LIST))if(f[k]&&!csv(f[k]).includes(String(m[field]).toLowerCase()))return false;
    if(f.meal&&!csv(f.meal).some(x=>m.meal_types.includes(x)))return false;
    if(f.confirmed==='1'&&!m.options_confirmed)return false;
    if(f.avoid&&csv(f.avoid).includes(m.id.toLowerCase()))return false;
    if(f.avoid_restaurant&&csv(f.avoid_restaurant).includes(m.restaurant_id))return false;
    if(f.q){const t=[m.name,m.restaurant,m.cuisine,m.dd_build,m.fits].join(' ').toLowerCase(); if(!f.q.toLowerCase().split(/\s+/).every(w=>t.includes(w)))return false}
    return true});
  const s=SORTS[f.sort]??SORTS.kcal;
  out.sort((a,b)=>{const x=s(a),y=s(b);return x<y?-1:x>y?1:a.id<b.id?-1:1});
  if(f.pick)out=pick(out,Number(f.pick)||1,f.seed??'0');
  if(f.limit)out=out.slice(0,Number(f.limit));
  return out;
}
function rng(seed){let h=2166136261;for(const c of String(seed)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}
  return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// Greedy variety: each pick avoids restaurants, proteins and cuisines already chosen. Same seed, same picks.
export function pick(pool,n,seed){
  const r=rng(seed),left=pool.map(m=>({m,j:r()})),out=[];
  const count=(k,v)=>out.filter(o=>o[k]===v).length;
  while(out.length<n&&left.length){
    left.sort((a,b)=>score(a)-score(b)); out.push(left.shift().m)}
  function score({m,j}){return 4*count('restaurant_id',m.restaurant_id)+2*count('protein',m.protein)+count('cuisine_id',m.cuisine_id)-(m.tier==='match'?.5:0)-(m.options_confirmed?.5:0)+j}
  return out;
}
