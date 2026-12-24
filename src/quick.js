// Quick setup: builds a whole template in one direction. Every direction has its own shape of zones and links, so that two directions never look alike.
// There are always four players, and all of them get the same zones.
const home=s=>'creatureGeneratorCommon/'+s,bank=s=>'creatureBank/'+s;
const MAPS=['s','m','l','xl','h','xh','g'];
// Treasure by level: [least value, most value, density]
const LOOT=[[[300,3000,8],[3000,6000,4],[6000,10000,1]],[[500,3000,7],[3000,9000,5],[9000,15000,1]],[[3000,9000,7],[9000,15000,4],[15000,25000,1]],[[5000,15000,6],[15000,30000,4],[30000,45000,1]],[[10000,25000,6],[25000,50000,3],[50000,90000,1]]];
// Guards of links by tier; tier 0 has none
const GATES=[0,3500,9000,20000,45000];
// Directions. feel: difficulty, treasure and length of a game, 1 to 5. map: smallest size. gate, rich: factors for guards and treasure.
// core and minor: what is always placed in the zones with that role. often: what appears more often in all zones between the starts. monsters: their factions.
// must: those of core and minor that are always chosen, by role, as the texts of the direction name them. players: when not 2-4.
// lay draws the zones: zone(key, role, size, loot level, monsters, more), link(a, b, tier, more), each(f) for every player, ring(f) for every pair of neighbours.
// Places for the sketch are at:[distance from the center 0-1, part of the circle]
const THEMES={
  dragons:{feel:[4,4,4],map:2,land:['rough','dirt'],core:[...['frozenCliffs','sulfurousLair','magicForest','crystalCavern'].map(home),'dragonUtopia'],minor:['dragonCliffs','dragonCave'].map(home),often:['dragonUtopia'],monsters:['neutral','rampart','dungeon'],
    lay({P,zone,link,each,ring}){zone('lair','core',44,4,'strong',{at:[0,0]});each((i,a)=>{zone('s'+i,'start',18,0,'weak',{at:[1,a]});zone('n'+i,'mid',13,2,'normal',{at:[.55,a]});link('s'+i,'n'+i,1);link('n'+i,'lair',4)});ring((i,j)=>link('n'+i,'n'+j,2))}},
  undead:{must:{core:[home('dragonVault'),home('mausoleum')]},feel:[4,4,4],map:2,land:['swamp','dirt'],core:[...['dragonVault','hallOfDarkness','mausoleum'].map(home),'crypt'],minor:[home('tombOfCurses'),'warriorTomb','crypt'],often:['crypt','warriorTomb'],monsters:['necropolis'],
    lay({zone,link,each,ring}){each((i,a)=>{zone('s'+i,'start',15,0,'normal',{at:[.72,a]});zone('t'+i,'mid',8,2,'strong',{at:[1,a]});link('s'+i,'t'+i,2)});ring((i,j,a)=>{zone('g'+i,'core',20,3,'strong',{at:[.6,a]});link('s'+i,'g'+i,2);link('s'+j,'g'+i,2)})}},
  hell:{feel:[5,4,4],map:2,under:true,land:['lava'],core:[...['forsakenPalace','fireLake','hellHole'].map(home),bank('impCache')],minor:[bank('impCache'),home('hellHole')],often:[bank('impCache')],monsters:['inferno'],
    lay({zone,link,each,ring}){zone('throne','core',22,4,'strong',{at:[0,0],below:1});each((i,a)=>{zone('s'+i,'start',20,0,'normal',{at:[1,a],above:1});zone('d'+i,'gate',8,1,'normal',{at:[.72,a],above:1});zone('u'+i,'mid',15,3,'strong',{at:[.42,a],below:1});link('s'+i,'d'+i,1);link('d'+i,'u'+i,2);link('u'+i,'throne',4)});ring((i,j)=>link('u'+i,'u'+j,3))}},
  magic:{must:{core:[home('altarOfThought')],mid:['schoolOfMagic']},feel:[3,3,3],map:2,land:['snow','grass'],core:[...['pyre','altarOfThought','enchantersHollow'].map(home),'pyramid','university'],minor:[home('altarOfWishes'),home('altarOfEarth'),'schoolOfMagic'],often:['shrineOfMagicLevel2','shrineOfMagicLevel3','mysticalGarden','starAxis','gardenOfRevelation','magicSpring'],monsters:['conflux','tower'],
    // The towers have no way in but portals
    lay({zone,link,each,ring}){each((i,a)=>{zone('s'+i,'start',15,0,'normal',{at:[1,a]});zone('g'+i,'mid',14,1,'normal',{at:[.66,a]});link('s'+i,'g'+i,1)});ring((i,j,a)=>{zone('t'+i,'core',9,3,'strong',{at:[.3,a]});link('g'+i,'t'+i,2,{type:'forcePortal'});link('g'+j,'t'+i,2,{type:'forcePortal'})})}},
  beasts:{must:{core:[home('behemothCrag'),home('hydraPond')]},feel:[4,4,5],map:3,land:['swamp','rough','grass'],core:['behemothCrag','hydraPond','cyclopsCave','wyvernNest'].map(home),minor:[home('cliffNest'),home('gorgonLair'),bank('cyclopsStockpile')],often:[bank('cyclopsStockpile'),'mercenaryCamp','arena'],monsters:['stronghold','fortress'],
    lay({zone,link,each,ring}){each((i,a)=>{zone('s'+i,'start',11,0,'normal',{at:[1,a]});zone('w'+i,'mid',32,2,'strong',{at:[.6,a]});zone('d'+i,'mid',9,3,'strong',{at:[.2,a]});link('s'+i,'w'+i,1);link('w'+i,'d'+i,2)});ring((i,j,a)=>{zone('b'+i,'core',26,3,'strong',{at:[.45,a]});link('w'+i,'b'+i,3);link('w'+j,'b'+i,3)})}},
  heaven:{must:{mid:[home('trainingGrounds'),home('griffinTower')]},feel:[4,4,3],map:2,land:['grass','snow'],core:[home('portalOfGlory'),home('monastery'),'temple'],minor:[home('trainingGrounds'),home('griffinTower')],often:['temple',bank('griffinConservatory'),'stables'],monsters:['castle'],
    lay({zone,link,each,ring}){for(let k=0;k<2;k++)zone('h'+k,'core',20,4,'strong',{at:[.2,k/2+.12]});each((i,a)=>zone('s'+i,'start',16,0,'normal',{at:[1,a]}));ring((i,j,a)=>{zone('c'+i,'mid',14,2,'normal',{at:[.62,a]});link('s'+i,'c'+i,2);link('s'+j,'c'+i,2);link('c'+i,'h0',4);link('c'+i,'h1',4)})}},
  frost:{must:{core:[home('cloudTemple')]},feel:[4,4,4],map:3,land:['snow'],core:[home('cloudTemple'),home('goldenPavilion'),'libraryOfEnlightenment'],minor:['creatureGeneratorSpecial/golemFactory',home('mageTower')],often:['marlettoTower','learningStone',bank('nagaBank')],monsters:['tower'],
    // Arms that wind around the middle, each ending beside the next one
    lay({zone,link,each,ring}){each((i,a)=>{zone('s'+i,'start',14,0,'normal',{at:[1,a]});zone('a'+i,'mid',13,1,'normal',{at:[.85,a+.1]});zone('b'+i,'mid',12,2,'strong',{at:[.6,a+.2]});zone('c'+i,'core',14,4,'strong',{at:[.3,a+.32]});link('s'+i,'a'+i,1);link('a'+i,'b'+i,2);link('b'+i,'c'+i,3)});ring((i,j)=>{link('a'+i,'s'+j,3);link('c'+i,'c'+j,4)})}},
  forest:{must:{core:[home('unicornGladeBig')],mid:[home('homestead'),home('enchantedSpring')]},feel:[2,3,3],map:2,gate:.7,land:['grass'],core:['unicornGladeBig','dragonCliffs','dendroidArches'].map(home),minor:['enchantedSpring','homestead','centaurStables','treetopTower'].map(home),often:['faerieRing','fountainOfFortune','swanPond',home('magicForest')],monsters:['rampart'],
    lay({zone,link,each,ring}){each((i,a)=>{zone('s'+i,'start',12,0,'weak',{at:[1,a]});zone('g'+i,'mid',9,1,'weak',{at:[.8,a+.08]});zone('h'+i,'mid',9,1,'normal',{at:[.72,a-.08]});link('s'+i,'g'+i,0,{type:'wide'});link('s'+i,'h'+i,1);link('g'+i,'h'+i,0,{type:'wide'})});ring((i,j,a)=>{zone('c'+i,'core',11,3,'normal',{at:[.36,a]});link('g'+i,'c'+i,2);link('h'+j,'c'+i,2)})}},
  abyss:{feel:[4,4,3],map:2,under:true,land:['subterra'],core:['dragonCave','manticoreLair','labyrinth'].map(home),minor:['medusaChapel','pillarOfEyes','harpyLoft'].map(home),often:[bank('medusaStore'),'pillarOfFire'],monsters:['dungeon'],
    // Everybody starts below; the surface is one large field to fight over
    lay({zone,link,each,ring}){zone('top','core',70,3,'normal',{at:[0,0],land:['grass','rough'],towns:2,above:1});each((i,a)=>{zone('s'+i,'start',18,0,'normal',{at:[.72,a],below:1});link('s'+i,'top',3)});ring((i,j,a)=>{zone('t'+i,'mid',12,3,'strong',{at:[1,a],below:1});link('s'+i,'t'+i,2);link('s'+j,'t'+i,2)})}},
  gates:{feel:[3,4,3],map:2,land:['grass'],often:['pyramid','magicWell','scholar'],
    // Four worlds that only portals join
    lay({zone,link,each,ring,P}){const land=['lava','snow','sand','swamp'];each((i,a)=>{zone('s'+i,'start',18,0,'normal',{at:[1,a]});zone('w'+i,'mid',22,3,'normal',{at:[.5,a+.125],land:[land[i%4]],towns:1});link('s'+i,'w'+i,2,{type:'forcePortal'})});ring((i,j)=>link('s'+j,'w'+i,2,{type:'forcePortal'}));for(let i=0;i<P;i++)for(let j=0;j<i;j++)link('w'+j,'w'+i,3,{type:'forcePortal'})}},
  city:{feel:[3,4,3],map:2,land:['dirt','grass'],core:['tavern','blackMarket','university','tradingPost'],
    lay({zone,link,each}){zone('city','core',30,4,'strong',{at:[0,0],towns:4});each((i,a)=>{zone('s'+i,'start',15,0,'normal',{at:[.85,a]});zone('v'+i,'mid',10,2,'weak',{at:[1,a+.11],towns:1});zone('g'+i,'pass',6,1,'normal',{at:[.45,a]});link('s'+i,'v'+i,1);link('s'+i,'g'+i,2);link('g'+i,'city',3)})}},
  tombs:{feel:[3,5,3],map:2,rich:1.2,land:['sand','rough'],core:['pyramid','dragonUtopia'],often:['warriorTomb','corpse','leanTo','wagon'],monsters:['neutral','necropolis'],
    lay({zone,link,each,P}){zone('dune','mid',34,1,'normal',{at:[0,0]});each((i,a)=>{zone('s'+i,'start',14,0,'normal',{at:[1,a]});link('s'+i,'dune',1);for(let k=0;k<3;k++){zone('t'+i+k,'core',5,4,'strong',{at:[.68,a+(k+.5)/P/3+1/P/6]});link('dune','t'+i+k,3)}})}},
  newworld:{feel:[2,5,4],map:3,water:'normal',sea:2000,rich:1.1,land:['grass','rough'],core:['stables',home('thatchedHut'),home('nomadTent')],often:['wagon','treasureChest','randomResource',home('rogueCavern')],
    // A crowded old land and a wide new one
    lay({zone,link,each,ring}){zone('gold','core',16,4,'strong',{at:[0,0]});each((i,a)=>{zone('s'+i,'start',10,0,'weak',{at:[1,a]});zone('n'+i,'mid',28,3,'normal',{at:[.52,a]});link('s'+i,'n'+i,2);link('n'+i,'gold',3)});ring((i,j)=>{link('s'+i,'s'+j,3);link('n'+i,'n'+j,1)})}},
  caravan:{feel:[1,3,3],map:3,gate:.6,land:['sand','grass'],often:['tradingPost','oasis','warMachineFactory','freelancersGuild','campfire'],
    // One long road around the map with a town at every stop
    lay({zone,link,each,ring}){each((i,a)=>{zone('s'+i,'start',14,0,'weak',{at:[1,a]});for(let k=0;k<3;k++)zone('abc'[k]+i,'mid',k===1?14:10,k===1?3:1,'weak',{at:[1-.14*(k===1),a+(k+1)/16],towns:1});link('s'+i,'a'+i,1);link('a'+i,'b'+i,2);link('b'+i,'c'+i,2)});ring((i,j)=>link('c'+i,'s'+j,1))}},
  alliance:{players:'4',feel:[3,3,2],map:1,land:['rough','grass'],core:['schoolOfWar','arena',home('barracks')],
    // Starts 1 and 2 share a base, and so do 3 and 4
    lay({zone,link,each,ring}){zone('front','core',28,3,'strong',{at:[0,0]});each((i,a)=>{zone('s'+i,'start',15,0,'normal',{at:[1,a]});zone('m'+i,'mid',11,1,'normal',{at:[.75,a+(i%2?.09:-.09)]});link('s'+i,'m'+i,1)});for(let k=0;k<2;k++){zone('b'+k,'mid',16,2,'weak',{at:[.7,k/2+.125],towns:1});link('s'+2*k,'b'+k,0,{type:'wide'});link('s'+(2*k+1),'b'+k,0,{type:'wide'});link('b'+k,'front',4)}ring((i,j)=>{if(i%2)link('m'+i,'m'+j,4)})}},
  melee:{feel:[2,1,1],map:0,gate:.4,land:['grass'],
    lay({zone,link,each,P}){each((i,a)=>zone('s'+i,'start',20,1,'weak',{at:[.8,a]}));for(let i=0;i<P;i++)for(let j=0;j<i;j++)link('s'+j,'s'+i,1)}},
  plenty:{feel:[1,5,3],map:2,water:'normal',gate:.5,rich:1.3,land:['grass'],often:['treasureChest','campfire','windmill','waterWheel','mysticalGarden'],
    lay({zone,link,each,ring}){zone('market','core',26,3,'weak',{at:[0,0],towns:3});each((i,a)=>{zone('s'+i,'start',34,2,'weak',{at:[.8,a],towns:2});link('s'+i,'market',2)});ring((i,j,a)=>{zone('f'+i,'mid',12,2,'weak',{at:[.95,a],towns:1});link('s'+i,'f'+i,1);link('s'+j,'f'+i,1)})}},
  harsh:{feel:[5,1,4],map:2,rich:.6,land:['sand'],
    lay({P,zone,link,each}){zone('waste','core',15*P,1,'strong',{at:[0,0]});each((i,a)=>{zone('s'+i,'start',10,0,'strong',{at:[1,a]});link('s'+i,'waste',2)});for(let i=0;i<2;i++){zone('o'+i,'mid',7,2,'strong',{at:[.4,i/2+1/P/2],land:['grass'],towns:1});link('waste','o'+i,3)}}},
  hoard:{feel:[3,5,3],map:2,land:['dirt','rough'],core:['dragonUtopia',bank('dragonFlyHive'),bank('nagaBank'),bank('griffinConservatory')],minor:[bank('dwarvenTreasury'),bank('medusaStore'),bank('cyclopsStockpile'),'crypt'],often:['cyclopsStockpile','dwarvenTreasury','griffinConservatory','medusaStore','nagaBank'].map(bank),
    lay({zone,link,each,ring,P}){each((i,a)=>{zone('s'+i,'start',15,0,'normal',{at:[.62,a]});for(let k=0;k<3;k++){zone('v'+i+k,'core',6,4,'strong',{at:[1,a+(k-1)/P/3.6]});link('s'+i,'v'+i+k,3)}});ring((i,j,a)=>{zone('h'+i,'mid',11,1,'normal',{at:[.4,a]});link('s'+i,'h'+i,1);link('s'+j,'h'+i,1)})}},
  isles:{feel:[2,3,4],map:3,water:'islands',sea:2000,land:['sand','grass'],
    lay({zone,link,each,ring}){zone('heart','core',18,4,'strong',{at:[0,0]});each((i,a)=>{zone('s'+i,'start',14,0,'weak',{at:[.8,a]});zone('a'+i,'mid',6,2,'normal',{at:[1,a+.045]});zone('b'+i,'mid',7,1,'weak',{at:[.42,a]});link('s'+i,'a'+i,1);link('s'+i,'b'+i,1);link('b'+i,'heart',3)});ring((i,j)=>link('a'+i,'b'+j,2))}},
  open:{feel:[3,3,2],map:2,gate:.6,land:['grass','dirt'],
    lay({zone,link,each,ring}){zone('hub','core',14,3,'normal',{at:[0,0],towns:1});each((i,a)=>{zone('s'+i,'start',13,0,'normal',{at:[1,a]});zone('m'+i,'mid',12,1,'normal',{at:[.5,a]});link('s'+i,'m'+i,0,{type:'wide'});link('m'+i,'hub',2)});ring((i,j,a)=>{zone('c'+i,'mid',12,2,'normal',{at:[.85,a]});link('s'+i,'c'+i,0,{type:'wide'});link('s'+j,'c'+i,0,{type:'wide'});link('m'+i,'c'+i,1);link('m'+j,'c'+i,1);link('m'+i,'m'+j,2)})}},
  passes:{feel:[3,2,5],map:2,gate:1.6,land:['snow','rough'],
    lay({zone,link,each}){zone('valley','core',24,3,'normal',{at:[0,0],towns:1});each((i,a)=>{zone('s'+i,'start',36,1,'normal',{at:[1,a],towns:1});zone('p'+i,'pass',5,1,'strong',{at:[.5,a]});link('s'+i,'p'+i,3);link('p'+i,'valley',4)})}},
  gradual:{feel:[3,4,5],map:3,land:['grass'],
    lay({zone,link,each,ring}){zone('peak','core',18,4,'strong',{at:[0,0],land:['lava'],towns:1});each((i,a)=>{zone('s'+i,'start',13,0,'weak',{at:[1,a]});zone('x'+i,'mid',12,1,'weak',{at:[.78,a+.03],land:['grass']});zone('y'+i,'mid',12,2,'normal',{at:[.55,a],land:['dirt']});zone('z'+i,'mid',11,3,'strong',{at:[.32,a+.03],land:['rough']});link('s'+i,'x'+i,1);link('x'+i,'y'+i,2);link('y'+i,'z'+i,3);link('z'+i,'peak',4)});ring((i,j)=>link('y'+i,'y'+j,3))}},
  rush:{feel:[2,2,1],map:1,gate:.6,land:['rough'],
    lay({zone,link,each,ring}){zone('arena','core',10,2,'normal',{at:[0,0]});each((i,a)=>{zone('s'+i,'start',18,1,'weak',{at:[1,a]});link('s'+i,'arena',1)});ring((i,j)=>link('s'+i,'s'+j,1))}}};
