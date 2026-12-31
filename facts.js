'use strict';
// Facts are derived solely from the selected record. Retain the English evidence in the detail panel.
const Facts=(()=>{
 function safe(text){
  const codes=new Set();
  const pattern=/\bcodes?(?:\s+is)?(?:\s+one of)?\s*[:(]?\s*(\d{4,6}\b(?:(?:,\s*|\s+(?:and|or)\s+)\d{4,6}\b)*)/gi;
  for(const m of text.matchAll(pattern))for(const code of m[1].match(/\d{4,6}/g))codes.add(code);
  const free=/\bno code(?: needed|\.)|no key or code was required|other needs no code/i.test(text);
  const mixed=/other needs no code|one needs a code/i.test(text);
  const clue=/\bcode\b|combination|password/i.test(text)&&(!free||mixed)&&(!codes.size||/set in the game/i.test(text));
  const status=codes.size>1?'多组候选':codes.size?'已收录':free&&!mixed?'无须密码':clue?'线索':'未收录';
  return {codes:[...codes],free,mixed,clue,status};
 }
 function vehicle(t){
  const tracker=/\bno (?:security or )?tracker\b|without a tracker/i.test(t)?'无追踪器':
   /advanced tracker/i.test(t)?'高级':/standard (?:GPS )?tracker/i.test(t)?'标准':/military tracker/i.test(t)?'军用':
   /\bhas a tracker\b/i.test(t)?'有，类型未知':'';
  const fee=t.match(/(\$[\d,]+) to register/i);
  const register=/can't be registered/i.test(t)?'据报无法登记':fee?'据报需 '+fee[1]:
   /can (?:be registered|register and store)/i.test(t)?'据报可登记':/member registered/i.test(t)?'有登记记录，条件见原文':'';
  return {tracker,register};
 }
 function parse(p){
  const t=p.description||'';
  const match=t.match(/\b(?:unlocked\s*:|unlocks in)\s*chapter\s+([1-9]\d?)\b/i);
  const f={chapter:match?Number(match[1]):null};
  if(p.kind==='safe')f.safe=safe(t);
  if(p.kind==='vehicle')f.vehicle=vehicle(t);
  if(p.kind==='weapon')f.weapon=({'Unique Weapon':'独特武器','Weapon pickup':'武器拾取'})[p.type]||'';
  return f;
 }
 return {parse,safe};
})();
if(typeof module!=='undefined')module.exports=Facts;
