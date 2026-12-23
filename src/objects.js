// Panel for customObjects, in a zone or for the whole template. Every control names its place in the block:
// data-c="[scope, path, type]" sets a value, data-ct toggles an entry of a list, data-ca adds or deletes one.
// Scope "Z" is the selected zone, "T" the template.
const coOf=sc=>(sc==='T'?S.T:zs()[rootOf(zs(),S.sel,'customObjectsLikeZone')]).customObjects||{};
const getAt=(o,p)=>p.reduce((q,k)=>q?.[k],o);
const J=(...a)=>esc(JSON.stringify(a)),cid=(sc,p)=>'c'+esc([sc,...p].join('-').replace(/[^\w-]/g,'_'));
const SETNAMES=['requiredObjects','closeObjects'];
const PRUNE=['rmg','resources','primarySkills','secondarySkills'];
function setAt(o,p,v){if(v!==undefined){let q=o;p.slice(0,-1).forEach((k,i)=>q=q[k]??=typeof p[i+1]==='number'?[]:{});q[p.at(-1)]=v;return}
  const q=getAt(o,p.slice(0,-1));if(!q)return;delete q[p.at(-1)];if(p.length>1&&PRUNE.includes(p.at(-2))&&!Object.keys(q).length)setAt(o,p.slice(0,-1))}
// VCMI's format wants the subtypes of one type written alike: all as numbers, or all as {count, ...}
const alike=o=>{for(const k of SETNAMES)for(const v of Object.values(o[k]||{}))if(v&&typeof v==='object'&&!('count'in v)&&!('config'in v)&&Object.values(v).some(x=>x&&typeof x==='object'))for(const s in v)if(typeof v[s]==='number')v[s]={count:v[s]}};
function editCo(sc,fn){const t=sc==='T'?S.T:zs()[S.sel],o=clone(coOf(sc));if(fn(o)===false)return;alike(o);if(sc!=='T')own(t,'customObjectsLikeZone');for(const k in o)if(o[k]==null||(typeof o[k]==='object'&&!Object.keys(o[k]).length))delete o[k];if(Object.keys(o).length)t.customObjects=o;else delete t.customObjects;say('');all()}

