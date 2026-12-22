// Writes a template as a table for the original game's generator: HotA .h3t (1.7 layout, 138 columns) or rmg.txt (85 columns).
// Both are tab-separated text with three header rows; row n of a template holds its zone n and its connection n.
const H3={towns:['castle','rampart','tower','inferno','necropolis','dungeon','stronghold','fortress','conflux','cove','factory'],terrains:['dirt','sand','grass','snow','swamp','rough','subterra','lava'],mines:['wood','mercury','ore','sulfur','crystal','gems','gold'],types:['playerStart','cpuStart','treasure','junction'],mon:{none:'none',weak:'weak',normal:'avg',strong:'strong'},moods:['compliant','friendly','aggressive','hostile','savage']};
const cap=s=>s[0].toUpperCase()+s.slice(1);
// Groups of columns: [section, [subsection, [column, ...]], ...]
function h3cols(hota){const t=H3.towns.map(cap),mines=['Wood','Mercury','Ore','Sulfur','Crystal','Gems','Gold'],terr=['Dirt','Sand','Grass','Snow','Swamp','Rough','Cave','Lava'],pos=['Minimum human positions','Maximum human positions','Minimum total positions','Maximum total positions'],own=['Minimum towns','Minimum castles','Town Density','Castle Density'],tier=['Low','High','Density'];
  const zone=[['',['Id']],['Type',['human start','computer start','Treasure','Junction']],['',['Base Size']],['Restrictions',pos],['Player towns',['Ownership',...own]],['Neutral towns',own],['',['Towns are of same type']],['Town types',hota?t:[...t.slice(0,8),'Elemental']],['Minimum mines',mines],['Mine Density',mines],['Terrain',['Match to town',...terr,...(hota?['Highlands','Wasteland']:[])]],['Monsters',/* the last SoD column, Forge, is what became Conflux */['Strength','Match to town','Neutral',...(hota?t:[...t.slice(0,8),'Forge'])]],['Treasure',[...tier,...tier,...tier]]];
  if(!hota)return[['Map',['',['Name','Minimum Size','Maximum Size']]],['Zone',...zone],['Connections',['Zones',['Zone 1','Zone 2','Value','Wide','Border Guard']],['Restrictions',pos]]];
  return[['Pack',['Field count',['Town','Terrain','Zone type','Pack new','Map new','Zone new','Connection new']],['Options',['Name','Description','Town selection','Heroes','Mirror','Tags','Max Battle Rounds','Forbid Hiring Heroes']]],
    ['Map',['',['Name','Minimum Size','Maximum Size','Artifacts','Combo Arts','Spells','Secondary skills','Objects','Rock blocks','Zone sparseness','Special weeks disabled','Spell Research','Anarchy']]],
    ['Zone',...zone,['Options',['Placement','Objects','Minimum objects','Image settings','Force neutral creatures','Allow non-coherent road','Zone repulsion','Town Hint','Monsters disposition (standard)','Monsters disposition (custom)','Monsters joining percentage','Monsters join only for money','Minimum airship shipyards','Airship shipyard Density','Terrain Hint','Allowed Factions','Faction Hint','Max block value']]],
    ['Connections',['Zones',['Zone 1','Zone 2']],['Options',['Value','Wide','Border Guard','Road','Type','Fictive','Portal repulsion']],['Restrictions',pos]]]}