const nice=v=>{const s=v<10000?100:500;return v>0?Math.min(9999999,Math.max(100,Math.round(v/s)*s)):0};
function shuffled(l,rnd){l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l}
// The zones and links of a direction: {zones:[{key,role,size,loot,mon,at,...}],links:[{a,b,tier,...}]}
function shape(theme){const P=4,zones=[],links=[];
  THEMES[theme].lay({P,zone:(key,role,size,loot,mon,more)=>zones.push({key,role,size,loot,mon,...more}),
    link:(a,b,tier,more)=>links.push({a,b,tier,...more}),
    each:f=>{for(let i=0;i<P;i++)f(i,i/P)},ring:f=>{for(let i=0;i<P;i++)f(i,(i+1)%P,(i+.5)/P)}});
  return{zones,links}}
const often=(ids,base)=>ids.filter(id=>base[id]).map(id=>{const[type,subtype]=id.split('/'),[value,rarity]=base[id];return{type,...(subtype?{subtype}:{}),rmg:{value,rarity:Math.min(1000,rarity*3)}}});
const always=ids=>{const o={};for(const id of ids){const[t,s]=id.split('/');if(s)(o[t]??={})[s]=1;else o[t]=1}return o};
function quickBuild(theme,rnd=Math.random){const H=THEMES[theme],plan=shape(theme),order=[...plan.zones].sort((a,b)=>(b.role==='start')-(a.role==='start')),id=Object.fromEntries(order.map((z,i)=>[z.key,String(i+1)]));
  // Zones of the same kind share every rolled number, so no player is better off
  const base=Object.fromEntries(Object.values(OBJECTS).flat().map(([i,v,r])=>[i,[v,r]])),near=n=>n*(.88+.24*rnd()),memo={},once=(k,f)=>memo[k]??=f(),kind=z=>z.role+z.key.replace(/\d+$/,'');
  const count=plan.zones.filter(z=>z.role==='core').length,choose=(role,l,n)=>{const m=H.must?.[role]||[];return[...m,...shuffled((l||[]).filter(i=>!m.includes(i)),rnd)].slice(0,n(m.length))},core=choose('core',H.core,m=>count<3?undefined:Math.max(2,m+1)),privat=[...new Set(plan.zones.filter(z=>z.role==='mid').map(kind))];
  const zones={};for(const z of order){const start=z.role==='start',o=zones[id[z.key]]={type:start?'playerStart':z.role==='pass'?'junction':'treasure',size:once(kind(z)+'size',()=>Math.max(3,Math.round(near(z.size)))),monsters:z.mon};
    if(start){o.owner=+id[z.key];o.playerTowns={castles:1}}
    if(z.towns)o.neutralTowns={towns:z.towns};
    if(z.below)o.forcedLevel='underground';if(z.above)o.forcedLevel='surface';
    // Every player can get at all resources: rare ones are in the zones next to the start, or in the start when there are none
    const slot=privat.indexOf(kind(z)),rare=['mercury','sulfur','crystal','gems'];
    o.mines=start?{wood:1,ore:1,...(privat.length&&theme!=='harsh'?{}:Object.fromEntries(rare.map(r=>[r,1]))),...(H.feel[1]>4?{gold:1}:{})}:z.role==='core'?{gold:H.feel[1]>2?2:1}:slot>=0?Object.fromEntries(rare.filter((r,i)=>i%Math.min(2,privat.length)===slot%2).map(r=>[r,1])):{};
    if(z.role!=='pass')o.treasure=LOOT[z.loot].map(([a,b,d],i)=>once(kind(z)+'t'+i,()=>{const f=near(H.rich||1);return{min:nice(a*f),max:nice(b*f),density:Math.max(1,Math.round(near(d)))}})).map(t=>({...t}));
    if(!start){o.matchTerrainToTown=false;o.terrainTypes=[...(z.land||H.land)];if(H.monsters&&z.role!=='gate')o.allowedMonsters=[...H.monsters];
      const put=z.role==='core'?core:z.role==='mid'&&H.minor?once(kind(z)+'minor',()=>choose('mid',H.minor,m=>m||1)):[],co={};
      if(put.length)co.requiredObjects=always(put);if(H.often&&z.role!=='pass')co.commonObjects=often(H.often,base);if(Object.keys(co).length)o.customObjects=co}}
  const connections=plan.links.map(c=>{const g=nice((GATES[c.tier]||0)*(H.gate||1)*once('g'+(c.a+c.b).replace(/\d/g,'')+c.tier,()=>near(1)));return{a:id[c.a],b:id[c.b],guard:g,...(c.type?{type:c.type}:{})}});
  const u=H.under?'+u':'';
  const T={minSize:MAPS[H.map]+u,maxSize:MAPS[H.under?H.map:H.map+1]+u,players:H.players||'2-4',allowedWaterContent:[H.water||'none'],zones,connections};
  // Ships sail further between the islands
  if(H.sea)T.settings={heroes:{movementPointsSea:[H.sea]}};
  return T}
// The next n directions of a shuffled pile, so that none comes back before all others have been shown. Returns the new pile, its first n are the ones to show
const deal=(pile=[],n=6,rnd=Math.random)=>{const all=Object.keys(THEMES),l=pile.filter(k=>all.includes(k)),last=l.slice(0,n),rest=l.slice(n);return rest.length<n?[...rest,...shuffled(all.filter(k=>!l.includes(k)),rnd),...shuffled(last,rnd)]:rest};
if(typeof module!=='undefined'){var{OBJECTS}=require('./data.js');module.exports={THEMES,shape,quickBuild,deal}}
