// Preview generator. Zones, borders, areas and roads follow the chosen map rules: VCMI 1.8 (rules18.js, ported from its source) or the
// editor's original approximation of VCMI 1.7.5 (layout below). Objects and paths inside the zones are always simplified.
// Terrains: [open ground, obstacles]
const TERR={dirt:[[82,56,8],[57,40,8]],sand:[[222,207,140],[165,158,107]],grass:[[0,92,14],[0,58,6]],snow:[[181,199,198],[140,158,156]],swamp:[[74,134,107],[33,89,66]],rough:[[132,113,49],[99,81,33]],subterra:[[132,48,0],[90,8,0]],lava:[[74,73,74],[41,40,41]],
  // From mods, with the colors of their terrains.json. VCMI skips the ones whose mod is missing
  'hota.highlandsterrain:highlands':[[84,121,26],[41,106,20]],'hota.wastelandterrain:wasteland':[[180,105,39],[164,86,29]],'new-pavilion.dunes-terrain:dunes':[[228,194,93],[167,142,70]],'asphalt-terrain:asphalt':[[63,76,54],[31,34,26]]};
const MODLAND=Object.keys(TERR).filter(k=>k.includes(':')),landId=t=>MODLAND.find(k=>k.split(':')[1]===t.split(':').pop())||t;
const RES={wood:'#8a5a2b',ore:'#6f757b',mercury:'#e3eef5',sulfur:'#f2d21b',crystal:'#e2453c',gems:'#38c172',gold:'#ffb400'};
// Factions and the terrain their towns stand on
const NATIVE={castle:'grass',rampart:'grass',tower:'snow',inferno:'lava',necropolis:'dirt',dungeon:'subterra',stronghold:'rough',fortress:'swamp',conflux:'grass'},BELOW=['inferno','necropolis','dungeon'];
// Zone fields that each "same as zone N" link copies
const GROUP={townsLikeZone:['playerTowns','neutralTowns','allowedTowns','bannedTowns','matchTerrainToTown','townsIgnoreGuards','townHints'],terrainTypeLikeZone:['terrainTypes','bannedTerrains'],minesLikeZone:['mines'],treasureLikeZone:['treasure'],customObjectsLikeZone:['customObjects']};
const SIZES={s:36,m:72,l:108,xl:144,h:180,xh:216,g:252},G=96;
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.codePointAt(0),16777619);return h>>>0};
const rng=s=>{let a=hash(s);return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
function noise(seed,f){const r=rng(seed),n=f+3,g=Array.from({length:n*n},r),s=t=>t*t*(3-2*t);
  return(x,y)=>{x=Math.min(.9999,Math.max(0,x))*f;y=Math.min(.9999,Math.max(0,y))*f;const i=x|0,j=y|0,u=s(x-i),v=s(y-j),k=j*n+i;return(g[k]*(1-u)+g[k+1]*u)*(1-v)+(g[k+n]*(1-u)+g[k+n+1]*u)*v}}
// Follows a "same as" link to the zone that holds the values
function rootOf(zs,id,like){const seen=new Set([String(id)]);let r=String(id);while(zs[r][like]!=null&&zs[zs[r][like]]&&!seen.has(String(zs[r][like]))){r=String(zs[r][like]);seen.add(r)}return r}
const plain=a=>(Array.isArray(a)?a:[]).map(x=>String(x).replace(/^core:/,''));
function resolve(T){const zs=T.zones||{};return Object.keys(zs).map(id=>{const z=zs[id],of=like=>zs[rootOf(zs,id,like)],w=of('townsLikeZone'),t=of('terrainTypeLikeZone');return{id,type:z.type||'treasure',size:Math.max(1,+z.size||1),owner:/Start$/.test(z.type||'')?+z.owner||0:0,mon:z.monsters||'normal',
  pt:w.playerTowns||{},nt:w.neutralTowns||{},mines:of('minesLikeZone').mines||{},treasure:of('treasureLikeZone').treasure||[],
  terr:plain(t.terrainTypes).map(landId),ban:plain(t.bannedTerrains).map(landId),match:w.matchTerrainToTown!==false,ta:plain(w.allowedTowns),tb:plain(w.bannedTowns),ma:plain(z.allowedMonsters),mb:plain(z.bannedMonsters),hint:(Array.isArray(w.townHints)&&w.townHints[0])||{},forced:z.forcedLevel||'automatic'}})}
// Whether any zone picks its terrain at random, so that terrains from mods can appear
const drawsLand=T=>resolve(T).some(z=>z.forced!=='underground'&&!z.terr.some(t=>TERR[t])&&MODLAND.some(t=>!z.ban.includes(t))&&(!z.match||!(z.owner||+z.nt.castles||+z.nt.towns)));
// What remains of a list of choices after an allowed and a banned list; an empty allowed list means all
const choices=(all,a,b)=>(a.length?a:all).filter(x=>!b.includes(x));
// Strength of the monsters that guard a link, as in ObjectManager::chooseGuard. VCMI places none below 2000. idx: 0 weakest .. 4 strongest.
// The guard of a link follows only the monster strength of the map (1, 2 or 3), not the one of its zones
function guardPower(v,idx){const a=[2500,1500,1000,500,0],b=[7500,7500,7500,5000,5000],m=[.5,.75,1,1.5,1.5],n=[.5,.75,1,1,1.5];return Math.trunc(Math.max(0,(v-a[idx])*m[idx]))+Math.trunc(Math.max(0,(v-b[idx])*n[idx]))}
const PULL={guarded:1,wide:1,fictive:1},pathType=c=>!['fictive','repulsive'].includes(c.type);
const layoutCache=new Map();
function layout(Z,C,o){const key=JSON.stringify([o.seed,o.levels,Z.map(z=>[z.id,z.forced]),C.map(c=>[c.a,c.b,c.type])]);
  const lv={},cnt=[0,0],r0=rng(o.seed+'lv'),auto=[];
  for(const z of Z){if(o.levels<2)lv[z.id]=0;else if(z.forced==='surface'||z.forced==='underground'){lv[z.id]=z.forced==='surface'?0:1;cnt[lv[z.id]]++}else auto.push(z.id)}
  auto.map(i=>[r0(),i]).sort((a,b)=>a[0]-b[0]).forEach(([,i])=>{const l=cnt[1]<cnt[0]?1:0;lv[i]=l;cnt[l]++});
  const sum=[0,0];Z.forEach(z=>sum[lv[z.id]]+=z.size**2);
  const R=Z.map(z=>z.size/Math.sqrt(sum[lv[z.id]]*Math.PI)),L=Z.map(z=>lv[z.id]),ix=Object.fromEntries(Z.map((z,i)=>[z.id,i]));
  const E=C.map(c=>[ix[c.a],ix[c.b],c.type||'guarded']).filter(e=>e[0]!=null&&e[1]!=null&&e[0]!==e[1]);
  const run=k=>{const P=Z.map(z=>{const r=rng(o.seed+'|'+k+'|'+z.id);return[.1+.8*r(),.1+.8*r()]}),N=Z.length;
    for(let t=0;t<260;t++){const heat=1-t/260,F=P.map(()=>[0,0]);
      for(const[a,b,ty]of E){let dx=P[b][0]-P[a][0],dy=P[b][1]-P[a][1],d=Math.hypot(dx,dy)||1e-6,f=0;if(PULL[ty])f=Math.max(0,d-(R[a]+R[b])*.92)*.22;else if(ty==='repulsive')f=-Math.max(0,.7-d)*.08;dx*=f/d;dy*=f/d;F[a][0]+=dx;F[a][1]+=dy;F[b][0]-=dx;F[b][1]-=dy}
      for(let a=0;a<N;a++)for(let b=a+1;b<N;b++)if(L[a]===L[b]){let dx=P[b][0]-P[a][0],dy=P[b][1]-P[a][1],d=Math.hypot(dx,dy)||1e-6,v=R[a]+R[b]-d;if(v>0){const f=v*(.12+.3*(1-heat));dx*=f/d;dy*=f/d;F[a][0]-=dx;F[a][1]-=dy;F[b][0]+=dx;F[b][1]+=dy}}
      P.forEach((p,i)=>{const m=R[i]*.8;for(const q of[0,1]){p[q]+=Math.max(-.08,Math.min(.08,F[i][q]));p[q]=Math.min(1-m,Math.max(m,p[q]));if(m>.5)p[q]=.5}})}
    let s=0;for(const[a,b,ty]of E)if(PULL[ty]&&ty!=='fictive'){const g=Math.hypot(P[a][0]-P[b][0],P[a][1]-P[b][1])/(R[a]+R[b])-1.05;if(g>0)s+=(.5+g)*(L[a]===L[b]?1:.5)}
    for(let a=0;a<N;a++)for(let b=a+1;b<N;b++)if(L[a]===L[b])s+=Math.max(0,1-Math.hypot(P[a][0]-P[b][0],P[a][1]-P[b][1])/(R[a]+R[b]))*.8;
    return[s,P]};
  let k=layoutCache.get(key),P;if(k==null){let best=1e9;for(let i=0;i<14;i++){const[s,p]=run(i);if(s<best){best=s;k=i;P=p}}if(layoutCache.size>200)layoutCache.clear();layoutCache.set(key,k)}else P=run(k)[1];
  return{P,R,L}}
function dijkstra(own,z,from,cost){const D=new Float64Array(G*G).fill(1e9),prev=new Int32Array(G*G).fill(-1),h=[[0,from]];D[from]=0;
  const up=i=>{while(i){const p=i-1>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}},down=()=>{let i=0;for(;;){let c=2*i+1;if(c>=h.length)break;if(c+1<h.length&&h[c+1][0]<h[c][0])c++;if(h[i][0]<=h[c][0])break;[h[c],h[i]]=[h[i],h[c]];i=c}};
  while(h.length){const[d,c]=h[0],l=h.pop();if(h.length){h[0]=l;down()}if(d>D[c])continue;const x=c%G,y=c/G|0;
    for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+i,Y=y+j;if(X<0||Y<0||X>=G||Y>=G)continue;const n=Y*G+X;if(own[n]!==z)continue;const e=d+cost[n];if(e<D[n]){D[n]=e;prev[n]=c;h.push([e,n]);up(h.length-1)}}}
  return prev}