// Things that can be placed. Ids are "type" or "type/subtype".
const LVLS=[1,2,3,4,5,6,7,8,9,10].map(n=>'randomDwellingLvl/objectLvl'+n),PLACE={obj:Object.values(OBJECTS).flat().map(x=>x[0].replace('/*','')),dwell:Object.values(DWELLINGS).flat().map(x=>x[0]),lvl:LVLS,art:Object.values(LISTS.artifacts).flat().map(x=>'artifact/'+x.replace('!','')),scroll:Object.values(LISTS.spells).flat().map(x=>'spellScroll/'+x.replace('!',''))};
const DEF=Object.fromEntries(Object.values(OBJECTS).flat().map(([i,v,r])=>[i,[v,r]])),WHOLE=new Set(Object.values(OBJECTS).flat().map(x=>x[0]).filter(x=>x.endsWith('/*')).map(x=>x.slice(0,-2))),HOST=Object.fromEntries(Object.values(DWELLINGS).flat());
const kindOf=i=>Object.keys(PLACE).find(k=>PLACE[k].includes(i))||(/^randomDwellingLvl\//.test(i)?'lvl':'mod');
const text=(k,i)=>LANG[cur].strings[k+i]||LANG.en.strings[k+i]||human(i);
function placeName(i){const[t,s]=i.split('/'),k=kindOf(i);if(k==='obj')return s?text('obj.',s):WHOLE.has(t)?L('co.all',{what:text('obj.',t+'.all')}):text('obj.',t);if(k==='dwell')return L('co.dwelling',{name:text('dw.',s),who:text('cre.',HOST[i])});if(k==='lvl')return L('co.level',{n:s.replace('objectLvl','')});if(k==='art')return text('art.',s);if(k==='scroll')return text('spell.',s);return i}
const groupsOf=k=>k==='obj'?Object.entries(OBJECTS).map(([g,l])=>[L('co.g.'+g),l.map(x=>x[0].replace('/*',''))]):k==='dwell'?Object.entries(DWELLINGS).map(([f,l])=>[FN[f],l.map(x=>x[0])]):[['',PLACE[k]||[]]];
const grouped=(G,v,name)=>(G.some(([,l])=>l.includes(v))?'':`<option value="${esc(v)}" selected>${esc(v===''?L('co.pick'):name(v))}</option>`)+G.map(([g,l])=>(g?`<optgroup label="${esc(g)}">`:'')+l.map(i=>`<option value="${esc(i)}"${i===v?' selected':''}>${esc(name(i))}</option>`).join('')+(g?'</optgroup>':'')).join('');
const bare=k=>Object.values(LISTS[k]).flat().map(x=>x.replace('!',''));
const POOL={spells:()=>[[['',bare('spells')]],i=>text('spell.',i)],artifacts:()=>[[['',bare('artifacts')]],i=>text('art.',i)],secondarySkills:()=>[[['',bare('skills')]],i=>text('skill.',i)],creatures:()=>[Object.entries(CREATURES).map(([f,l])=>[FN[f],l.map(x=>x.split(':')[0])]),i=>text('cre.',i)]};

// Controls
// An empty field stays empty: nothing is written to the template
const cnum=(sc,p,lab,v,ph='',ty='n')=>`<label>${lab}<input type="number" inputmode="numeric" id="${cid(sc,['count','guard'].includes(ty)?[...p,ty]:p)}" data-c="${J(sc,p,ty)}" value="${esc(v)}" placeholder="${esc(ph)}"${ty==='i'?'':' min="0"'}></label>`;
const cdel=(sc,p)=>`<button class="x" data-ca="${J(sc,p,'del')}">${L('word.delete')}</button>`;
const cadd=(sc,p,lab,v)=>`<button data-ca="${J(sc,p,'add',v)}">${lab}</button>`;
const facs=(sc,p,on)=>popUI(cid(sc,p),L('co.faction'),L('co.faction'),plain(on).map(f=>FN[f]||f),()=>`<div class="chips">${Object.keys(FN).map(f=>`<button id="${cid(sc,[...p,f])}" data-ct="${J(sc,p,f)}" aria-pressed="${plain(on).includes(f)}">${FN[f]}</button>`).join('')}</div>`,L('set.any'),Object.keys(FN).length);
// Without a value or rarity, VCMI 1.8 takes the default of the object, also for 0; VCMI 1.7.5 reads 0. d: the defaults, both: 1.7.5 knows this list too
const rmgUI=(sc,p,r={},d=[],both=false)=>['value','rarity'].map((k,i)=>cnum(sc,[...p,'rmg',k],`<span class="tt" ${tipOf(L(both?'co.empty':'co.empty18',{n:d[i]||L('word.default')}))}>${L('co.'+k)}</span>`,r[k],both?'':L('word.default'))).join('')+cnum(sc,[...p,'rmg','zoneLimit'],L('co.limit'),r.zoneLimit,L('co.nolimit'));
const fold=(key,lab,n,body)=>`<details data-open="${key}"${open.has(key)?' open':''}><summary>${lab}<small>${n||''}</small></summary>${open.has(key)?body():''}</details>`;
// The entry whose mod object ID is still being asked for. The template keeps the previous object until an ID is entered
let askId='';
const askKey=(sc,p)=>JSON.stringify([S.name,S.sel,sc,p]);
// What cannot be chosen in a list: a type without its subtype is only its first subtype in commonObjects, and required objects need land
const barred=name=>name==='commonObjects'?WHOLE:WET;
const pickPlace=(sc,p,i,kinds)=>{const no=barred(p[0]);const ask=askId===askKey(sc,p),k=ask?'mod':kindOf(i);return `<label>${L('co.kind')}<select id="${cid(sc,[...p,'kind'])}" data-c="${J(sc,p,'kind')}">${opt(Object.fromEntries([...kinds,'mod'].map(x=>[x,L('co.k.'+x)])),k)}</select></label><label${k==='mod'?' '+tipOf(L('co.idtip')):''}>${L(k==='mod'?'co.itemid':'co.item')}${k==='mod'?`<input id="${cid(sc,[...p,'item'])}" data-c="${J(sc,p,'item')}" value="${ask?'':esc(i)}">`:`<select id="${cid(sc,[...p,'item'])}" data-c="${J(sc,p,'item')}">${grouped(groupsOf(k).map(([g,l])=>[g,l.filter(x=>!no.has(x))]),i,placeName)}</select>`}</label>${k==='mod'?`<p class="care">${L('co.modnote')}</p>`:''}`};
const facUI=(sc,p,f)=>`<label>${L('co.faction')}<select id="${cid(sc,[...p,'faction'])}" data-c="${J(sc,[...p,'faction'],'s')}">${opt({'':L('co.zonefac'),...FN},plain([f||''])[0])}</select></label>`;

// What a Pandora box or a seer hut gives
const needsRmg=e=>{const c=Object.keys(e).filter(k=>k!=='rmg'),g=c.length===1&&(c[0]==='experience'||(c[0]==='resources'&&Object.keys(e.resources).join()==='gold'));return !g&&!e.rmg?.nativeCreatures&&(e.rmg?.value==null||e.rmg?.rarity==null)};
function giftText(e){if(e.rmg?.nativeCreatures)return L('gift.native');const s=L('word.sep'),l=[];if(e.experience)l.push(L('gift.experience')+' '+e.experience);for(const k in e.resources||{})l.push((RN[k]||k)+' '+e.resources[k]);for(const k of['creatures','artifacts','spells'])for(const x of e[k]||[])l.push(POOL[k]()[1](plain([x.type||x])[0])+(x.amount?' '+x.amount:''));for(const k in e.primarySkills||{})l.push(L('gift.'+k)+' '+e.primarySkills[k]);for(const k in e.secondarySkills||{})l.push(text('skill.',k));for(const k of['mana','morale','luck'])if(e[k])l.push(L('gift.'+k)+' '+e[k]);return e.rewardable?L('gift.advanced'):l.slice(0,4).join(s)+(l.length>4?'…':'')||L('word.none')}
function giftUI(sc,p,e){if(e.rewardable)return `<p class="dim">${L('gift.advanced')}</p>`;const r=e.rmg||{},nat=r.nativeCreatures,pool=k=>POOL[k]();
  const adder=k=>{const[G,name]=pool(k);return `<select id="${cid(sc,[...p,k,'add'])}" data-c="${J(sc,[...p,k],'push')}" aria-label="${L('gift.'+k)}">${grouped(G,'',name)}</select>`};
  const list=k=>`<div class="chips">${(e[k]||[]).map((x,i)=>`<button data-ca="${J(sc,[...p,k,i],'del')}" title="${L('word.delete')}">${esc(pool(k)[1](plain([x])[0]))} ✕</button>`).join('')}${adder(k)}</div>`;
  const body=`<div class="f"><label>${L('gift.mode')}<select id="${cid(sc,[...p,'mode'])}" data-c="${J(sc,p,'mode')}">${opt(words('gift',['fixed','native']),nat?'native':'fixed')}</select></label>${nat?`<label>${L('gift.level')}<select id="${cid(sc,[...p,'lv'])}" data-c="${J(sc,[...p,'rmg','nativeCreatures','level'],'pos')}">${opt({'':L('gift.anylevel'),...Object.fromEntries([1,2,3,4,5,6,7].map(n=>[n,n]))},nat.level||'')}</select></label>${nat.level?`<label>${L('gift.grade')}<select id="${cid(sc,[...p,'gr'])}" data-c="${J(sc,[...p,'rmg','nativeCreatures','kind'],'s')}">${opt({'':L('gift.both'),basic:L('gift.basic'),upgrade:L('gift.upgrade')},nat.kind||'')}</select></label>`:''}`:cnum(sc,[...p,'experience'],L('gift.experience'),e.experience)}</div>`+(nat?'':`
  <h3>${L('gift.resources')}</h3><div class="f four">${Object.keys(RES).map(k=>cnum(sc,[...p,'resources',k],RN[k],e.resources?.[k])).join('')}</div>
  <h3>${L('gift.creatures')}</h3>${(e.creatures||[]).map((c,i)=>`<div class="tr h"><select id="${cid(sc,[...p,'creatures',i,'type'])}" data-c="${J(sc,[...p,'creatures',i,'type'],'s')}" aria-label="${L('gift.creatures')}">${grouped(pool('creatures')[0],plain([c.type])[0],pool('creatures')[1])}</select><input type="number" min="1" id="${cid(sc,[...p,'creatures',i,'amount'])}" data-c="${J(sc,[...p,'creatures',i,'amount'],'n')}" value="${esc(c.amount)}" aria-label="${L('co.count')}"><button class="x" data-ca="${J(sc,[...p,'creatures',i],'del')}" title="${L('word.delete')}" aria-label="${L('word.delete')}">✕</button></div>`).join('')}${adder('creatures')}
  <h3>${L('gift.artifacts')}</h3>${list('artifacts')}<h3>${L('gift.spells')}</h3>${list('spells')}
  <h3>${L('gift.secondarySkills')}</h3>${Object.entries(e.secondarySkills||{}).map(([k,v])=>`<div class="tr h"><span>${esc(text('skill.',k))}</span><select id="${cid(sc,[...p,'secondarySkills',k])}" data-c="${J(sc,[...p,'secondarySkills',k],'s')}" aria-label="${esc(text('skill.',k))}">${opt(words('rank',['basic','advanced','expert']),v)}</select><button class="x" data-ca="${J(sc,[...p,'secondarySkills',k],'del')}" title="${L('word.delete')}" aria-label="${L('word.delete')}">✕</button></div>`).join('')}${adder('secondarySkills')}
  <h3>${L('gift.hero')}</h3><div class="f four">${['attack','defence','spellpower','knowledge'].map(k=>cnum(sc,[...p,'primarySkills',k],L('gift.'+k),e.primarySkills?.[k],'','i')).join('')}${['mana','morale','luck'].map(k=>cnum(sc,[...p,k],L('gift.'+k),e[k],'','i')).join('')}</div>`);
  return body+`<h3>${L('gift.odds')}</h3><div class="f">${rmgUI(sc,p,r)}</div>${needsRmg(e)?`<p class="warn">${L('gift.need')}</p>`:''}<h3>${L('gift.where')}</h3>${facs(sc,[...p,'rmg','zoneFactions'],r.zoneFactions)}`}

// requiredObjects and closeObjects as rows: [path inside the set, {count, guard, faction, config}]
function rowsOf(set){const R=[],row=(p,v)=>R.push([p,typeof v==='object'&&v?v:{count:v}]);for(const[t,v]of Object.entries(set||{}))if(typeof v!=='object'||!v||'count'in v||'config'in v)row([t],v);else for(const[s,w]of Object.entries(v))row([t,s],w);return R}
const isGift=v=>!!v.config,rowName=(p,v)=>isGift(v)?`${L(p[0]==='seerHut'?'co.hut':'co.box')} (${giftText(v.config)})`:placeName(p.join('/'));
const newer18=v=>flag('newer',v);
// Objects that are always placed: requiredObjects anywhere in the zone, closeObjects near its center. Boxes and huts have tabs of their own
const placed=(o,gift)=>SETNAMES.flatMap(name=>rowsOf(o[name]).filter(([q,v])=>gift?isGift(v)&&(q[0]==='seerHut')===(gift==='seerHut'):!isGift(v)).map(([q,v])=>[[name,...q],v]));
const amountUI=(sc,p,v)=>cnum(sc,p,L('co.count'),v.count,'','count')+cnum(sc,p,L('word.guard'),v.guard,L('co.byvalue'),'guard');
// The menu for how something appears. more: the choices before the two that all have
const placeUI=(sc,p,more={})=>`<div class="f pl"><label>${L('gift.place')}<select id="${cid(sc,[...p,'place'])}" data-c="${J(sc,p,'place')}">${opt({...more,requiredObjects:L('part.required'),closeObjects:L('gift.near')},p[0])}</select></label></div>`;
function setUI(sc){const rows=placed(coOf(sc)),used=rows.map(r=>r[0].slice(1).join('/')),first=PLACE.obj.find(x=>!used.includes(x)&&!WHOLE.has(x)&&!WET.has(x));
  return rows.map(([p,v],i)=>{const id=p.slice(1).join('/'),name=esc(placeName(id));return `<div class="box"><div class="bh"><b>#${i+1}</b><span>${p[0]==='closeObjects'||['lvl','scroll'].includes(kindOf(id))?newer18(name):name}</span>${cdel(sc,p)}</div>${placeUI(sc,p)}<div class="f">${pickPlace(sc,p,id,['obj','dwell','lvl','art','scroll'])}${amountUI(sc,p,v)}${/^randomDwellingLvl\//.test(id)?`<label>${L('co.faction')}<select id="${cid(sc,[...p,'fac'])}" data-c="${J(sc,p,'faction')}">${opt({'':L('co.zonefac'),...FN},plain([v.faction||''])[0])}</select></label>`:''}</div></div>`}).join('')+`<div class="row">${cadd(sc,['requiredObjects',...first.split('/')],L('co.addobj'),1)}</div>`}
// Boxes or huts: those of the random treasure (list), then the ones that are always placed. A menu moves one between the three
const giftKey=(sc,p)=>`co-${sc}-${p.join('/')}`;
function giftsUI(sc,list){const o=coOf(sc),hut=list==='seerHuts',rows=[...(o[list]||[]).map((e,i)=>[[list,i],null,e]),...placed(o,hut?'seerHut':'box').map(([p,v])=>[p,v,v.config])];
  return rows.map(([p,v,e],i)=>`<div class="box"><div class="bh"><b>#${i+1}</b><span>${L(hut?'co.hut':'co.box')}</span>${cdel(sc,p)}</div>${placeUI(sc,p,{[list]:L('gift.random')})}${v?`<div class="f">${amountUI(sc,p,v)}</div>`:''}${fold(giftKey(sc,p),L('gift.title'),'',()=>giftUI(sc,v?[...p,'config']:p,e))}</div>`).join('')+cadd(sc,[list],L(hut?'co.addhut':'co.addbox'),{experience:5000})}
// Moves an always placed object to the other set, or a box or hut to another of its three places. Returns the new path, or null when it is taken
function movePlace(o,p,to){const v=getAt(o,p);if(to===p[0])return p;
  if(!Array.isArray(o[p[0]])&&!v?.config){const t=p[1],cur=o[to]?.[t],q=[to,...p.slice(1)];if(cur!==undefined&&(p.length===2||typeof cur!=='object'||'count'in cur||p[2]in cur))return null;dropRow(o,p);setAt(o,q,v);return q}
  const pool=Array.isArray(o[p[0]]),hut=p[0]==='seerHuts'||p[1]==='seerHut',e=pool?v:v.config;if(pool)o[p[0]].splice(p[1],1);else dropRow(o,p);
  if(!SETNAMES.includes(to)){o[to]=[...(o[to]||[]),e];return[to,o[to].length-1]}
  const at=hut?[to,'seerHut']:[to];let n=1;while(getAt(o,[...at,(hut?'hut':'box')+n])!==undefined)n++;const q=[...at,(hut?'hut':'box')+n];setAt(o,q,pool?{count:1,config:e}:v);return q}

function bansUI(sc){const o=coOf(sc),cats=plain(o.bannedCategories),B=o.bannedObjects||{},old=Array.isArray(B),st=i=>{const[t,s]=i.split('/'),v=B[t];return typeof v==='boolean'?v:s?v?.[s]:undefined};
  const known=new Set([...PLACE.obj,...PLACE.dwell]),extra=old?[]:Object.entries(B).flatMap(([t,v])=>typeof v==='object'&&v?Object.keys(v).map(s=>t+'/'+s):[t]).filter(x=>!known.has(x)),key='co-'+sc;
  const chip=(i,at)=>{const v=st(i),c=v===true?'ban':v===false?'on':'',n=placeName(i);return `<button id="${cid(sc,['ban',at,i])}" class="${c}" data-ca="${J(sc,['bannedObjects',...i.split('/')],'ban')}" data-n="${esc((n+' '+human(i)+' '+i).toLowerCase())}" aria-pressed="${!!c}" title="${L('co.ban.'+(c||'normal'))}">${esc(n)}</button>`};
  const ruled=c=>cats.includes(c)||cats.includes('all'),n=[0,0],count=v=>{if(typeof v==='boolean')n[v?0:1]++;else if(v&&typeof v==='object')Object.values(v).forEach(count)};if(!old)count(B);
  return `${popUI('cat-'+sc,L('co.categories'),L('co.categories'),cats.includes('all')?L('cat.all'):cats.map(c=>L('cat.'+c)),()=>`<div class="chips ban">${['all',...CATS].map(c=>`<button id="${cid(sc,['cat',c])}" class="${ruled(c)?'ban':''}" data-ct="${J(sc,['bannedCategories'],c)}" aria-pressed="${ruled(c)}">${L('cat.'+c)}</button>`).join('')}</div>`,L('ban.nothing'),CATS.length)}
  ${old?`<p class="dim">${L('co.oldbans')}</p>`:popUI('obj-'+sc,L('co.objects'),L('co.objects'),n[0]||n[1]?L('co.count2',{b:n[0],e:n[1]}):'',()=>`<div class="chips ban key"><span class="dim">${L('co.cycle')+L('word.colon')}</span>${['ban','on','normal'].map(s=>`<b class="${s}">${L('co.st.'+s)}</b>`).join('')}</div>${finder(key,[...groupsOf('obj').map(g=>[...g,L('co.k.obj')]),...groupsOf('dwell').map(g=>[...g,L('co.k.dwell')]),...(extra.length?[[L('ban.g.other'),extra,L('ban.g.other')]]:[])],i=>st(i)!==undefined&&!(i.includes('/')&&typeof B[i.split('/')[0]]==='boolean'),chip,`data-ca="${J(sc,['bannedObjects'],'del')}"`)}`,L('ban.nothing'))}`}
const banCount=sc=>{const o=coOf(sc),B=o.bannedObjects;return plain(o.bannedCategories).length+(Array.isArray(B)?B.length:Object.values(B||{}).reduce((n,v)=>n+(typeof v==='object'&&v?Object.keys(v).length:1),0))};
function coUI(sc){const o=coOf(sc),key=k=>`co-${sc}-${k}`,len=k=>o[k]?.length||0,box=(name,i,head,body)=>`<div class="box"><div class="bh"><b>#${i+1}</b><span>${esc(head)}</span>${cdel(sc,[name,i])}</div>${body}</div>`;
  const all=sc==='T'?newer18:t=>t; // VCMI 1.7.5 reads none of the whole-template settings
  const P={bans:[all(L('co.bans')),banCount(sc),()=>bansUI(sc)],
    common:[all(L('part.common')),len('commonObjects'),()=>(o.commonObjects||[]).map((e,i)=>{const p=['commonObjects',i],id=plain([e.type])[0]+(e.subtype?'/'+e.subtype:''),d=DEF[id]||[];return box('commonObjects',i,placeName(id),`<div class="f">${pickPlace(sc,p,id,['obj','dwell','lvl'])}${e.type==='randomDwellingLvl'?facUI(sc,p,e.faction):''}${rmgUI(sc,p,e.rmg,d,e.type!=='randomDwellingLvl')}</div>`)}).join('')+cadd(sc,['commonObjects'],L('co.addobj'),{type:'dragonUtopia',rmg:{value:DEF.dragonUtopia[0],rarity:DEF.dragonUtopia[1],zoneLimit:1}})],
    required:[all(L('part.required')),placed(o).length,()=>setUI(sc)],
    scrolls:[newer18(L('part.scrolls')),len('spellScrolls'),()=>(o.spellScrolls||[]).map((e,i)=>box('spellScrolls',i,text('spell.',plain([e.spell])[0]),`<div class="f"><label>${L('co.spell')}<select id="${cid(sc,['spellScrolls',i,'spell'])}" data-c="${J(sc,['spellScrolls',i,'spell'],'s')}">${grouped(POOL.spells()[0],plain([e.spell])[0],POOL.spells()[1])}</select></label>${rmgUI(sc,['spellScrolls',i],e.rmg,[0,30])}</div>`)).join('')+cadd(sc,['spellScrolls'],L('co.addscroll'),{spell:'townPortal'})],
    boxes:[newer18(L('part.boxes')),len('pandoraBoxes')+placed(o,'box').length,()=>giftsUI(sc,'pandoraBoxes')],
    huts:[newer18(L('part.huts')),len('seerHuts')+placed(o,'seerHut').length,()=>giftsUI(sc,'seerHuts')]};
  const TIP={bans:'co.banstip',scrolls:'part.scrolltip'},on=P[S.part]?S.part:'bans';
  return `<div class="t3" role="tablist">${Object.entries(P).map(([k,[t,n]])=>`<button role="tab" id="part-${k}" data-part="${k}"${TIP[k]?' '+tipOf(L(TIP[k])):''} aria-selected="${k===on}">${t}${n?`<small>${n}</small>`:''}</button>`).join('')}</div>${P[on][2]()}`}

// Moves or changes a row of requiredObjects / closeObjects or an entry of commonObjects to another object
function replace(o,p,id){const[t,...r]=id.split('/'),s=r.join('/');if(p[0]==='commonObjects'){const e=getAt(o,p),was=DEF[plain([e.type])[0]+(e.subtype?'/'+e.subtype:'')]||[],now=DEF[id]||[];
    // Numbers that were the defaults of the old object become those of the new one
    ['value','rarity'].forEach((k,i)=>{if(e.rmg?.[k]!==undefined&&e.rmg[k]===was[i]){if(now[i])e.rmg[k]=now[i];else delete e.rmg[k]}});e.type=t;if(s)e.subtype=s;else delete e.subtype;if(t!=='randomDwellingLvl')delete e.faction;return true}
  const q=s?[p[0],t,s]:[p[0],t],v=getAt(o,p),set=o[p[0]];if(q.join('/')===p.join('/'))return false;const cur=set[t];if(cur!==undefined&&!(p[1]===t&&(p.length===2||typeof cur==='object'&&Object.keys(cur).length===1))&&(!s||typeof cur!=='object'||'count'in cur||'config'in cur||s in cur)){say(L('co.exists'));return null}
  const keep=typeof v==='object'?{...v}:v;if(t!=='randomDwellingLvl'&&typeof keep==='object')delete keep.faction;dropRow(o,p);setAt(o,q,tidy(keep));return true}
// An amount for every subtype of an object, not one per subtype
const whole=v=>typeof v==='number'||!!v&&'count'in v;
const tidy=v=>typeof v==='object'&&v&&Object.keys(v).join()==='count'?v.count:v;
function dropRow(o,p){setAt(o,p);if(p.length===3&&!Object.keys(getAt(o,p.slice(0,-1))||{}).length)setAt(o,p.slice(0,-1))}
// VCMI stores a frequency in 16 bits, and a zone has no room for hundreds of the same object
const CAP={rarity:65535,zoneLimit:9999,count:99,amount:9999};
function coChange(e){const t=e.target;if(!t.dataset?.c)return false;const[sc,p,ty]=JSON.parse(t.dataset.c),v=t.value;let bad='';
  if(ty==='place'){let q;editCo(sc,o=>{q=movePlace(o,p,v);if(q&&open.delete(giftKey(sc,p)))open.add(giftKey(sc,q));return !!q});if(q)$(cid(sc,[...q,ty]))?.focus();else{panel();say(L('co.exists'))}return true}
  if(ty==='kind'){const e=p[0]==='commonObjects'?getAt(coOf(sc),p):null,was=e?plain([e.type])[0]+(e.subtype?'/'+e.subtype:''):p.slice(1).join('/'),asked=askId===askKey(sc,p);
    if(v==='mod'){askId=askKey(sc,p);panel();$(cid(sc,[...p,'item']))?.focus();return true}
    askId='';if(asked&&v===kindOf(was)){panel();return true}}
  const top=CAP[ty==='count'?'count':p.at(-1)]||(ty==='i'?999:9999999),raw=v.trim()===''||!Number.isFinite(+v)?undefined:Math.round(+v),n=raw===undefined?raw:Math.max(-top,Math.min(top,raw)),least=ty==='count'?0:ty==='n'&&p.at(-1)==='amount'?1:undefined;
  if(least!==undefined&&!(n>=least)){panel();say(L('num.need',{n:least}));return true}
  if(ty==='item'&&v.trim()&&!PLACE.obj.concat(PLACE.dwell).includes(v.trim())&&!/^(?=.*:)[\w.-]+(:[\w.-]+)?(\/[\w.-]+(:[\w.-]+)?)?$/.test(v.trim())&&kindOf(v.trim())==='mod'){panel();say(L('co.badid'));return true}
  editCo(sc,o=>{
    if(ty==='n')setAt(o,p,n===undefined?undefined:Math.max(0,n));else if(ty==='i')setAt(o,p,n||undefined);else if(ty==='s')setAt(o,p,v||undefined);
    else if(ty==='pos'){setAt(o,p,n||undefined);if(!n)setAt(o,[...p.slice(0,-1),'kind'])}
    else if(['count','guard','faction'].includes(ty)){const w=getAt(o,p),x=typeof w==='object'?{...w}:{count:w};if(ty==='faction'){if(v)x.faction=v;else delete x.faction}else if(ty==='count')x.count=n;else if(n===undefined)delete x.guard;else x.guard=Math.max(0,n);setAt(o,p,tidy(x))}
    else if(ty==='kind'||ty==='item'){let id=v.trim();if(ty==='kind'){const used=p[0]==='commonObjects'?[]:rowsOf(o[p[0]]).map(r=>r[0].join('/'));id=PLACE[v].find(x=>!used.includes(x)&&!WHOLE.has(x)&&!barred(p[0]).has(x)&&!(x.includes('/')&&whole(o[p[0]][x.split('/')[0]])))}if(!id){bad='co.needid';return false}const r=replace(o,p,id);if(r===null)bad='co.exists';else askId='';return !!r}
    else if(ty==='push'){if(!v)return false;const k=p.at(-1);if(k==='secondarySkills')setAt(o,[...p,v],'basic');else{const l=getAt(o,p)||[];if(k!=='creatures'&&plain(l).includes(v))return false;setAt(o,p,[...l,k==='creatures'?{type:v,amount:1}:v])}}
    else if(ty==='mode'){const x=getAt(o,p),{value,rarity,nativeCreatures,...r}=x.rmg||{};setAt(o,p,v==='native'?{rmg:{...r,nativeCreatures:{level:1}}}:{experience:5000,...(Object.keys(r).length?{rmg:r}:{})})}});
  if(bad){panel();say(L(bad))}else if(raw!==n&&!['s','item','kind','faction','push','mode'].includes(ty))say(L('num.top',{n}));return true}
// "all" stands for every category, and a type without a subtype for all its subtypes. Changing one entry of such a set writes out the rest,
// and a set that is complete again becomes one entry.
const CATS=['creatureBank','bonus','dwelling','resource','resourceGenerator','spellScroll','randomArtifact','pandorasBox','questArtifact','seerHut','other'];
function flipCategory(l,v){const all=l.includes('all');if(v==='all')return all?[]:['all'];const was=all?CATS:l,n=was.includes(v)?was.filter(x=>x!==v):[...was,v];return CATS.every(c=>n.includes(c))?['all']:n}
function flipObject(b,t,s){const kin=[...PLACE.obj,...PLACE.dwell].filter(x=>x.startsWith(t+'/')).map(x=>x.slice(t.length+1)),v=b[t],was=typeof v==='boolean'?v:s?v?.[s]:undefined,next=was===undefined?true:was?false:undefined;
  if(!s){if(next===undefined)delete b[t];else b[t]=next;return}
  const set=b[t]=typeof v==='boolean'?Object.fromEntries(kin.map(k=>[k,v])):{...v};if(next===undefined)delete set[s];else set[s]=next;
  if(!Object.keys(set).length)delete b[t];else if(next!==undefined&&WHOLE.has(t)&&kin.every(k=>set[k]===next)&&Object.values(set).every(x=>x===next))b[t]=next}
function coClick(d){if(d.ct){const[sc,p,v]=JSON.parse(d.ct);if(p[0]==='bannedCategories'){editCo(sc,o=>{o.bannedCategories=flipCategory(plain(o.bannedCategories),v)});return true}editCo(sc,o=>{const l=getAt(o,p)||[],on=plain(l).includes(v),n=on?l.filter(x=>plain([x])[0]!==v):[...l,v];setAt(o,p,n.length?n:undefined)});return true}
  if(!d.ca)return false;const[sc,p,op,v]=JSON.parse(d.ca);askId='';
  editCo(sc,o=>{if(op==='add'){if(SETNAMES.includes(p[0]))setAt(o,p,v);else setAt(o,p,[...(getAt(o,p)||[]),v])}
    else if(op==='del'){if(typeof p.at(-1)==='number'){const l=getAt(o,p.slice(0,-1));l.splice(p.at(-1),1);if(!l.length)setAt(o,p.slice(0,-1))}else if(SETNAMES.includes(p[0])&&p.length<4)dropRow(o,p);else setAt(o,p)}
    else flipObject(o[p[0]]??={},p[1],p[2])});return true}
