import {catalog} from './catalog.mjs';
export const costs=Object.freeze({coins:1000,pts:10});
export const cardIds=Object.freeze(['01','06','11']);
const printable=new Set(catalog.map(x=>x.id));
export function fresh(){return {coins:5000,pts:50,owned:[],equipped:{}};}
export function sanitize(raw){
 const s=fresh();if(!raw||typeof raw!=='object')return s;
 for(const k of Object.keys(costs))if(Number.isSafeInteger(raw[k])&&raw[k]>=0&&raw[k]<=s[k])s[k]=raw[k];
 s.owned=Array.isArray(raw.owned)?[...new Set(raw.owned.filter(x=>printable.has(x)))]:[];
 for(const id of cardIds){const f=raw.equipped?.[id];if(s.owned.includes(f))s.equipped[id]=f;}
 return s;
}
export function buy(s,id,currency){
 if(!printable.has(id)||!Object.hasOwn(costs,currency))return {status:'invalid',state:s};
 if(s.owned.includes(id))return {status:'owned',state:s};
 if(s[currency]<costs[currency])return {status:'funds',state:s};
 return {status:'bought',state:{...s,[currency]:s[currency]-costs[currency],owned:[...s.owned,id]}};
}
export function equip(s,card,id){
 if(!cardIds.includes(card)||(id&&!s.owned.includes(id)))return {status:'invalid',state:s};
 const equipped={...s.equipped};if(id)equipped[card]=id;else delete equipped[card];
 return {status:id?'equipped':'removed',state:{...s,equipped}};
}