// For every cell: how far the next zone is, and which one it is
function border(own){const d=new Float32Array(G*G).fill(1),nb=new Int16Array(G*G).fill(-1),src=new Int32Array(G*G).fill(-1),D=new Float32Array(G*G).fill(1e9);
  const near=(k,x,y,i,j)=>{const X=x+i,Y=y+j;if(X<0||Y<0||X>=G||Y>=G)return;const n=Y*G+X,s=own[n]!==own[k]?n:src[n];if(s<0||own[s]===own[k])return;const e=Math.hypot(x-s%G,y-(s/G|0));if(e<D[k]){D[k]=e;src[k]=s}};
  for(let t=0;t<2;t++){for(let k=0;k<G*G;k++){const x=k%G,y=k/G|0;for(const[i,j]of[[-1,0],[0,-1],[-1,-1],[1,-1],[1,0],[0,1]])near(k,x,y,i,j)}for(let k=G*G;k--;){const x=k%G,y=k/G|0;for(const[i,j]of[[1,0],[0,1],[1,1],[-1,1],[-1,0],[0,-1]])near(k,x,y,i,j)}}
  for(let k=0;k<G*G;k++)if(src[k]>=0){d[k]=(D[k]-.5)/G;nb[k]=own[src[k]]}
  return{d,nb}}
