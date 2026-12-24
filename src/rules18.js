// Map rules of VCMI 1.8, ported to JavaScript from the VCMI source, commit 39c550700, lib/rmg:
// CZoneGridPlacer, CZonePlacer, PlayerZoneArrangement, PenroseTiling and CRoadRandomizer, with the values of config/randomMap.json.
// Copyright (C) the VCMI authors (https://github.com/vcmi/vcmi, AUTHORS file), GPL-2.0-or-later.
// r is a seeded random generator. A zone here is {id, size, owner, forced, ...}; a link is {a, b, type, road}. Positions run from 0 to 1.
const PLACE18={attempts:8,direct:0,gate:2,monolith:10,gateDistance:16,playerRepulsion:1};
const passage18=c=>c.a!==c.b&&!NO_PASSAGE18.includes(c.type),NO_PASSAGE18=['repulsive','forcePortal','oneWay'];
const mix18=(a,r)=>{for(let i=a.length;i-->1;){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pairWeight18=(a,b)=>1+2/(a*b);

// CZonePlacer::findPathsBetweenZones: steps between every two zones, 0 when no path exists
function steps18(N,E){const D=Array.from({length:N},()=>new Array(N).fill(0));
	for(let s=0;s<N;s++){const seen=new Set([s]),q=[s];for(const c of q)for(const e of E[c]){if(!e.pass||seen.has(e.to))continue;seen.add(e.to);D[s][e.to]=D[s][c]+1;q.push(e.to)}}
	return D}

// CZoneGridPlacer: puts the zones of each level on a hexagonal grid, then improves the arrangement by simulated annealing.
// The start is random here instead of greedy; annealing starts hot enough to make up for that.
function grid18(Z,E,D,lv,players,r){
	const H=Math.sqrt(3)/2,levels=[0,1].map(l=>Z.map((_,i)=>i).filter(i=>lv[i]===l)),size=levels.map(a=>Math.ceil(Math.sqrt(a.length)));
	const at=(c,n,ox=.5,oy=.5)=>{const k=1/(n+.5);return[(c[0]+ox+.5*(c[1]&1))*k,(c[1]+oy)*H*k+(1-n*H*k)/2]};
	const cells=size.map(n=>mix18(Array.from({length:n*n},(_,k)=>{const c=[k%n,k/n|0];return{c,p:at(c,n)}}),r)),pos=[],empty=levels.map((a,l)=>{a.forEach((i,k)=>pos[i]=cells[l][k]);return cells[l].slice(a.length)});
	const hops=(a,b)=>{const ax=a[0]-(a[1]-(a[1]&1))/2,bx=b[0]-(b[1]-(b[1]&1))/2,dx=ax-bx,dz=a[1]-b[1];return(Math.abs(dx)+Math.abs(dx+dz)+Math.abs(dz))/2};
	const pw=PLACE18.playerRepulsion*.5/(2*Math.max(2,players.length)),far=(a,b)=>Math.hypot(a.p[0]-b.p[0],a.p[1]-b.p[1]);
	const cost=i=>{let s=0;const z=pos[i],span=1/size[lv[i]],push=(j,w)=>lv[i]===lv[j]?w*span/Math.max(far(z,pos[j]),span):0;
		for(const e of E[i]){if(e.type==='repulsive')s+=push(e.to,.125);else if(e.pass)s+=lv[i]===lv[e.to]?Math.max(0,hops(z.c,pos[e.to].c)-1):6*far(z,pos[e.to])}
		if(Z[i].owner)for(const j of players)if(j!==i&&D[i][j]!==1)s+=push(j,pw*pairWeight18(Z[i].owner,Z[j].owner));
		return s};
	const N=Z.length;let now=0,best=pos.slice(),low;for(let i=0;i<N;i++)now+=cost(i)/2;low=now;
	if(N>=3){const n=Math.max(2000,300*N),cool=(.02/3)**(1/n);
		for(let k=0,t=3;k<n;k++,t*=cool){const i=r()*N|0,l=lv[i],gap=empty[l];
			if(gap.length&&r()<.2){const g=r()*gap.length|0,old=pos[i],was=cost(i);pos[i]=gap[g];const d=cost(i)-was;if(d<=0||r()<Math.exp(-d/t)){gap[g]=old;now+=d}else pos[i]=old}
			else{const j=levels[l][r()*levels[l].length|0];if(i===j)continue;const was=cost(i)+cost(j);[pos[i],pos[j]]=[pos[j],pos[i]];const d=cost(i)+cost(j)-was;if(d<=0||r()<Math.exp(-d/t))now+=d;else[pos[i],pos[j]]=[pos[j],pos[i]]}
			if(now<low-1e-9){low=now;best=pos.slice()}}}
	return best.map((c,i)=>at(c.c,size[lv[i]],.25+.5*r(),.25+.5*r()))}

// CZonePlacer::placeZones: several tries, keeping the one with the fewest expected portals, then the best fit
function place18(Z,C,o,r){
	const N=Z.length,ix=new Map(Z.map((z,i)=>[z.id,i])),E=Z.map(()=>[]),order=Z.map((_,i)=>i),G2=1e-3,S1=3e-3;
	for(const c of C){const a=ix.get(c.a),b=ix.get(c.b);if(a==null||b==null||a===b)continue;const pass=passage18(c);E[a].push({to:b,type:c.type,pass});E[b].push({to:a,type:c.type,pass})}
	const D=steps18(N,E),players=order.filter(i=>Z[i].owner),links=C.filter(passage18).map(c=>[ix.get(c.a),ix.get(c.b)]);let win;
	for(let t=0;t<PLACE18.attempts;t++){
		mix18(order,r);
		// prepareZones: forced levels first, the rest where fewer zones are, the surface first on a tie
		const lv=new Array(N).fill(0),n=[0,0],put=(i,l)=>{lv[i]=l;n[l]++};
		if(o.levels>1){const free=order.filter(i=>{const f=Z[i].forced;if(f!=='surface'&&f!=='underground')return true;put(i,f==='surface'?0:1)});for(const i of free)put(i,n[1]<n[0]?1:0)}
		const sum=[0,0];Z.forEach((z,i)=>sum[lv[i]]+=z.size**2);
		const R=Z.map((z,i)=>Math.max(1,Math.floor(z.size*Math.sqrt(o.size**2/(sum[lv[i]]*Math.PI))))/o.size);
		let P=grid18(Z,E,D,lv,players,r),best=P,bestD=1e10,bestO=1e10,swapped=new Set();
		const dist=new Array(N),over=new Array(N),move=F=>P=P.map((p,i)=>[p[0]+F[i][0],p[1]+F[i][1]]),sq=d=>d?d*d:1e-6;
		const attract=()=>P.map((p,i)=>{let x=0,y=0,s=0;for(const e of E[i]){if(!e.pass)continue;const q=P[e.to],dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy),m=lv[i]===lv[e.to]?R[i]+R[e.to]:0;x+=dx*d*G2;y+=dy*d*G2;if(d>m)s+=d-m}dist[i]=s;return[x,y]});
		const separate=st=>P.map((p,i)=>{let x=0,y=0,s=0;const size=R[i];
			const push=(j,w)=>{const dx=P[j][0]-p[0],dy=P[j][1]-p[1],d=Math.hypot(dx,dy),f=(R[i]+R[j])/(d||1e-3)/sq(d)*st*w;x-=dx*f;y-=dy*f};
			for(let j=0;j<N;j++)if(j!==i&&lv[j]===lv[i]){const d=Math.hypot(P[j][0]-p[0],P[j][1]-p[1]),m=R[i]+R[j];if(d<m){push(j,D[i][j]/2);s+=m-d}}
			const wall=(X,Y)=>{const dx=X-p[0],dy=Y-p[1],d=Math.hypot(dx,dy),f=(size-d)/sq(d)*st;s+=Math.max(0,d-size);x-=dx*f;y-=dy*f};
			if(p[0]<size)wall(0,p[1]);if(p[0]>1-size)wall(1,p[1]);if(p[1]<size)wall(p[0],0);if(p[1]>1-size)wall(p[0],1);
			for(const e of E[i])if(e.type==='repulsive')push(e.to,Math.max(1,D[i][e.to]));
			if(Z[i].owner)for(const j of players)if(j!==i&&lv[j]===lv[i]&&D[i][j]!==1)push(j,Math.max(1,D[i][j])*PLACE18.playerRepulsion*pairWeight18(Z[i].owner,Z[j].owner));
			over[i]=s;return[x,y]});
		const total=a=>a.reduce((x,y)=>x+y,0),better=()=>{const d=total(dist),v=total(over);if((d+1)*(v+1)<(bestD+1)*(bestO+1)){bestD=d;bestO=v;best=P;return true}return false};
		const set=(i,p)=>{P=P.slice();P[i]=p};
		// moveOneZone: swaps two badly placed zones, or moves the worst one next to its farthest partner
		const shake=(F,st)=>{const ratio=N*N*(S1/st)|0,bad=[];let d=0,v=0;
			for(let i=0;i<N;i++){if(swapped.has(i))continue;d+=dist[i];v+=over[i];const q=(dist[i]+over[i])/Math.hypot(...F[i]);if(q>ratio)bad.push([q,i])}
			if(!bad.length)return;bad.sort((a,b)=>b[0]-a[0]);const i=bad[0][1],own=new Set(E[i].filter(e=>e.pass).map(e=>e.to)),two=bad.slice(1).find(([,j])=>lv[j]===lv[i]&&!own.has(j));
			if(two){const j=two[1],p=P[i];set(i,P[j]);set(j,p);swapped.add(i).add(j);return}
			swapped=new Set();const near=d/(bestD+1)>v/(bestO+1);let far=0,j=-1;
			for(const k of near?own:P.keys()){if(k===i||(!near&&lv[k]!==lv[i]))continue;const q=(P[k][0]-P[i][0])**2+(P[k][1]-P[i][1])**2;if(q>far){far=q;j=k}}
			if(j>=0){const len=Math.sqrt(far),m=(near?Math.max(R[i],R[j]):R[i]+R[j])/len;set(i,[P[j][0]+(P[i][0]-P[j][0])*m,P[j][1]+(P[i][1]-P[j][1])*m])}
			swapped.add(i)};
		for(let st=S1/N,g=0;st<=S1&&g<4000;g++){const F=attract();move(F);const F2=separate(st);move(F2);let ok=better();if(!ok){shake(F.map((f,i)=>[f[0]+F2[i][0],f[1]+F2[i][1]]),st);ok=better()}if(!ok)st*=1.03}
		// classifyConnections and measurePlayerCrowding
		let score=0,crowd=0,pairs=0;const gap=(a,b)=>Math.hypot(best[a][0]-best[b][0],best[a][1]-best[b][1]);
		for(const[a,b]of links){const d=gap(a,b),m=R[a]+R[b];score+=lv[a]===lv[b]?d<=m*1.5?PLACE18.direct:PLACE18.monolith:d<=m+PLACE18.gateDistance/o.size?PLACE18.gate:PLACE18.monolith}
		players.forEach((a,k)=>{for(const b of players.slice(k+1))if(lv[a]===lv[b]&&D[a][b]!==1){const m=R[a]+R[b];crowd+=m/Math.max(gap(a,b),.1*m);pairs++}});
		const fit=(bestD+1)*(bestO+1)*(1+PLACE18.playerRepulsion*(pairs?crowd/pairs:0));
		if(!win||score<win.score||(score===win.score&&fit<win.fit))win={score,fit,P:best,R,L:lv}}
	arrange18(Z,E,win,players);
	// applyRandomOrientation: turns and mirrors the finished layout
	const turn=r()*4|0,fx=r()<.5,fy=r()<.5;
	win.P=win.P.map(([x,y])=>{for(let k=turn;k--;)[x,y]=[y,1-x];return[fx?1-x:x,fy?1-y:y]});
	return win}

// PlayerZoneArrangement: start zones that could trade places are handed out in player order, players 1 and 2 farthest apart
function arrange18(Z,E,win,players){
	const list=(i,a,b)=>E[i].map(e=>(e.to===a?b:e.to===b?a:e.to)+':'+e.type).sort().join(),own=i=>E[i].map(e=>e.to+':'+e.type).sort().join(),same=(a,b)=>win.L[a]===win.L[b]&&Z[a].size===Z[b].size&&list(a,a,b)===own(b);
	const left=new Set(players),by=(a,b)=>Z[a].owner-Z[b].owner||a-b;
	for(const s of players){if(!left.delete(s))continue;const g=[s];for(const i of g)for(const j of[...left])if(same(i,j)){left.delete(j);g.push(j)}
		if(g.length<2)continue;g.sort((a,b)=>a-b);
		const at=g.map(i=>win.P[i]),d=(a,b)=>Math.hypot(at[a][0]-at[b][0],at[a][1]-at[b][1]);let two=[0,1];
		for(let a=0;a<g.length;a++)for(let b=a+1;b<g.length;b++)if(d(a,b)>d(...two)+1e-6)two=[a,b];
		const used=[...two];while(used.length<g.length){let k=-1,far=-1;for(let a=0;a<g.length;a++)if(!used.includes(a)){const m=Math.min(...used.map(b=>d(a,b)));if(m>far+1e-6){far=m;k=a}}used.push(k)}
		win.P=win.P.slice();g.slice().sort(by).forEach((i,k)=>win.P[i]=at[used[k]])}}

// PenroseTiling: the corners of a Penrose tiling. Zone borders follow them; scale is the template's penroseTileScale.
function penrose18(n,scale,size,r){
	const PHI=(Math.sqrt(5)-1)/2,L0=PHI**8*Math.sqrt(173.2*1.25/(1.5*n+20)),edge=Math.max(L0*Math.min(2,Math.max(.25,scale)),Math.min(L0,4/size)),min=Math.SQRT1_2/Math.cos(Math.PI/10)*1.05;
	let depth=0,rad=edge;while(rad<min){rad/=PHI;depth++}
	const turn=Math.PI*(.25+.5*r()),out=new Map(),mid=(a,b)=>[a[0]*(1-PHI)+b[0]*PHI,a[1]*(1-PHI)+b[1]*PHI];
	const add=p=>{const x=p[0]+.5,y=p[1]+.5;if(x>=0&&x<=1&&y>=0&&y<=1)out.set(Math.round(x*1e5)+','+Math.round(y*1e5),[x,y])};
	// Two kinds of Robinson triangles, each cut into smaller ones of both kinds
	const cut=(wide,a,b,c,k)=>{if(!k){add(a);add(b);add(c);return}
		if(wide){const p=mid(a,b);cut(true,c,p,b,k-1);cut(false,c,p,a,k-1)}
		else{const p=mid(a,c),q=mid(a,b);cut(false,c,p,b,k-1);cut(true,p,q,b,k-1);cut(false,p,q,a,k-1)}};
	const rim=k=>[-Math.sin(turn+k*Math.PI/5)*rad,Math.cos(turn+k*Math.PI/5)*rad];
	for(let k=0;k<10;k++)cut(true,[0,0],k&1?rim(k+1):rim(k),k&1?rim(k):rim(k+1),depth);
	return[...out.values()]}

// CZonePlacer::assignZones: zones claim the corners so that every zone gets a share of the level in proportion to its size.
// Returns the zone of each of the n x n cells.
function tiles18(me,Z,P,R,o,n,scale,r){
	const own=new Int16Array(n*n),C={},near=new Int32Array(n*n);me.forEach(i=>C[i]=[0,0,0]);
	for(let y=0;y<n;y++)for(let x=0;x<n;x++){let b=1e9,z=-1;const u=(x+.5)/n,v=(y+.5)/n;for(const i of me){const d=((u-P[i][0])**2+(v-P[i][1])**2)/R[i];if(d<b){b=d;z=i}}const c=C[z];c[0]+=u;c[1]+=v;c[2]++}
	const at=me.map(i=>C[i][2]?[C[i][0]/C[i][2],C[i][1]/C[i][2]]:P[i]),V=penrose18(me.length,scale,o.size,r),M=V.length,K=me.length,cnt=new Float64Array(M);
	// Nearest corner of every cell, searched ring by ring in coarse buckets
	const B=Math.max(1,Math.sqrt(M/2)|0),bucket=Array.from({length:B*B},()=>[]);V.forEach(([x,y],k)=>bucket[Math.min(B-1,y*B|0)*B+Math.min(B-1,x*B|0)].push(k));
	for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=(x+.5)/n,v=(y+.5)/n,X=u*B|0,Y=v*B|0;let b=1e9,f=0;
		for(let q=0;q<B&&(q<2||b>((q-1)/B)**2);q++)for(let j=Y-q;j<=Y+q;j++)for(let i=X-q;i<=X+q;i++){if(i<0||j<0||i>=B||j>=B||Math.max(Math.abs(i-X),Math.abs(j-Y))!==q)continue;for(const k of bucket[j*B+i]){const d=(V[k][0]-u)**2+(V[k][1]-v)**2;if(d<b){b=d;f=k}}}
		near[y*n+x]=f;cnt[f]++}
	const sum=me.reduce((s,i)=>s+Z[i].size,0),want=me.map(i=>Z[i].size/sum),W=new Float64Array(K),dist=new Float64Array(M*K);let pick=new Int32Array(M),best=null,low=1e9;
	V.forEach((p,k)=>at.forEach((c,z)=>dist[k*K+z]=(p[0]-c[0])**2+(p[1]-c[1])**2));
	for(let t=0;t<100;t++){const A=new Float64Array(K);for(let k=0;k<M;k++){let b=1e9,f=0;for(let z=0;z<K;z++){const d=dist[k*K+z]-W[z];if(d<b){b=d;f=z}}pick[k]=f;A[f]+=cnt[k]/n/n}
		let e=0,full=true;for(let z=0;z<K;z++){e+=Math.abs(want[z]-A[z]);if(!A[z])full=false;W[z]+=.2*(want[z]-A[z])}if(full&&e<low){low=e;best=pick.slice()}}
	// VCMI gives up when a zone gets nothing. The sketch hands it the nearest corner instead, so the zone stays visible.
	if(!best){best=pick;at.forEach((c,z)=>{if(best.includes(z))return;let b=1e9,f=0;for(let k=0;k<M;k++){const d=dist[k*K+z];if(cnt[k]&&d<b&&best.indexOf(best[k])!==best.lastIndexOf(best[k])){b=d;f=k}}best[f]=z})}
	for(let k=0;k<n*n;k++)own[k]=me[best[near[k]]];
	return own}