function h3head(hota){const rows=[[],[],[]],at={};let n=0;for(const[sec,...groups]of h3cols(hota)){rows[0][n]=sec;for(const[sub,cols]of groups){if(sub)rows[1][n]=sub;at[sec+'/'+(sub||cols[0])]??=n;for(const c of cols)rows[2][n++]=c}}return{rows,at,n}}
const h3cell=v=>{const s=v==null?'':String(v);return/["\t\r\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
const bare=x=>String(x).split(':').pop();

// Returns {text, lost}: the file, and keys (conv.* texts) of the settings that it cannot hold
function toH3(T,title,kind,ids){const hota=kind==='h3t',lost=new Set(),{rows,at,n}=h3head(hota),x=v=>v?'x':'',has=o=>!!o&&Object.keys(o).length>0;
  const ascii=s=>{const a=String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\x20-\x7e\n]/g,'').trim();if(a!==String(s||'').trim())lost.add('text');return a};
  const name=ascii(T.name||title).replace(/\s+/g,' ')||'Template';
  const range=(s,d)=>{const m=String(s||'').match(/\d+/g);if(!m)return d;if(/,/.test(s))lost.add('players');return[Math.min(...m),Math.max(...m)]};
  // VCMI's "humans" counts the computer-only players that come on top of "players"
  const people=range(T.players,[2,8]),extra=T.humans?range(T.humans):[0,0],pos=[1,Math.min(8,people[1]),Math.max(2,Math.min(8,people[0])),Math.max(2,Math.min(8,people[1]+extra[1]))];
  const area=s=>{const p=parseSize(s);return p?(p.n/36)**2*p.l:''},sizes=[area(T.minSize)||1,area(T.maxSize)||32];
  if(!hota&&sizes[1]>32){lost.add('size');sizes[1]=32;sizes[0]=Math.min(32,sizes[0])}
  // Bans and permissions as "-3 +7", by the number of the hero, artifact, spell or skill
  const bans=(list,off,on)=>[[off,'-'],[on,'+']].flatMap(([k,s])=>plain(T[k]).map(i=>{const v=ids[list].indexOf(i);if(v<0)lost.add('mods');return v<0?'':s+v})).filter(Boolean).join(' ');
  const B={heroes:bans('heroes','bannedHeroes','enabledHeroes'),artifacts:bans('artifacts','bannedArtifacts','enabledArtifacts'),spells:bans('spells','bannedSpells','enabledSpells'),skills:bans('skills','bannedSkills','enabledSkills')};
  if(!hota&&Object.values(B).some(Boolean))lost.add('bans');if(!hota&&T.description)lost.add('desc');
  const {combat,...rest}=T.settings||{},rounds=combat?.maxRounds;if(has(rest)||Object.keys(combat||{}).some(k=>k!=='maxRounds')||(!hota&&rounds))lost.add('settings');
  if(has(T.customObjects))lost.add('objects');if(T.penroseTileScale!=null||T.townsIgnoreGuards)lost.add('layout');
  const water=T.allowedWaterContent;if(water&&['none','normal','islands'].some(w=>!plain(water).includes(w)))lost.add('water');
  const Z=resolve(T).sort((a,b)=>a.id-b.id||0),no=Object.fromEntries(Z.map((z,i)=>[z.id,i+1])),base=H3.towns.slice(0,9),known=hota?H3.towns:base;
  const pick=(all,a,b)=>{for(const v of[...a,...b])if(!all.includes(bare(v)))lost.add('mods');return choices(all.filter(v=>!['cove','factory'].includes(v)||a.some(q=>bare(q)===v)),a.map(bare),b.map(bare))};
  const zones=Z.map(z=>{const r=Array(n).fill(''),raw=T.zones[z.id],put=(k,...v)=>v.forEach((q,i)=>r[at['Zone/'+k]+i]=q);
    put('Id',no[z.id]);if(!H3.types.includes(z.type))lost.add('type');put('Type',...H3.types.map(t=>x(t===(H3.types.includes(z.type)?z.type:'treasure'))));put('Base Size',z.size);put('Restrictions',...pos);
    const tw=o=>['towns','castles','townDensity','castleDensity'].map(k=>+o[k]||'');put('Player towns',z.owner||'',...tw(z.pt));put('Neutral towns',...tw(z.nt));
    const src=T.zones[rootOf(T.zones,z.id,'townsLikeZone')],T0=pick(known,z.ta,z.tb);put('Towns are of same type',x(raw.townsAreSameType));// Without towns, an empty list lets the terrain decide the zone's faction, as in the original templates
    const towns=[...tw(z.pt),...tw(z.nt)].some(Boolean);if(towns||z.ta.length||z.tb.length)put('Town types',...known.map(t=>x(T0.includes(t))));
    if((src.townHints||[]).some(has)||has(src.townTypesLikeZone))lost.add('hints');if(src.townsIgnoreGuards)lost.add('layout');
    put('Minimum mines',...H3.mines.map(m=>+z.mines[m]||''));
    const terr=pick(H3.terrains,z.terr,z.ban);put('Terrain',x(z.match&&towns),...H3.terrains.map(t=>x((!(z.match&&towns)||z.terr.length||z.ban.length)&&terr.includes(t))));
    const who=pick(['neutral',...known],z.ma,z.mb);put('Monsters',H3.mon[z.mon]||'avg','',x(who.includes('neutral')),...known.map(t=>x(who.includes(t))));
    if(z.treasure.length>3)lost.add('treasure');put('Treasure',...z.treasure.slice(0,3).flatMap(t=>[+t.min||0,+t.max||0,+t.density||0]));
    const co=T.zones[rootOf(T.zones,z.id,'customObjectsLikeZone')].customObjects;if(has(co))lost.add('objects');
    const j={...T.monsterJoining,...raw.monsterJoining};
    if(hota){if(j.character==='custom'||(j.joiningPercentage!=null&&![25,50,75,100].includes(+j.joiningPercentage)))lost.add('mood');const o=at['Zone/Options'];r[o]={surface:'ground',underground:'underground'}[z.forced]||'';r[o+8]=j.character==='custom'?((+j.aggression||5)<4?1:(+j.aggression||5)<8?2:3):H3.moods.includes(j.character)?H3.moods.indexOf(j.character):3;
      r[o+10]=j.joiningPercentage==null?1:Math.min(3,Math.max(0,Math.round(j.joiningPercentage/25)-1));r[o+11]=x(j.joinOnlyForMoney??true)}
    else{if(has(j))lost.add('mood');if(z.forced!=='automatic')lost.add('level')}
    return r});
  const conns=(T.connections||[]).filter(c=>no[c.a]&&no[c.b]).flatMap(c=>{const t=c.type||'guarded',r=Array(n).fill(''),o=at['Connections/Zones'];
    if(t==='repulsive'||(!hota&&t==='fictive')){lost.add('pull');return[]}if(t==='oneWay')lost.add(hota?'oneway':'onelink');if(!hota&&t==='forcePortal')lost.add('portal');if(!hota&&c.road!=null&&c.road!=='random')lost.add('road');
    [no[c.a],no[c.b],+c.guard||0,x(t==='wide'),''].forEach((v,i)=>r[o+i]=v);if(hota){r[o+5]={true:'+',false:'-'}[c.road]||'';r[o+6]=['forcePortal','oneWay'].includes(t)?'teleport':'';r[o+7]=x(t==='fictive')}
    pos.forEach((v,i)=>r[at['Connections/Restrictions']+i]=v);return[r]});
  const body=Array.from({length:Math.max(zones.length,conns.length,1)},(_,i)=>{const z=zones[i]||Array(n).fill(''),c=conns[i]||[],o=at['Connections/Zones'];return z.map((v,k)=>k>=o?c[k]??'':v)});
  const m=at['Map/Name'];[name,...sizes].forEach((v,i)=>body[0][m+i]=v);
  if(hota){[11,10,4,8,10,18,4,name,ascii(T.description),'',B.heroes,'','',rounds>0?rounds:''].forEach((v,i)=>body[0][i]=v);[B.artifacts,'',B.spells,B.skills].forEach((v,i)=>body[0][m+3+i]=v)}
  const line=r=>Array.from({length:n},(_,i)=>h3cell(r[i])).join('\t')+'\r\n';
  return{text:[...rows,...body].map(line).join(''),lost:[...lost],name}}
if(typeof module!=='undefined'){var{parseSize,plain,resolve,rootOf,choices}=require('./core.js');module.exports={toH3,h3head}}