function generate(T,o){const Z=resolve(T),ids=new Set(Z.map(z=>z.id)),C=(T.connections||[]).map((c,i)=>({...c,a:String(c.a),b:String(c.b),type:c.type||'guarded',i})).filter(c=>ids.has(c.a)&&ids.has(c.b));
  const out={Z,levels:[],objs:[],gates:[],area:{},lv:{},size:o.size};if(!Z.length)return out;
  const old=o.rules==='1.7.5',key=old?'':JSON.stringify([o.seed,o.levels,o.size,T.penroseTileScale,Z.map(z=>[z.id,z.size,z.owner,z.forced]),C.map(c=>[c.a,c.b,c.type])]);
  const{P,R,L,own:own18}=old?layout(Z,C,o):layoutCache.get(key)||place18(Z,C,o,rng(o.seed+'place18')),ix=Object.fromEntries(Z.map((z,i)=>[z.id,i])),per=G/o.size,tile=o.size/G;
  const link=new Map();C.forEach(c=>{if(pathType(c)&&!['forcePortal','oneWay'].includes(c.type)){const k=[ix[c.a],ix[c.b]].sort((p,q)=>p-q).join();link.set(k,link.get(k)==='wide'?'wide':c.type)}});
  const LK=(a,b)=>link.get(a<b?a+','+b:b+','+a);
  Z.forEach((z,i)=>out.lv[z.id]=L[i]);
  const roads=old?null:roads18(Z,C,rng(o.seed+'road18')),tiles=old?null:own18||Array.from({length:o.levels},(_,l)=>{const me=Z.map((_,i)=>i).filter(i=>L[i]===l);return me.length?tiles18(me,Z,P,R,o,G,T.penroseTileScale??1,rng(o.seed+'tile18'+l)):null});
  if(!old&&!own18){if(layoutCache.size>200)layoutCache.clear();layoutCache.set(key,{P,R,L,own:tiles})}
  for(let l=0;l<o.levels;l++){const me=Z.map((_,i)=>i).filter(i=>L[i]===l),own=new Int16Array(G*G).fill(-1),bd=new Float32Array(G*G).fill(1),water=new Uint8Array(G*G),block=new Uint8Array(G*G),road=new Uint8Array(G*G),cost=new Float32Array(G*G);
    const lev={own,water,block,road,center:{}};out.levels.push(lev);if(!me.length){block.fill(1);continue}
    const n1=noise(o.seed+'wx'+l,9),n2=noise(o.seed+'wy'+l,9),n3=noise(o.seed+'ob'+l,26),n4=noise(o.seed+'rd'+l,18),n5=noise(o.seed+'sea'+l,12),W={};me.forEach(i=>W[i]=R[i]**2);
    const at=(x,y)=>{let a=-1,b=-1,ca=1e9,cb=1e9;for(const i of me){const c=(x-P[i][0])**2+(y-P[i][1])**2-W[i];if(c<ca){cb=ca;b=a;ca=c;a=i}else if(c<cb){cb=c;b=i}}return[a,b,cb-ca]};
    const edge=old?null:border(tiles[l]);
    const q=40;if(old)for(let t=0;t<30;t++){const A={};me.forEach(i=>A[i]=0);for(let y=0;y<q;y++)for(let x=0;x<q;x++)A[at((x+.5)/q,(y+.5)/q)[0]]+=1/q/q;me.forEach(i=>W[i]+=(Math.PI*R[i]**2-A[i])*.25)}
    const sea=o.water!=='none'&&l===0,isl=o.water==='islands';
    for(let y=0;y<G;y++)for(let x=0;x<G;x++){const k=y*G+x,u=(x+.5)/G,v=(y+.5)/G,wx=u+(n1(u,v)-.5)*.13,wy=v+(n2(u,v)-.5)*.13,[a,b,m]=old?at(wx,wy):[tiles[l][k],edge.nb[k],0];own[k]=a;
      const d=b<0?1:!old?edge.d[k]:m/(2*Math.hypot(P[a][0]-P[b][0],P[a][1]-P[b][1])+1e-6);bd[k]=d;const e=Math.min(u,v,1-u,1-v),sc=Math.min(1,R[a]*5),w=(n5(u,v)-.5)*sc;
      if(sea&&(e+w*.07<(isl?.05:.035)*sc||(b>=0&&(isl||!LK(a,b))&&d+w*.05<(isl?.032:.022)*sc)))water[k]=1;
      const wide=b>=0&&LK(a,b)==='wide',z=Z[a],ob=n3(u,v);
      if(!water[k]&&(z.type==='sealed'||(!wide&&d<.55/o.size+.006)||ob>(z.type==='junction'?.36:.66)))block[k]=1;
      cost[k]=1+n4(u,v)*5+(d<.02?14:0)+(water[k]?60:0);if(!water[k])out.area[z.id]=(out.area[z.id]||0)+tile*tile}
    for(const i of me){let sx=0,sy=0,n=0;for(let k=0;k<G*G;k++)if(own[k]===i&&!water[k]){sx+=k%G;sy+=k/G|0;n++}if(!n)continue;sx/=n;sy/=n;let b=1e9,c=-1;for(let k=0;k<G*G;k++)if(own[k]===i&&!water[k]){const d=(k%G-sx)**2+((k/G|0)-sy)**2;if(d<b){b=d;c=k}}lev.center[i]=c;lev['p'+i]=dijkstra(own,i,c,cost)}
    lev.bd=bd}
  const open=(l,k,r)=>{const v=out.levels[l],x=k%G,y=k/G|0;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const X=x+i,Y=y+j;if(X>=0&&Y>=0&&X<G&&Y<G&&Math.hypot(i,j)<=r+.3)v.block[Y*G+X]=0}};
  const w=per>2?1:per>1?1:0;
  const walk=(i,k,rd)=>{const v=out.levels[L[i]],p=v['p'+i];let g=0;while(k>=0&&g++<4000){if(Z[i].type!=='sealed')open(L[i],k,w);if(rd&&!v.water[k])v.road[k]=1;k=p[k]}};
  const spot=(i,r)=>{const v=out.levels[L[i]];let f=v.center[i];for(let t=0;t<60;t++){const k=r()*G*G|0;if(v.own[k]===i&&!v.water[k]&&v.bd[k]>.03&&v['p'+i][k]>=0){f=k;break}}return f};
  const add=(i,k,o)=>{out.objs.push({l:L[i],x:k%G+.5,y:(k/G|0)+.5,z:Z[i].id,...o})};
  Z.forEach((z,i)=>{const v=out.levels[L[i]];if(v.center[i]==null||z.type==='sealed')return;const r=rng(o.seed+'obj'+z.id),used=[];
    const far=(min,tries)=>{let best=v.center[i],bs=-1;for(let t=0;t<tries;t++){const k=spot(i,r),x=k%G,y=k/G|0;let d=1e9;for(const[a,b]of used)d=Math.min(d,Math.hypot(a-x,b-y));if(d>bs){bs=d;best=k}if(d>min)break}used.push([best%G,best/G|0]);return best};
    const towns=[];[['pt',z.owner],['nt',0]].forEach(([k,ow])=>['castles','towns'].forEach(q=>{for(let n=Math.min(12,+z[k][q]||0);n--;)towns.push({t:'town',ow,big:q==='castles'})}));
    towns.forEach((t,n)=>{let k=v.center[i];if(n)k=far(1e9,16);else used.push([k%G,k/G|0]);open(L[i],k,Math.ceil(2*per));if(n)walk(i,k,1);add(i,k,t)});
    for(const m in RES)for(let n=Math.min(12,+z.mines[m]||0);n--;){const k=far(6*per,10);open(L[i],k,Math.ceil(per));add(i,k,{t:'mine',m})}
    let left=260;for(const[ti,t]of z.treasure.entries()){let n=Math.min(left,Math.floor((out.area[z.id]||0)*(+t.density||0)/400));left-=n;while(n-->0){const k=far(3.2*per,5),val=(+t.min||0)+r()*Math.max(0,(+t.max||0)-(+t.min||0));open(L[i],k,0);add(i,k,{t:'loot',val,ti})}}});
  // Penalty for putting a gate on a zone centre or on top of another gate, so markers stay readable
  const crowd=(l,k)=>{const x=k%G,y=k/G|0;let p=0;for(const i in out.levels[l].center){const c=out.levels[l].center[i];if(c!=null)p+=Math.max(0,11-Math.hypot(c%G-x,(c/G|0)-y))*8}for(const g of out.gates)for(const q of g.at)if(q[0]===l)p+=Math.max(0,10-Math.hypot(q[1]-x,q[2]-y))*8;return p};
  const calm=(i,r)=>{let b=1e9,f=0;for(let t=0;t<12;t++){const k=spot(i,r),p=crowd(L[i],k);if(p<b){b=p;f=k}if(!p)break}return f};
  const gi={weak:1,normal:2,strong:3}[o.mon]||2;
  for(const c of C){if(!pathType(c))continue;const a=ix[c.a],b=ix[c.b],g={i:c.i,a:c.a,b:c.b,guard:+c.guard||0,power:guardPower(+c.guard||0,gi)},rd=old?c.road!=='false'&&c.road!==false:roads.has(c),va=out.levels[L[a]],vb=out.levels[L[b]];
    if(va.center[a]==null||vb.center[b]==null)continue;
    if(!['forcePortal','oneWay'].includes(c.type)&&a!==b){
      if(L[a]===L[b]){let best=1e9,A=-1,B=-1,wet=0;const mx=(va.center[a]%G+va.center[b]%G)/2,my=((va.center[a]/G|0)+(va.center[b]/G|0))/2;
        for(let k=0;k<G*G;k++)if(va.own[k]===a)for(const s of[1,-1,G,-G]){const n=k+s;if(n<0||n>=G*G||(Math.abs(s)===1&&(n/G|0)!==(k/G|0))||va.own[n]!==b)continue;const d=(k%G-mx)**2+((k/G|0)-my)**2+(va.water[k]||va.water[n]?500:0)+((k%G<4||k%G>G-5||k<4*G||k>(G-4)*G)?300:0);if(d<best){best=d;A=k;B=n;wet=va.water[k]||va.water[n]}}
        if(A>=0){g.kind=wet?'sea':c.type==='wide'?'wide':'pass';g.at=[[L[a],A%G+.5,(A/G|0)+.5]];walk(a,A,rd&&g.kind!=='wide');walk(b,B,rd&&g.kind!=='wide');out.gates.push(g);continue}
      }else{let best=1e9,A=-1;const ca=va.center[a],cb=vb.center[b];for(let k=0;k<G*G;k++)if(va.own[k]===a&&vb.own[k]===b&&!va.water[k]&&!vb.water[k]&&va.bd[k]>.03&&vb.bd[k]>.03){const d=Math.hypot(k%G-ca%G,(k/G|0)-(ca/G|0))+Math.hypot(k%G-cb%G,(k/G|0)-(cb/G|0));if(d<best){const e=d+crowd(L[a],k)+crowd(L[b],k);if(e<best){best=e;A=k}}}
        if(A>=0){g.kind='stairs';g.at=[[L[a],A%G+.5,(A/G|0)+.5],[L[b],A%G+.5,(A/G|0)+.5]];walk(a,A,rd);walk(b,A,rd);out.gates.push(g);continue}
        // VCMI 1.8 also accepts two ends up to 16 tiles apart
        if(!old){const q=PLACE18.gateDistance*per,Q=Math.floor(q),fits=(v,i)=>{const{own,water,bd}=v,p=v['p'+i];return k=>own[k]===i&&!water[k]&&bd[k]>.03&&p[k]>=0},fa=fits(va,a),fb=fits(vb,b),near=[];let b1=1e9,A=-1,B=-1;
          for(let j=-Q;j<=Q;j++)for(let i=-Q;i<=Q;i++){const h=Math.hypot(i,j);if(h<=q)near.push([i,j,h])}
          for(let k=0;k<G*G;k++){if(!fa(k))continue;const x=k%G,y=k/G|0;for(const[i,j,h]of near){if(h>=b1)continue;const X=x+i,Y=y+j,n=Y*G+X;if(X<0||Y<0||X>=G||Y>=G||!fb(n))continue;const d=h+(crowd(L[a],k)+crowd(L[b],n))/8;if(d<b1){b1=d;A=k;B=n}}}
          if(A>=0){g.kind='stairs';g.at=[[L[a],A%G+.5,(A/G|0)+.5],[L[b],B%G+.5,(B/G|0)+.5]];walk(a,A,rd);walk(b,B,rd);out.gates.push(g);continue}}}}
    const r=rng(o.seed+'pt'+c.i),A=calm(a,r),B=calm(b,r);g.kind=c.type==='oneWay'?'oneway':'portal';g.at=[[L[a],A%G+.5,(A/G|0)+.5],[L[b],B%G+.5,(B/G|0)+.5]];walk(a,A,!old&&rd);walk(b,B,!old&&rd);out.gates.push(g)}
  // As in ZoneFactionResolver: a zone gets a faction first, following the hint for its first town, and by default its terrain follows that faction
  const facT=['grass','snow','rough','swamp','lava','dirt','sand'],all=Object.keys(NATIVE),R1=Z.map(z=>rng(o.seed+'tr'+z.id)),one=(i,a)=>a[R1[i]()*a.length|0],facs=[],terr=[];
  const fac=(i,seen=[])=>{if(facs[i])return facs[i];const z=Z[i],h=z.hint,low=L[i]===1,to=v=>{const n=ix[String(v)];return n==null||n===i||seen.includes(n)?-1:n},deep=[...seen,i];let f=choices(all,z.ta,z.tb),t;if(!f.length)f=all;
    if(h.likeZone!=null&&(t=to(h.likeZone))>=0)return facs[i]=fac(t,deep);
    if(h.notLikeZone!=null){const no=[h.notLikeZone].flat().map(to).filter(n=>n>=0).map(n=>fac(n,deep)),l=f.filter(x=>!no.includes(x));if(l.length)return facs[i]=one(i,l)}
    if(h.relatedToZoneTerrain!=null&&(t=to(h.relatedToZoneTerrain))>=0){const g=ground(t,deep),l=f.filter(x=>NATIVE[x]===g);if(l.length)return facs[i]=one(i,l)}
    if(z.owner){const u=f.filter(x=>BELOW.includes(x)===low);return facs[i]=one(i,u.length?u:f)}
    return facs[i]=+z.nt.castles||+z.nt.towns||R1[i]()>=.25?one(i,f):'neutral'};
  const ground=(i,seen=[])=>{if(terr[i])return terr[i];const z=Z[i],low=L[i]===1,f=fac(i,seen);let t;if(z.match&&f!=='neutral')t=NATIVE[f]||'dirt';else{let p=z.terr.filter(t=>TERR[t]);if(!p.length)p=(low?['subterra','lava']:o.mods?[...facT,...MODLAND]:facT).filter(t=>!z.ban.includes(t));t=p.length?one(i,p):'dirt'}
    return terr[i]=low?(['subterra','lava'].includes(t)?t:'subterra'):t==='subterra'?'dirt':t};
  out.terr=Z.map((_,i)=>ground(i));
  return out}