// CRoadRandomizer: which links get a road. Random ones only join zones that are not joined yet, and roads to zones without a town are dropped.
function roads18(Z,C,r){
	const up=new Map(Z.map(z=>[z.id,z.id])),root=x=>{while(up.get(x)!==x)x=up.get(x);return x},opt=c=>String(c.road??'random'),can=c=>c.a!==c.b&&c.type!=='fictive'&&c.type!=='repulsive';
	const fixed=C.filter(c=>can(c)&&opt(c)==='true'),on=new Set(fixed);for(const c of fixed)up.set(root(c.a),root(c.b));
	for(const c of mix18(C.filter(c=>can(c)&&c.type!=='wide'&&opt(c)==='random'),r))if(root(c.a)!==root(c.b)){on.add(c);up.set(root(c.a),root(c.b))}
	const town=new Set(Z.filter(z=>z.owner||[z.pt,z.nt].some(t=>+t.towns||+t.castles)).map(z=>z.id));
	for(let again=true;again;){again=false;for(const z of Z){if(town.has(z.id))continue;const l=[...on].filter(c=>c.a===z.id||c.b===z.id);if(l.length===1&&!fixed.includes(l[0])){on.delete(l[0]);again=true}}}
	return on}
if(typeof module!=='undefined')module.exports={place18,tiles18,roads18,penrose18,PLACE18};
