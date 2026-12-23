// Rewrites src/data.js from a VCMI source checkout: node scripts/update-data.js <vcmi folder> [older release tag]
// Settings that the older release does not have are marked as new.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { parseLoose } = require('../src/core.js');
const [vcmi, tag = '1.7.5'] = process.argv.slice(2);
if (!vcmi) throw Error('usage: node scripts/update-data.js <vcmi folder> [older release tag]');
const read = f => parseLoose(fs.readFileSync(path.join(vcmi, 'config', f), 'utf8'));
const old = parseLoose(execFileSync('git', ['-C', vcmi, 'show', `${tag}:config/gameConfig.json`], { encoding: 'utf8' }));

// "!" marks what VCMI leaves out of a map by default
const heroes = {};
for (const f of ['castle', 'rampart', 'tower', 'inferno', 'necropolis', 'dungeon', 'stronghold', 'fortress', 'conflux', 'special'])
	heroes[f] = Object.entries(read(`heroes/${f}.json`)).map(([id, h]) => id + (h.special ? '!' : ''));
const artifacts = { single: [], combined: [] };
for (const [id, a] of Object.entries(read('artifacts.json')))
	if (a.index > 6 && !/^unused/.test(id)) artifacts[a.components ? 'combined' : 'single'].push(id + (a.components ? '!' : ''));
const spells = { adventure: [], combat: [] };
for (const f of ['adventure', 'offensive', 'other', 'timed'])
	for (const [id, s] of Object.entries(read(`spells/${f}.json`)))
		if (s.index < 70) spells[s.index < 10 ? 'adventure' : 'combat'].push(id + (s.flags?.special ? '!' : ''));
// The spells a map can use by default, by level. VCMI takes the levels from the game's own files, so they are listed here by spell number
const LEVELS = '1221215454233231225433442341342113315143511122124342311445443323245555', levels = {};
for (const f of ['adventure', 'offensive', 'other', 'timed'])
	for (const [id, s] of Object.entries(read(`spells/${f}.json`)))
		if (s.index < 70 && !s.flags?.special) (levels[LEVELS[s.index]] ??= []).push(id);
const skills = { all: Object.keys(read('skills.json')) };

// The numbers that the original game uses: the position in each list
const ids = {}, number = (name, all) => { const l = ids[name] = []; for (const [id, o] of all) if (o.index >= 0 && !(name === 'spells' && o.index >= 70)) l[o.index] = id; for (let i = 0; i < l.length; i++) l[i] ??= ''; };
number('heroes', fs.readdirSync(path.join(vcmi, 'config', 'heroes')).flatMap(f => Object.entries(read(`heroes/${f}`))));
number('artifacts', Object.entries(read('artifacts.json')));
number('spells', ['adventure', 'offensive', 'other', 'timed'].flatMap(f => Object.entries(read(`spells/${f}.json`))));
number('skills', Object.entries(read('skills.json')));

// Objects the generator can place, by group: [id or type/subtype, default value, default rarity]
const objects = {}, dir = path.join(vcmi, 'config', 'objects');
const GROUP_OF = { bank: ['creatureBanks'], bonus: ['rewardableBonusing', 'lighthouse', 'magicSpring', 'magicWell'], visit: ['rewardableOncePerHero', 'rewardableOncePerWeek', 'rewardableOnceVisitable', 'scholar', 'shrine', 'witchHut', 'pyramid'], pickup: ['rewardablePickable'] };
const KIND_OF = { resource: 'pickup', randomResource: 'pickup', randomArtifact: 'artifact', mine: 'mine' };
for (const f of fs.readdirSync(dir).filter(f => f !== 'dwellings.json'))
	for (const [type, o] of Object.entries(read(`objects/${f}`))) {
		const subs = Object.entries(o.types || {}).filter(([, t]) => t.rmg?.value), group = KIND_OF[o.handler] || Object.keys(GROUP_OF).find(g => GROUP_OF[g].includes(path.basename(f, '.json'))) || 'other';
		if (/DUPLICATE$/.test(type)) continue;
		if (Object.keys(o.types || {}).length > 1 && subs.length) (objects[group] ??= []).push([type + '/*', 0, 0]);
		for (const [sub, t] of subs) (objects[group] ??= []).push([Object.keys(o.types).length > 1 ? `${type}/${sub}` : type, t.rmg.value, t.rmg.rarity || 0]);
	}
// Creatures as "id:level", and dwellings as [type/subtype, first creature], both by faction
const creatures = {}, dwellings = {}, home = {};
for (const f of ['castle', 'rampart', 'tower', 'inferno', 'necropolis', 'dungeon', 'stronghold', 'fortress', 'conflux', 'neutral'])
	creatures[f] = Object.entries(read(`creatures/${f}.json`)).map(([id, c]) => (home[id] = f, `${id}:${c.level}`));
for (const [type, o] of Object.entries(read('objects/dwellings.json')))
	for (const [sub, d] of Object.entries(o.types)) (dwellings[home[d.creatures[0][0]]] ??= []).push([`${type}/${sub}`, d.creatures[0][0]]);

// Settings with a plain value: a number, a switch or a list of numbers. The rest can be edited as JSON.
const GROUPS = ['heroes', 'towns', 'combat', 'creatures', 'dwellings', 'mapObjects', 'markets', 'banks', 'modules', 'pathfinder', 'spells', 'general', 'campaign', 'cheats'];
const settings = {}, now = read('gameConfig.json').settings;
for (const g of GROUPS)
	for (const [k, v] of Object.entries(now[g]))
		if (typeof v !== 'object' || (Array.isArray(v) && v.every(x => typeof x === 'number')))
			(settings[g] ??= {})[k] = old.settings[g]?.[k] === undefined ? [v, 1] : [v];

fs.writeFileSync(path.join(__dirname, '..', 'src', 'data.js'), `// Written by scripts/update-data.js. Do not edit by hand.
// Lists: "!" marks what VCMI leaves out by default. Settings: [default value, 1 if newer than VCMI ${tag}].
const LISTS=${JSON.stringify({ heroes, artifacts, spells, skills })};
const SETTINGS=${JSON.stringify(settings)};
const OBJECTS=${JSON.stringify(objects)};
const CREATURES=${JSON.stringify(creatures)};
const DWELLINGS=${JSON.stringify(dwellings)};
const IDS=${JSON.stringify(ids)};
const SPELL_LEVELS=${JSON.stringify(levels)};
if(typeof module!=='undefined')module.exports={LISTS,SETTINGS,OBJECTS,CREATURES,DWELLINGS,IDS,SPELL_LEVELS};
`);