function parseLoose(s){let o='',i=0;while(i<s.length){const c=s[i];if(c==='"'){let j=i+1;while(j<s.length&&s[j]!=='"')j+=s[j]==='\\'?2:1;o+=s.slice(i,j+1);i=j+1}else if(c==='/'&&s[i+1]==='/'){while(i<s.length&&s[i]!=='\n')i++}else if(c==='/'&&s[i+1]==='*'){i=s.indexOf('*/',i);i=i<0?s.length:i+2}else if(c===','){let j=i+1;for(;;){while(/\s/.test(s[j]||''))j++;if(s[j]==='/'&&s[j+1]==='/'){while(j<s.length&&s[j]!=='\n')j++}else if(s[j]==='/'&&s[j+1]==='*'){const e=s.indexOf('*/',j);j=e<0?s.length:e+2}else break}if(s[j]!=='}'&&s[j]!==']')o+=',';i++}else{o+=c;i++}}return JSON.parse(o)}
function parseSize(s){if(!s)return null;s=String(s).toLowerCase();let m=s.match(/^(\w+?)(\+u)?$/);if(m&&SIZES[m[1]])return{n:SIZES[m[1]],l:m[2]?2:1};m=s.match(/^(\d+)x(\d+)(?:x(\d+))?$/);return m?{n:Math.round(Math.sqrt(m[1]*m[2])),l:m[3]?Math.max(1,+m[3]):1}:null}
// Objects that only fit on water. As a required object in a land zone they end the placing of every required object after them
const WET=new Set(['sirens','shipwreck','derelictShip','buoy','mermaids','flotsam','seaChest','shipwreckSurvivor']);
// Settings that VCMI reads by position, so a short list is an error
const FULL=/^(minimal|maximal)PrimarySkills$|^spellResearch(PerDay|Cost)/;
// Whether VCMI can use the value of a game setting. d: the default value, which has the right type
function goodSetting(k,v,d){if(d===undefined)return true;if(typeof d==='boolean')return typeof v==='boolean';const num=n=>typeof n==='number'&&Number.isFinite(n);
  if(Array.isArray(d))return Array.isArray(v)&&v.every(num)&&(!FULL.test(k)||v.length>=d.length)&&(!/^movementPoints/.test(k)||v.length>0);return num(v)&&(!/DiceSize$/.test(k)||v>=1)}
