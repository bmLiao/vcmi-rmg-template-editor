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

// Returns {text, lost, foreign}: the file, keys (conv.* texts) of the settings that it cannot hold, and whether the name or description has letters that the game may not show.
// Both are written as they were typed, in any language.
function toH3(T,title,kind,ids){const hota=kind==='h3t',lost=new Set(),{rows,at,n}=h3head(hota),x=v=>v?'x':'',has=o=>!!o&&Object.keys(o).length>0;
  const line1=s=>String(s||'').replace(/\s+/g,' ').trim(),name=line1(T.name)||line1(title)||'Template',about=hota?String(T.description||'').trim():'';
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
  const pick=(all,a,b)=>{for(const v of[...a,...b])if(!all.includes(bare(v)))lost.add('mods');return choices(all.filter(v=>!['cove','factory','highlands','wasteland'].includes(v)||a.some(q=>bare(q)===v)),a.map(bare),b.map(bare))};
  const zones=Z.map(z=>{const r=Array(n).fill(''),raw=T.zones[z.id],put=(k,...v)=>v.forEach((q,i)=>r[at['Zone/'+k]+i]=q);
    put('Id',no[z.id]);if(!H3.types.includes(z.type))lost.add('type');put('Type',...H3.types.map(t=>x(t===(H3.types.includes(z.type)?z.type:'treasure'))));put('Base Size',z.size);put('Restrictions',...pos);
    const tw=o=>['towns','castles','townDensity','castleDensity'].map(k=>+o[k]||'');put('Player towns',z.owner||'',...tw(z.pt));put('Neutral towns',...tw(z.nt));
    const src=T.zones[rootOf(T.zones,z.id,'townsLikeZone')],T0=pick(known,z.ta,z.tb);put('Towns are of same type',x(raw.townsAreSameType));// Without towns, an empty list lets the terrain decide the zone's faction, as in the original templates
    const towns=[...tw(z.pt),...tw(z.nt)].some(Boolean);if(towns||z.ta.length||z.tb.length)put('Town types',...known.map(t=>x(T0.includes(t))));
    if((src.townHints||[]).some(has)||[src.playerTowns,src.neutralTowns].some(o=>['townTypesLikeZone','townTypesNotLikeZone','townTypesRelatedToZoneTerrain'].some(k=>o?.[k]!=null)))lost.add('hints');if(src.townsIgnoreGuards)lost.add('layout');
    put('Minimum mines',...H3.mines.map(m=>+z.mines[m]||''));
    const lands=hota?[...H3.terrains,'highlands','wasteland']:H3.terrains,terr=pick(lands,z.terr,z.ban);put('Terrain',x(z.match&&towns),...lands.map(t=>x((!(z.match&&towns)||z.terr.length||z.ban.length)&&terr.includes(t))));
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
  if(hota){[11,10,4,8,10,18,4,name,about,'',B.heroes,'','',rounds>0?rounds:''].forEach((v,i)=>body[0][i]=v);[B.artifacts,'',B.spells,B.skills].forEach((v,i)=>body[0][m+3+i]=v)}
  const line=r=>Array.from({length:n},(_,i)=>h3cell(r[i])).join('\t')+'\r\n';
  return{text:[...rows,...body].map(line).join(''),lost:[...lost],name,foreign:/[^\x20-\x7e\s]/.test(name+about)}}
// Reads a table of the original game, rmg.txt or .h3t. One file can hold several templates: each starts on the row with its name.
// Columns are found by their three header rows, because HotA adds columns with every version and other tools add empty ones.
function h3rows(s){const rows=[[]],rest=/[^\t\n]*/y;s=s.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');let i=0;
  while(i<s.length){let v='';if(s[i]==='"'){let j=i+1;while(j<s.length&&(s[j]!=='"'||s[j+1]==='"'))j+=s[j]==='"'?2:1;v=s.slice(i+1,j).replace(/""/g,'"');i=j+1}
    rest.lastIndex=i;v+=rest.exec(s)[0];i=rest.lastIndex;rows.at(-1).push(v);if(s[i]==='\n')rows.push([]);i++}
  return rows}
const H3MODS={cove:'hota.cove:cove',factory:'hota.factory:factory',highlands:'hota.highlandsterrain:highlands',wasteland:'hota.wastelandterrain:wasteland'};
// Returns [{name, T, lost}]; lost has keys of what VCMI's format cannot hold: conv.* texts, and the ones that only scripts/compare-formats.js names
function fromH3(text,ids){const [r0=[],r1=[],r2=[],...rows]=h3rows(text),cols={};let sec='',sub='';
  r2.forEach((c,i)=>{if(r0[i]?.trim()){sec=r0[i].trim();sub=''}if(r1[i]?.trim())sub=r1[i].trim();if(c.trim())(cols[`${sec}/${sub}/${c.trim()}`.toLowerCase()]??=[]).push(i)});
  const col=(...keys)=>keys.map(k=>cols[k.toLowerCase()]).find(Boolean)||[],cell=(r,...keys)=>(r[col(...keys)[0]]||'').trim(),num=(r,...keys)=>{const s=cell(r,...keys);if(s&&!(+s>=0))flag(r,'num',keys.find(k=>cols[k.toLowerCase()]),s);return Math.max(0,parseFloat(s)||0)},on=(r,...keys)=>cell(r,...keys)!=='';
  if(!col('Zone//Id').length||!col('Map//Name').length||!col('Connections/Zones/Zone 1').length)throw Error('not a template table');
  // What is wrong in the table itself: row as a spreadsheet counts it, kind num, zone or dup, column and the text in it
  let bad;const flag=(r,kind,key,was)=>{const col=key.split('/').slice(1).filter(Boolean).join(' / ');const row=rows.indexOf(r)+4;bad?.set(row+col,{row,kind,col,was,now:Math.max(col.endsWith('Base Size')?1:0,parseFloat(was)||0)})};
  const under=p=>Object.keys(cols).filter(k=>k.startsWith(p.toLowerCase())).map(k=>k.slice(p.length));
  const maps=[];for(const r of rows){if(cell(r,'Map//Name'))maps.push([]);maps.at(-1)?.push(r)}
  const pack=rows[0]||[],AREA=Object.entries(SIZES).flatMap(([k,n])=>[[(n/36)**2,k],[(n/36)**2*2,k+'+u']]).sort((a,b)=>a[0]-b[0]);
  const RULE=['minimum human positions','maximum human positions','minimum total positions','maximum total positions'];
  return maps.map(m=>{bad=new Map();const lost=new Set(),head=m[0],zr=m.filter(r=>num(r,'Zone//Id')),T={},desc=cell(pack,'Pack/Options/Description');
    if(desc)T.description=desc.replace(/\r/g,'');
    const lo=num(head,'Map//Minimum Size')||1,hi=num(head,'Map//Maximum Size')||32;
    T.minSize=(AREA.find(a=>a[0]>=lo)||AREA.at(-1))[1];T.maxSize=(AREA.findLast(a=>a[0]<=hi)||AREA[0])[1];
    const rules=(list,at)=>{const l=list.map(r=>RULE.map(k=>num(r,`${at}/Restrictions/${k}`)));if(new Set(l.map(String)).size>1)lost.add('counts');return l};
    // Zones for people limit how many can play; the rest of the total are computer players, which VCMI adds with "humans"
    const zl=rules(zr,'Zone'),max=k=>Math.max(...zl.map(a=>a[k]).filter(Boolean),0),low=Math.min(...zl.map(a=>a[2]).filter(Boolean),8),seats=k=>zr.filter(r=>on(r,'Zone/Type/'+k)).length;
    const total=Math.min(max(3)||8,seats('human start')+seats('computer start')||8),men=Math.max(1,Math.min(max(1)||8,seats('human start')||8,total)),span=(a,b)=>a<b?`${a}-${b}`:String(b);
    T.players=span(low,men);if(total>men)T.humans=span(Math.max(0,low-men),total-men);
    const bans=(list,off,yes,...at)=>{const got={'-':[],'+':[]};for(const[,s,n]of(cell(...at).matchAll(/([+-])(\d+)/g))){const id=ids[list][n];if(id)got[s].push(id);else lost.add('mods')}if(got['-'].length)T[off]=got['-'];if(got['+'].length)T[yes]=got['+']};
    bans('heroes','bannedHeroes','enabledHeroes',pack,'Pack/Options/Heroes');bans('artifacts','bannedArtifacts','enabledArtifacts',head,'Map//Artifacts');bans('spells','bannedSpells','enabledSpells',head,'Map//Spells');bans('skills','bannedSkills','enabledSkills',head,'Map//Secondary skills');
    const rounds=num(pack,'Pack/Options/Max Battle Rounds');if(rounds)T.settings={combat:{maxRounds:rounds}};
    if(on(pack,'Pack/Options/Mirror')||on(pack,'Pack/Options/Forbid Hiring Heroes')||['Combo Arts','Special weeks disabled','Spell Research','Anarchy'].some(k=>on(head,'Map//'+k)))lost.add('settings');
    if(on(head,'Map//Objects')||zr.some(r=>on(r,'Zone/Options/Objects')))lost.add('objects');
    if(['Rock blocks','Zone sparseness'].some(k=>on(head,'Map//'+k)))lost.add('layout');
    T.zones={};
    for(const r of zr){if(T.zones[num(r,'Zone//Id')])flag(r,'dup','Zone//Id',cell(r,'Zone//Id'));const z=T.zones[num(r,'Zone//Id')]={},is=k=>on(r,'Zone/'+k);
      z.type=[['human start','playerStart'],['computer start','cpuStart'],['junction','junction']].find(([k])=>is('Type/'+k))?.[1]||'treasure';
      z.size=Math.max(1,num(r,'Zone/Type/Base Size','Zone//Base Size'));
      const towns=k=>{const o={};for(const[a,b]of[['towns','Minimum towns'],['castles','Minimum castles'],['townDensity','Town Density'],['castleDensity','Castle Density']]){const n=num(r,`Zone/${k}/${b}`);if(n)o[a]=n}return Object.keys(o).length?o:null};
      const own=num(r,'Zone/Player towns/Ownership'),pt=towns('Player towns'),nt=towns('Neutral towns');
      if(/Start$/.test(z.type)){if(own)z.owner=own}else if(own)lost.add('owner');
      if(pt)z.playerTowns=pt;if(nt)z.neutralTowns=nt;if(is('Neutral towns/Towns are of same type'))z.townsAreSameType=true;
      // A list with everything in it, or nothing, sets no limit
      const names=(at,skip=[])=>{const all=under(`Zone/${at}/`).filter(k=>!skip.includes(k)),l=all.filter(k=>is(`${at}/${k}`)),out=[];if(!l.length||l.length===all.length)return null;
        for(const k of l){const n={elemental:'conflux',forge:'conflux',cave:'subterra'}[k]||k;if(H3.towns.slice(0,9).includes(n)||H3.terrains.includes(n)||n==='neutral')out.push(n);else if(H3MODS[n])out.push(H3MODS[n]);else lost.add('mods')}return out.length?out:null};
      const tl=names('Town types');if(tl&&(pt||nt))z.allowedTowns=tl;
      // Without the check mark, a zone with towns takes the terrain of the list instead of the one of its town
      const el=names('Terrain',['match to town']),match=is('Terrain/Match to town');if(!match)z.matchTerrainToTown=false;if(el)z.terrainTypes=el;
      const mon=cell(r,'Zone/Monsters/Strength').toLowerCase();if(['none','weak','strong'].includes(mon))z.monsters=mon;
      // rmg.txt files never check Forge, the column that became Conflux
      const forge=under('Zone/Monsters/').includes('forge')&&!is('Monsters/Forge')?['forge']:[],ml=names('Monsters',['strength','match to town',...forge]);if(ml)z.allowedMonsters=ml;
      if(is('Monsters/Match to town')||is('Options/Force neutral creatures'))lost.add('monsters');
      const mines={};for(const k of H3.mines){const n=num(r,'Zone/Minimum mines/'+k);if(n)mines[k]=n;if(is('Mine Density/'+k)&&num(r,'Zone/Mine Density/'+k))lost.add('mines')}if(Object.keys(mines).length)z.mines=mines;
      const tier=['Low','High','Density'].map(k=>col('Zone/Treasure/'+k)),tr=(tier.forEach((l,n)=>l.forEach(i=>{const s=(r[i]||'').trim();if(s&&!(+s>=0))flag(r,'num','Zone/Treasure/'+['Low','High','Density'][n],s)})),tier[0]).map((_,i)=>tier.map(c=>Math.max(0,parseFloat(r[c[i]])||0))).filter(([,b,d])=>b&&d).map(([min,max,density])=>({min,max,density}));if(tr.length)z.treasure=tr;
      const level={ground:'surface',underground:'underground'}[cell(r,'Zone/Options/Placement').toLowerCase()];if(level)z.forcedLevel=level;
      // 3, 1 and checked are the values HotA fills in by itself
      const o='Zone/Options/',mood=cell(r,o+'Monsters disposition (standard)'),part=cell(r,o+'Monsters joining percentage');
      if((mood&&mood!=='3')||(part&&part!=='1')||(mood&&!on(r,o+'Monsters join only for money'))){const j=z.monsterJoining={character:H3.moods[mood||3]||'custom'};if(j.character==='custom')j.aggression=Math.min(10,Math.max(1,num(r,o+'Monsters disposition (custom)')||5));j.joiningPercentage=[25,50,75,100][part||1]||50;j.joinOnlyForMoney=on(r,o+'Monsters join only for money')}
      if(['Town Hint','Terrain Hint','Allowed Factions','Faction Hint'].some(k=>is('Options/'+k)))lost.add('hints');
      if(is('Options/Max block value')||is('Options/Minimum objects'))lost.add('objects')}
    const cr=m.filter(r=>num(r,'Connections/Zones/Zone 1')&&num(r,'Connections/Zones/Zone 2')&&T.zones[num(r,'Connections/Zones/Zone 1')]&&T.zones[num(r,'Connections/Zones/Zone 2')]);rules(cr,'Connections');
    for(const r of m){const ends=['Zone 1','Zone 2'].map(k=>'Connections/Zones/'+k);// Mirror templates write -1 for the other half of the map
      if(ends.some(k=>cell(r,k)==='-1')){lost.add('settings');ends.forEach(k=>bad.delete(rows.indexOf(r)+4+k.split('/').slice(1).join(' / ')))}else if(ends.some(k=>on(r,k)))for(const k of ends)if(!T.zones[num(r,k)])flag(r,'zone',k,cell(r,k))}
    T.connections=cr.map(r=>{const get=k=>['Connections/Options/'+k,'Connections/Zones/'+k],c={a:String(num(r,'Connections/Zones/Zone 1')),b:String(num(r,'Connections/Zones/Zone 2')),guard:num(r,...get('Value'))};
      const type=cell(r,...get('Type')).toLowerCase(),road={'+':'true','-':'false'}[cell(r,...get('Road'))];
      if(on(r,...get('Fictive')))c.type='fictive';else if(type==='teleport')c.type='forcePortal';else if(on(r,...get('Wide')))c.type='wide';
      if(road)c.road=road;// VCMI has no border guards here; its own versions of these templates use monsters worth 12500 instead
      if(on(r,...get('Border Guard'))){lost.add('border');c.guard||=12500}return c});
    return{name:cell(head,'Map//Name').replace(/\s+/g,' '),T,lost:[...lost],bad:[...bad.values()].sort((a,b)=>a.row-b.row)}}).filter(x=>Object.keys(x.T.zones).length)}
if(typeof module!=='undefined'){var{SIZES,parseSize,plain,resolve,rootOf,choices}=require('./core.js');module.exports={toH3,fromH3,h3head}}