// Mistakes that make VCMI refuse the template, fail to make a map, or leave out objects: [text key, values]. zone: names a zone
function faults(T,{SETTINGS,SPELL_LEVELS},zone=i=>i){const w=[],Z=T.zones||{},has=i=>i==null||String(i)in Z,own=new Set();
  for(const id in Z){const z=Z[id];if(/Start$/.test(z.type)&&z.owner)own.add(+z.owner);
    if(Object.keys(GROUP).some(l=>!has(z[l]))||(Array.isArray(z.townHints)?z.townHints:[]).some(h=>[h?.likeZone,h?.relatedToZoneTerrain,...[h?.notLikeZone].flat()].some(i=>!has(i))))w.push(['fault.link',{zone:zone(id)}]);
    if((Array.isArray(z.treasure)?z.treasure:[]).some(t=>+t.min>+t.max))w.push(['warn.minmax',{zone:zone(id)}])}
  if((T.connections||[]).some(c=>c.a==null||c.b==null||!has(c.a)||!has(c.b)))w.push(['fault.conn',{}]);
  const most=Math.max(0,...(String(T.players??'').match(/\d+/g)||[]).map(Number)),none=Array.from({length:Math.min(8,most)},(_,i)=>i+1).filter(n=>!own.has(n));if(none.length)w.push(['fault.start',{n:none.join(', ')}]);
  const wet=new Set([T,...Object.values(Z)].flatMap(o=>['requiredObjects','closeObjects'].flatMap(k=>Object.keys(o.customObjects?.[k]||{}))).map(k=>k.replace(/^core:/,'')).filter(k=>WET.has(k)));for(const k of wet)w.push(['fault.water',{object:k}]);
  // Every zone may draw a random scroll of each level
  const noScroll=o=>{const l=plain(o?.bannedCategories);return l.includes('all')||l.includes('spellScroll')},ban=plain(T.bannedSpells),allow=plain(T.enabledSpells);
  if(!noScroll(T.customObjects)&&Object.keys(Z).some(i=>!noScroll(Z[rootOf(Z,i,'customObjectsLikeZone')].customObjects)))for(const l in SPELL_LEVELS)if(SPELL_LEVELS[l].every(s=>ban.includes(s)&&!allow.includes(s)))w.push(['fault.spells',{n:l}]);
  for(const g in T.settings||{})for(const k in SETTINGS[g]||{}){const o=T.settings[g];if(!o||typeof o!=='object'||(o[k]!==undefined&&!goodSetting(k,o[k],SETTINGS[g][k][0]))){w.push(['fault.set',{group:g,key:k}]);if(!o||typeof o!=='object')break}}
  return w}
// Lists the files of a zip archive: lower-case name -> {text()}. Only the parts that are needed are read from the disk.
async function unzip(blob){
	const view=async(from,to)=>new DataView(await blob.slice(from,to).arrayBuffer());
	const end=await view(Math.max(0,blob.size-65557),blob.size);let e=end.byteLength-22;while(e>=0&&end.getUint32(e,true)!==0x06054b50)e--;
	if(e<0)throw Error('not a zip file');
	const n=end.getUint16(e+10,true),from=end.getUint32(e+16,true),dir=await view(from,from+end.getUint32(e+12,true)),out=new Map();
	for(let i=0,p=0;i<n;i++){
		const method=dir.getUint16(p+10,true),size=dir.getUint32(p+20,true),len=dir.getUint16(p+28,true),at=dir.getUint32(p+42,true);
		const name=new TextDecoder().decode(new Uint8Array(dir.buffer,p+46,len)).toLowerCase().replace(/\\/g,'/');
		out.set(name,{text:async()=>{
			if(method!==0&&method!==8)throw Error('unknown compression');
			const h=await view(at,at+30),start=at+30+h.getUint16(26,true)+h.getUint16(28,true),part=blob.slice(start,start+size);
			return new Response(method?part.stream().pipeThrough(new DecompressionStream('deflate-raw')):part).text()}});
		p+=46+len+dir.getUint16(p+30,true)+dir.getUint16(p+32,true);
	}
	return out;
}
// Text of a file. Older templates for HotA and HD are not in UTF-8; most of those come from Russian authors.
async function textOf(f){if(!f.blob)return f.text();const b=await f.blob.arrayBuffer();try{return new TextDecoder('utf-8',{fatal:true}).decode(b)}catch{return new TextDecoder('windows-1251').decode(b)}}
// Tables of the original game: directly in the folder, one level below, or where HotA and HD keep them in the game folder
const TABLE=/^[^/]+\/((hota_rmgtemplates|_hd3_data\/templates|templates)\/)?([^/]+\/)?([^/]+\.h3t|rmg\.txt)$/;
// Finds the random map templates in a folder. files: [{path, text(), blob}], paths start with the name of that folder;
// blob is only needed for Content.zip. table(text) reads a table of the original game, see fromH3; without it those are left out.
// id is what VCMI uses as the mod's identifier: its folder name, after that of the mod it is in, e.g. hota.templates.
// The folder itself and the folders in it can be a mod, and so can the folders in the Mods folder of a mod. A mod lists its
// templates in mod.json; they are in its Content folder or in Content.zip, which gives them no path of their own.
// Other subfolders are not searched. JSON files directly in the folder are tried when it is not a mod, or when no mod
// gives a template.
async function findTemplates(files,table){
	const low=new Map(files.map(f=>[f.path.toLowerCase(),f])),found=[],seen=new Set();let bad=0;
	const add=(o,mod,id,path)=>{for(const[name,T]of Object.entries(o||{}))if(T&&typeof T==='object'&&T.zones&&typeof T.zones==='object'&&Object.keys(T.zones).length)found.push({name,mod,id,path,T})};
	const read=async f=>parseLoose((await f.text()).replace(/^\uFEFF/,''));
	const isMod=p=>{if(/^[^/]+\/([^/]+\/)?mod\.json$/.test(p))return true;const up=p.match(/^(.+\/)mods\/[^/]+\/mod\.json$/)?.[1];return!!up&&low.has(up+'mod.json')&&isMod(up+'mod.json')};
	const roots=[],mods=[...low].filter(([p])=>isMod(p));
	for(const[p,f]of mods){
		const root=p.slice(0,-8);roots.push(root);const dir=f.path.slice(0,-9).split('/').pop();let m;try{m=await read(f)}catch{bad++;continue}
		const mod=typeof m.name==='string'?m.name:dir,id=root.slice(0,-1).replace(/\/mods\//g,'.').split('/').pop();
		let zip;const packed=async q=>{zip??=low.has(root+'content.zip')?await unzip(low.get(root+'content.zip').blob).catch(()=>null):null;return zip?.get(q)||zip?.get(q+'.json')};
		if(!Array.isArray(m.templates)){add(m.templates,mod,id);continue}
		for(const t of m.templates){const q=String(t).toLowerCase().replace(/\\/g,'/').replace(/^\//,''),file=low.get(root+'content/'+q)||low.get(root+'content/'+q+'.json')||await packed(q);if(!file){bad++;continue}if(seen.has(file))continue;seen.add(file);try{add(await read(file),mod,id,file.path)}catch{bad++}}
	}
	const inMod=found.length?p=>roots.some(r=>p.startsWith(r)):()=>false;
	for(const[p,f]of low)if(/^[^/]+\/[^/]+\.json$/.test(p)&&!(f.size>1e6)&&!inMod(p))try{add(await read(f),'','',f.path)}catch{}
	// Converted templates have no path, because they cannot be written back
	if(table)for(const[p,f]of low)if(TABLE.test(p))try{const mod=p.endsWith('.h3t')?'HotA':'HD';for(const{name,T,lost,bad:wrong}of table(await textOf(f)))found.push({name,mod,id:'',path:undefined,T,lost,wrong,from:f.path})}catch{bad++}
	return{found,bad};
}
if(typeof module!=='undefined'){var{place18,tiles18,roads18,PLACE18}=require('./rules18.js');module.exports={WET,goodSetting,faults,TERR,MODLAND,drawsLand,findTemplates,unzip,textOf,SIZES,generate,rootOf,choices,GROUP,NATIVE,parseLoose,parseSize,plain,resolve,guardPower,G}}
