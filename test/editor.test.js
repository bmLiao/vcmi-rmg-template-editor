const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), zlib = require('zlib'), vm = require('vm');
const { findTemplates, generate, drawsLand, guardPower, faults, goodSetting, WET, parseLoose, parseSize, rootOf, resolve } = require('../src/core.js'), { roads18 } = require('../src/rules18.js');
const { toH3, fromH3, h3head } = require('../src/export.js'), { IDS, SETTINGS, SPELL_LEVELS, OBJECTS, DWELLINGS } = require('../src/data.js'), { LANG } = require('../src/lang.js'), { THEMES, quickBuild, deal } = require('../src/quick.js');
const { build } = require('../scripts/build.js');

// VCMI_RMG can point at more templates, e.g. <vcmi>/Mods/vcmi/Content/config/rmg/heroes3
const dirs = [path.join(__dirname, '..', 'templates'), process.env.VCMI_RMG].filter(Boolean);
const files = dirs.flatMap(d => fs.readdirSync(d).filter(f => /\.json$/i.test(f)).map(f => path.join(d, f)));

for (const file of files)
	test(path.basename(file), () => {
		for (const [name, T] of Object.entries(parseLoose(fs.readFileSync(file, 'utf8')))) {
			const min = parseSize(T.minSize), max = parseSize(T.maxSize);
			assert.ok(min && max, `${name}: map size`);
			for (const water of ['none', 'normal', 'islands']) for (const rules of ['1.8', '1.7.5']) {
				const options = { seed: '7', size: Math.min(108, max.n), levels: max.l, water, mon: 'normal', rules };
				const map = generate(T, options);
				for (const z of map.Z) assert.ok(map.area[z.id], `${name}, water ${water}: zone ${z.id} is empty`);
				assert.deepStrictEqual(generate(T, options).objs, map.objs, `${name}: same seed, same map`);
			}
		}
	});

// ObjectManager::chooseGuard
test('strength of guards', () => {
	assert.deepStrictEqual([1, 2, 3].map(i => guardPower(3000, i)), [1125, 2000, 3750]);
	assert.deepStrictEqual([1, 2, 3].map(i => guardPower(45000, i)), [60750, 81500, 106750]);
	const T = Object.values(parseLoose(fs.readFileSync(files[0], 'utf8')))[0], power = mon => generate(T, { seed: 7, size: 144, levels: 1, water: 'none', mon }).gates.map(g => g.power);
	assert.notDeepStrictEqual(power('weak'), power('strong'), 'the menu above the map changes the guards');
});

// What VCMI 1.8 (39c550700) does, checked against maps made with its map editor
test('map rules of VCMI 1.8', () => {
	const T = f => Object.values(parseLoose(fs.readFileSync(path.join(__dirname, '..', 'templates', f + '.json'), 'utf8')))[0];
	const golems = T('golemsAplenty'), view = { seed: 3, size: 144, levels: 1, water: 'none', mon: 'normal' }, map = generate(golems, view), sum = map.Z.reduce((s, z) => s + z.size, 0);
	for (const z of map.Z) assert.ok(Math.abs(map.area[z.id] / 144 ** 2 - z.size / sum) < .01, `zone ${z.id}: area in proportion to its size`);
	assert.ok(generate(golems, { ...view, rules: '1.7.5' }).area[map.Z.reduce((a, z) => z.size > a.size ? z : a).id] > 144 ** 2 * .35, 'the older rules stay available');

	const borders = scale => generate({ ...golems, penroseTileScale: scale }, view).levels[0].own;
	assert.notDeepStrictEqual(borders(.25), borders(2), 'penroseTileScale changes the borders');

	const zones = [1, 2, 3].map(id => ({ id: String(id), owner: id < 3 ? id : 0, pt: {}, nt: {} })), link = (a, b, more) => ({ a, b, ...more }), r = () => 0;
	const links = [link('1', '2'), link('1', '2'), link('2', '3'), link('1', '3', { road: 'false' })];
	assert.deepStrictEqual([...roads18(zones, links, r)].map(c => links.indexOf(c) < 2), [true], 'one random road between two towns, none to a zone without a town');
	assert.strictEqual(roads18(zones, [link('2', '3', { road: 'true' }), link('1', '2', { type: 'wide' })], r).size, 1, 'chosen roads stay, open borders have none');
});

test('terrain follows the town faction unless the template says otherwise', () => {
	const zone = extra => ({ type: 'playerStart', size: 10, owner: 1, playerTowns: { castles: 1 }, ...extra });
	const terrain = extra => new Set(Array.from({ length: 20 }, (_, seed) => generate({ zones: { 1: zone(extra) } }, { seed, size: 72, levels: 1, water: 'none', mon: 'normal' }).terr[0]));
	assert.deepStrictEqual([...terrain({ allowedTowns: ['tower'] })], ['snow']);
	assert.deepStrictEqual([...terrain({ allowedTowns: ['tower'], terrainTypes: ['sand'] })], ['snow']);
	assert.deepStrictEqual([...terrain({ matchTerrainToTown: false, terrainTypes: ['sand'] })], ['sand']);
	assert.ok(!terrain({ matchTerrainToTown: false, bannedTerrains: ['grass'] }).has('grass'));
	assert.deepStrictEqual([...terrain({ allowedTowns: ['dungeon'] })], ['dirt'], 'subterranean terrain is replaced on the surface');
});

test('zone links that form a loop still end', () => {
	assert.ok(rootOf({ 1: { minesLikeZone: 2 }, 2: { minesLikeZone: 1 } }, '1', 'minesLikeZone'));
});

test('templates are found through mod.json, or in JSON files directly in the folder', async () => {
	const T = '{"A":{"zones":{"1":{}}}}', file = (path, s) => ({ path, text: async () => s });
	const mods = [
		file('Mods/vcmi/mod.json', '{"name":"VCMI","templates":["config/rmg/a.JSON","config/missing.json"]} // comment'),
		file('Mods/vcmi/Content/config/rmg/a.JSON', T),
		file('Mods/vcmi/Content/config/rmg/unused.json', T.replace('A', 'unused')),
		file('Mods/sub/Mod.json', '{"templates":["Config/b"]}'),
		file('Mods/sub/content/config/b.json', T.replace('A', 'B')),
	];
	const r = await findTemplates(mods);
	assert.deepStrictEqual(r.found.map(f => [f.name, f.mod, f.id]), [['A', 'VCMI', 'vcmi'], ['B', 'sub', 'sub']]);
	assert.strictEqual(r.bad, 1);
	assert.deepStrictEqual((await findTemplates([file('rmg/x.json', T), file('rmg/y.json', '{"no":1}'), file('rmg/z.json', 'broken')])).found.map(f => f.name), ['A']);
	const mixed = [file('M/a/mod.json', '{"name":"M","templates":["t.json"]}'), file('M/a/Content/t.json', T), file('M/a/unlisted.json', T), file('M/x.json', T)];
	assert.deepStrictEqual((await findTemplates(mixed)).found.map(f => f.path), ['M/a/Content/t.json', 'M/x.json']);
	assert.deepStrictEqual((await findTemplates([file('a/mod.json', '{"name":"M"}'), file('a/x.json', T)])).found.map(f => f.path), ['a/x.json']);
	assert.deepStrictEqual((await findTemplates([file('a/b/x.json', T), ...mods.map(f => ({ ...f, path: 'VCMI/' + f.path }))])).found, [], 'subfolders are not searched');
});

// A zip archive with the given files; every other one is stored without compression
function zipOf(files) {
	const parts = [], dir = [];
	let at = 0;
	Object.entries(files).forEach(([name, text], i) => {
		const n = Buffer.from(name), method = i % 2 ? 0 : 8, data = method ? zlib.deflateRawSync(text) : Buffer.from(text);
		const local = Buffer.alloc(30), entry = Buffer.alloc(46);
		local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(method, 8); local.writeUInt32LE(data.length, 18); local.writeUInt16LE(n.length, 26);
		entry.writeUInt32LE(0x02014b50, 0); entry.writeUInt16LE(method, 10); entry.writeUInt32LE(data.length, 20); entry.writeUInt16LE(n.length, 28); entry.writeUInt32LE(at, 42);
		parts.push(local, n, data); dir.push(entry, n);
		at += 30 + n.length + data.length;
	});
	const end = Buffer.alloc(22), count = Object.keys(files).length;
	end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(count, 8); end.writeUInt16LE(count, 10); end.writeUInt32LE(Buffer.concat(dir).length, 12); end.writeUInt32LE(at, 16);
	return new Blob([...parts, ...dir, end]);
}

test('mods inside mods and Content.zip are read', async () => {
	const T = n => `{"${n}":{"zones":{"1":{}}}}`, file = (path, s) => ({ path, text: async () => s }), zip = (path, files) => ({ path, blob: zipOf(files) });
	const { found, bad } = await findTemplates([
		file('Mods/hota/mod.json', '{"name":"HotA"}'),
		file('Mods/hota/mods/templates/mod.json', '{"name":"HotA templates","templates":["config/a(2).json","config/B","config/both.json","config/missing.json"]}'),
		zip('Mods/hota/mods/templates/content.zip', { 'config/a(2).json': T('A'), 'Config/b.json': T('B'), 'config/both.json': T('packed') }),
		file('Mods/hota/mods/templates/Content/config/both.json', T('loose')),
		file('Mods/hota/mods/x/Mods/deep/mod.json', '{"templates":["t.json"]}'),
		file('Mods/hota/mods/x/Mods/deep/Content/t.json', T('no parent mod')),
		file('Mods/hota/mods/broken/mod.json', '{"templates":["t.json"]}'),
		{ path: 'Mods/hota/mods/broken/Content.zip', blob: new Blob(['not a zip']) },
	]);
	assert.deepStrictEqual(found.map(f => [f.name, f.mod, f.id, f.path]), [
		['A', 'HotA templates', 'hota.templates', undefined],
		['B', 'HotA templates', 'hota.templates', undefined],
		['loose', 'HotA templates', 'hota.templates', 'Mods/hota/mods/templates/Content/config/both.json'],
	]);
	assert.strictEqual(bad, 2);
});

test('templates export as tables for the original game', () => {
	const T = {
		name: 'Test', description: 'Say "hi"\nthere', minSize: 's', maxSize: 'xl+u', players: '2-4', humans: '1', bannedHeroes: ['orrin'], enabledArtifacts: ['core:grail'], allowedWaterContent: ['none'],
		settings: { combat: { maxRounds: 50 } },
		zones: {
			2: { type: 'treasure', size: 20, minesLikeZone: 1, treasure: [{ min: 1, max: 2, density: 3 }, { min: 4, max: 5, density: 6 }, { min: 7, max: 8, density: 9 }, { min: 9, max: 9, density: 9 }] },
			1: { type: 'playerStart', size: 10, owner: 1, monsters: 'strong', playerTowns: { castles: 1 }, allowedTowns: ['castle', 'conflux'], mines: { wood: 1, gold: 2 }, forcedLevel: 'surface', monsterJoining: { character: 'friendly', joiningPercentage: 100, joinOnlyForMoney: false } },
		},
		connections: [{ a: '1', b: '2', guard: 3000, road: 'false' }, { a: '1', b: '2', type: 'repulsive' }, { a: '2', b: '1', type: 'forcePortal' }, { a: '1', b: '2', type: 'oneWay' }],
	};
	for (const [kind, width] of [['h3t', 138], ['rmg', 85]]) {
		const { text, lost } = toH3(T, 'x', kind, IDS), { at, n } = h3head(kind === 'h3t');
		assert.strictEqual(n, width);
		// The quoted description is the only cell with a line break
		const rows = text.replace('"Say ""hi""\nthere"', 'D').split('\r\n').slice(0, -1).map(r => r.split('\t'));
		assert.ok(rows.length === 6 && rows.every(r => r.length === width));
		const [one, two] = rows.slice(3), get = (r, k, len = 1) => r.slice(at[k], at[k] + len).join();
		assert.strictEqual(get(one, 'Map/Name', 3), 'Test,1,32');
		assert.strictEqual(get(one, 'Zone/Restrictions', 4), '1,4,2,5');
		assert.strictEqual(get(one, 'Zone/Player towns', 5), '1,,1,,');
		assert.strictEqual(get(one, 'Zone/Town types', 9), 'x,,,,,,,,x');
		assert.strictEqual(get(two, 'Zone/Minimum mines', 7), '1,,,,,,2');
		assert.strictEqual(get(one, 'Zone/Monsters'), 'strong');
		assert.strictEqual(get(two, 'Zone/Treasure', 9), '1,2,3,4,5,6,7,8,9');
		assert.strictEqual(get(one, 'Connections/Zones', 3), '1,2,3000');
		for (const key of ['treasure', 'water']) assert.ok(lost.includes(key), key);
		for (const key of lost) for (const code in LANG) assert.ok(LANG[code].strings['conv.' + key], `${code} conv.${key}`);
		if (kind === 'h3t') {
			assert.strictEqual(one.slice(0, 14).join(), '11,10,4,8,10,18,4,Test,D,,-0,,,50');
			assert.strictEqual(one[at['Map/Name'] + 3], '+2');
			assert.strictEqual(one[107], 'ground');
			assert.strictEqual(one.slice(115, 119).join(), '1,,3,');
			assert.deepStrictEqual([one[130], two[131]], ['-', 'teleport']);
			assert.ok(!lost.includes('bans') && lost.includes('pull') && lost.includes('oneway'));
		} else assert.ok(['desc', 'bans', 'settings', 'level', 'mood', 'portal', 'onelink', 'road'].every(k => lost.includes(k)));
	}
});

test('terrains from mods', () => {
	const high = 'hota.highlandsterrain:highlands', dunes = 'new-pavilion.dunes-terrain:dunes';
	const land = (extra, seed, mods) => generate({ zones: { 1: { type: 'treasure', size: 10, matchTerrainToTown: false, ...extra } }, connections: [] }, { seed, size: 72, levels: 1, water: 'none', mon: 'normal', mods }).terr[0];
	assert.strictEqual(land({ terrainTypes: [dunes] }, 1), dunes);
	assert.strictEqual(land({ terrainTypes: ['highlands'] }, 1), high); // VCMI also finds the name without its mod
	for (let i = 0; i < 20; i++) assert.ok(!land({}, i).includes(':')); // not picked unless the template asks
	const any = Array.from({ length: 80 }, (_, i) => land({ bannedTerrains: [dunes] }, i, true)); // the switch above the map
	assert.ok(any.includes(high) && any.includes('grass') && !any.includes(dunes));
	const T = { minSize: 's', maxSize: 's', players: '2', zones: { 1: { type: 'treasure', size: 10, matchTerrainToTown: false, terrainTypes: ['grass', high] } }, connections: [] };
	const draws = extra => drawsLand({ zones: { 1: { type: 'treasure', ...extra } } });
	assert.ok(draws({ matchTerrainToTown: false }) && draws({}));
	assert.ok(!draws({ matchTerrainToTown: false, terrainTypes: ['sand'] }) && !draws({ neutralTowns: { towns: 1 } }) && !draws({ matchTerrainToTown: false, forcedLevel: 'underground' }));
	const h3t = toH3(T, 'x', 'h3t', IDS);
	assert.ok(![...h3t.lost].includes('mods'));
	assert.deepStrictEqual(fromH3(h3t.text, IDS)[0].T.zones[1].terrainTypes, ['grass', high]);
	assert.ok([...toH3(T, 'x', 'rmg', IDS).lost].includes('mods'));
	T.zones[1].terrainTypes = [dunes];
	assert.ok([...toH3(T, 'x', 'h3t', IDS).lost].includes('mods'));
});

test('tables of the original game are read', async () => {
	const T = {
		description: 'Say "hi"\nthere', minSize: 'm', maxSize: 'xl+u', players: '2', humans: '0-1', bannedHeroes: ['orrin'], settings: { combat: { maxRounds: 50 } },
		zones: {
			1: { type: 'playerStart', size: 10, owner: 1, playerTowns: { castles: 1 }, allowedTowns: ['castle', 'hota.cove:cove'], monsters: 'strong', allowedMonsters: ['neutral'], mines: { wood: 1, gold: 2 }, treasure: [{ min: 1, max: 2, density: 3 }], forcedLevel: 'surface' },
			2: { type: 'playerStart', size: 10, owner: 2, playerTowns: { castles: 1 }, allowedTowns: ['tower'], allowedMonsters: ['castle'], forcedLevel: 'underground', monsterJoining: { character: 'friendly', joiningPercentage: 100, joinOnlyForMoney: false } },
			3: { type: 'cpuStart', size: 20, owner: 3, matchTerrainToTown: false, terrainTypes: ['sand', 'subterra'], allowedMonsters: ['tower'], forcedLevel: 'surface' },
		},
		connections: [{ a: '1', b: '2', guard: 3000, road: 'false' }, { a: '1', b: '3', guard: 0, type: 'wide' }, { a: '2', b: '3', guard: 5, type: 'forcePortal' }],
	};
	const text = toH3(T, 'x', 'h3t', IDS).text, [one, ...more] = fromH3(text, IDS);
	assert.strictEqual(more.length, 0);
	assert.strictEqual(one.name, 'x');
	assert.deepStrictEqual(one.T, T);
	assert.deepStrictEqual(one.lost, []);
	// Two templates in one file; border guards become monsters
	const rows = toH3(T, 'x', 'rmg', IDS).text.split('\r\n').slice(0, -1), { at } = h3head(false), edit = (row, k, v) => { const c = row.split('\t'); c[k] = v; return c.join('\t'); };
	const border = edit(edit(rows[3], at['Connections/Zones'] + 2, ''), at['Connections/Zones'] + 4, 'x');
	const two = fromH3([...rows.slice(0, 3), border, ...rows.slice(4), edit(rows[3], at['Map/Name'], 'y'), ...rows.slice(4)].join('\r\n'), IDS);
	assert.deepStrictEqual(two.map(t => [t.name, Object.keys(t.T.zones).length, t.T.connections[0].guard, t.lost.includes('border')]), [['x', 3, 12500, true], ['y', 3, 3000, false]]);
	// Mistakes in the file are listed with the row a spreadsheet shows
	assert.deepStrictEqual(one.bad, []);
	const wrong = [...rows]; wrong[3] = edit(edit(wrong[3], at['Connections/Zones'] + 1, '99'), at['Zone/Minimum mines'], 'abc'); wrong[4] = edit(wrong[4], at['Zone/Id'], '1');
	const [w] = fromH3(wrong.join('\r\n'), IDS);
	assert.deepStrictEqual(w.bad.map(b => [b.row, b.kind, b.was]).sort(), [[4, 'num', 'abc'], [4, 'zone', '99'], [5, 'dup', '1'], [6, 'zone', '2']]);
	// Where they are found, and where not
	const file = (path, s) => ({ path, text: async () => s }), found = await findTemplates([
		file('HotA/HotA_RMGTemplates/x/x.h3t', text), file('HotA/_HD3_Data/Templates/y/rmg.txt', rows.join('\r\n')), file('HotA/a/b/rmg.txt', text), file('HotA/_HD3_Data/Templates/bad/rmg.txt', 'no table'),
	], s => fromH3(s, IDS));
	assert.deepStrictEqual(found.found.map(f => [f.name, f.mod, f.path]), [['x', 'HotA', undefined], ['x', 'HD', undefined]]);
	assert.strictEqual(found.bad, 1);
});

test('dist/index.html is up to date', () => {
	assert.ok(fs.readFileSync(path.join(__dirname, '..', 'dist', 'index.html'), 'utf8') === build(), 'run npm run build');
});

test('scripts in the page have no syntax errors', () => {
	const scripts = [...build().matchAll(/<script>([\s\S]*?)<\/script>/g)];
	assert.ok(scripts.length);
	for (const [, code] of scripts) new vm.Script(code);
});

// The object settings run against stand-ins for the page, so a call to a function that is gone fails here
test('object settings write to the template', () => {
	const T = { zones: { 1: {} } };
	const page = vm.createContext({ S: { T, sel: '1' }, zs: () => T.zones, rootOf, clone: v => JSON.parse(JSON.stringify(v)), plain: l => [l ?? []].flat(), own() {}, say() {}, all() {}, panel() {},
		PLACE: { obj: ['obelisk', 'mine', 'mine/a', 'mine/b', 'mine/c'], dwell: [] }, WHOLE: new Set(['mine']), DEF: {},
		esc: String, $: () => null, open: new Set(), L: k => k, WET });
	const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'objects.js'), 'utf8');
	const code = ['const J=', 'const PRUNE=', 'const whole=', 'const tidy=', 'const SETNAMES=', 'const giftKey=', 'function movePlace(', 'const barred=', 'const CAP=', 'function coChange(', 'const kindOf=', 'let askId=', 'const askKey=', 'function rowsOf(', 'function replace(', 'const coOf=', 'const getAt=', 'function setAt(', 'const alike=', 'function editCo(', 'function dropRow(', 'const CATS=', 'function flipCategory(', 'function flipObject(', 'function coClick('].map(s => {
		const from = src.indexOf('\n' + s) + 1, next = src.slice(from).search(/\n(?=const |function |\/\/|\n)/);
		assert.ok(from > 0, s);
		return next < 0 ? src.slice(from) : src.slice(from, from + next);
	}).join('\n');
	vm.runInContext(code, page);
	const click = d => page.coClick(Object.fromEntries(Object.entries(d).map(([k, v]) => [k, JSON.stringify(v)]))), now = () => JSON.parse(JSON.stringify(T.zones[1].customObjects ?? null));
	const category = { ct: ['Z', ['bannedCategories'], 'dwelling'] }, object = { ca: ['Z', ['bannedObjects', 'obelisk'], 'ban'] };
	click(category); assert.deepStrictEqual(now(), { bannedCategories: ['dwelling'] });
	click(category); assert.strictEqual(now(), null);
	click(object); assert.deepStrictEqual(now(), { bannedObjects: { obelisk: true } });
	click(object); assert.deepStrictEqual(now(), { bannedObjects: { obelisk: false } });
	click(object); assert.strictEqual(now(), null);
	// "All" and its parts change together
	const cat = v => click({ ct: ['Z', ['bannedCategories'], v] }), mine = s => click({ ca: ['Z', ['bannedObjects', 'mine', ...(s ? [s] : [])], 'ban'] });
	cat('bonus'); cat('all'); assert.deepStrictEqual(now(), { bannedCategories: ['all'] });
	cat('bonus'); assert.strictEqual(now().bannedCategories.length, 10); assert.ok(!now().bannedCategories.includes('bonus') && !now().bannedCategories.includes('all'));
	cat('bonus'); assert.deepStrictEqual(now(), { bannedCategories: ['all'] });
	cat('all'); assert.strictEqual(now(), null);
	mine(); mine('b'); assert.deepStrictEqual(now(), { bannedObjects: { mine: { a: true, b: false, c: true } } });
	mine('b'); assert.deepStrictEqual(now(), { bannedObjects: { mine: { a: true, c: true } } });
	mine('b'); assert.deepStrictEqual(now(), { bannedObjects: { mine: true } });
	mine(); mine(); assert.strictEqual(now(), null);
	mine('a'); mine(); assert.deepStrictEqual(now(), { bannedObjects: { mine: true } });
	mine(); mine();
	// A box keeps its content while it moves between random, always and near the center; an object keeps its amount
	const change = (p, type, v) => page.coChange({ target: { dataset: { c: JSON.stringify(['Z', p, type]) }, value: v, checked: v } });
	for (const [list, at] of [['pandoraBoxes', ['box1']], ['seerHuts', ['seerHut', 'hut1']]]) {
		const put = v => at.reduceRight((o, k) => ({ [k]: o }), v);
		click({ ca: ['Z', [list], 'add', { experience: 400 }] });
		change([list, 0], 'place', 'requiredObjects'); assert.deepStrictEqual(now(), { requiredObjects: put({ count: 1, config: { experience: 400 } }) });
		change(['requiredObjects', ...at], 'guard', '5000'); change(['requiredObjects', ...at], 'place', 'closeObjects');
		assert.deepStrictEqual(now(), { closeObjects: put({ count: 1, config: { experience: 400 }, guard: 5000 }) });
		change(['closeObjects', ...at], 'place', list); assert.deepStrictEqual(now(), { [list]: [{ experience: 400 }] });
		click({ ca: ['Z', [list, 0], 'del'] }); assert.strictEqual(now(), null);
	}
	click({ ca: ['Z', ['requiredObjects', 'mine', 'a'], 'add', 2] }); change(['requiredObjects', 'mine', 'a'], 'place', 'closeObjects'); assert.deepStrictEqual(now(), { closeObjects: { mine: { a: 2 } } });
	click({ ca: ['Z', ['requiredObjects', 'mine', 'a'], 'add', 1] }); change(['requiredObjects', 'mine', 'a'], 'place', 'closeObjects'); assert.deepStrictEqual(now(), { closeObjects: { mine: { a: 2 } }, requiredObjects: { mine: { a: 1 } } });
	click({ ca: ['Z', ['requiredObjects', 'mine', 'a'], 'del'] }); click({ ca: ['Z', ['closeObjects', 'mine', 'a'], 'del'] }); assert.strictEqual(now(), null);
	// VCMI's format does not allow a plain count next to one with a guard under the same type
	click({ ca: ['Z', ['requiredObjects', 'mine', 'a'], 'add', 1] }); change(['requiredObjects', 'mine', 'a'], 'guard', '500'); click({ ca: ['Z', ['requiredObjects', 'mine', 'b'], 'add', 3] });
	assert.deepStrictEqual(now(), { requiredObjects: { mine: { a: { count: 1, guard: 500 }, b: { count: 3 } } } });
	click({ ca: ['Z', ['requiredObjects', 'mine', 'a'], 'del'] }); click({ ca: ['Z', ['requiredObjects', 'mine', 'b'], 'del'] }); assert.strictEqual(now(), null);
	// From every kind of an object to one of them and back, also with a guard
	const row = ['requiredObjects', 'mine'], one = [...row, 'a'];
	click({ ca: ['Z', row, 'add', 2] }); change(row, 'item', 'mine/a'); assert.deepStrictEqual(now(), { requiredObjects: { mine: { a: 2 } } });
	change(one, 'item', 'mine'); assert.deepStrictEqual(now(), { requiredObjects: { mine: 2 } });
	change(row, 'guard', '500'); change(row, 'item', 'mine/a'); assert.deepStrictEqual(now(), { requiredObjects: { mine: { a: { count: 2, guard: 500 } } } });
	// Another category starts with an object that the list has room for, not with one of a kind that is there as a whole
	change(one, 'item', 'mine'); click({ ca: ['Z', ['requiredObjects', 'obelisk'], 'add', 1] }); page.PLACE.dwell.push('mine/b', 'den');
	change(['requiredObjects', 'obelisk'], 'kind', 'dwell'); page.PLACE.dwell.length = 0; assert.deepStrictEqual(now(), { requiredObjects: { mine: { count: 2, guard: 500 }, den: 1 } });
	click({ ca: ['Z', ['requiredObjects', 'den'], 'del'] }); click({ ca: ['Z', row, 'del'] }); assert.strictEqual(now(), null);
	// Choosing a mod object changes nothing until an ID is entered
	const at = ['requiredObjects', 'obelisk'], first = { requiredObjects: { obelisk: 2 } };
	click({ ca: ['Z', at, 'add', 2] });
	change(at, 'kind', 'mod'); assert.deepStrictEqual(now(), first);
	change(at, 'item', ' '); assert.deepStrictEqual(now(), first);
	change(at, 'kind', 'obj'); assert.deepStrictEqual(now(), first);
	change(at, 'kind', 'mod'); change(at, 'item', '亂填'); change(at, 'item', 'thing'); assert.deepStrictEqual(now(), first); change(at, 'item', 'my:thing/big'); assert.deepStrictEqual(now(), { requiredObjects: { 'my:thing': { big: 2 } } });
	// Emptied or impossible numbers that VCMI needs keep their value, and too large ones are cut
	change(['requiredObjects', 'my:thing', 'big'], 'count', ''); change(['requiredObjects', 'my:thing', 'big'], 'count', '-3'); assert.deepStrictEqual(now(), { requiredObjects: { 'my:thing': { big: 2 } } });
	change(['requiredObjects', 'my:thing', 'big'], 'count', '70000'); assert.deepStrictEqual(now(), { requiredObjects: { 'my:thing': { big: 99 } } });
	click({ ca: ['Z', ['requiredObjects', 'my:thing', 'big'], 'del'] }); assert.strictEqual(now(), null);
	click({ ca: ['Z', ['commonObjects'], 'add', { type: 'dragonUtopia' }] }); assert.deepStrictEqual(now(), { commonObjects: [{ type: 'dragonUtopia' }] });
	click({ ca: ['Z', ['commonObjects', 0], 'del'] }); assert.strictEqual(now(), null);
});

test('quick setup builds valid templates, and no two directions look alike', () => {
	const D = { SETTINGS, SPELL_LEVELS }, known = new Set([...Object.values(OBJECTS), ...Object.values(DWELLINGS)].flat().map(x => x[0])), keys = Object.keys(THEMES);
	for (const k of keys) for (const f of ['core', 'minor', 'often']) for (const id of THEMES[k][f] || []) { assert.ok(known.has(id), `${k}: ${id}`); if (f !== 'often') assert.ok(!WET.has(id), `${k}: ${id} needs water`); }
	const count = T => Object.keys(T.zones).length, starts = T => resolve(T).filter(z => z.type === 'playerStart');
	const reach = T => { const seen = new Set(['1']); for (let n = 0; n !== seen.size;) { n = seen.size; for (const c of T.connections) if (seen.has(c.a) || seen.has(c.b)) seen.add(c.a).add(c.b); } return seen.size; };
	const placed = T => new Set(Object.values(T.zones).flatMap(z => Object.entries(z.customObjects?.requiredObjects || {}).flatMap(([t, v]) => typeof v === 'object' ? Object.keys(v).map(s => `${t}/${s}`) : [t])));
	for (const k of keys) for (let n = 0; n < 12; n++) {
		const T = quickBuild(k);
		assert.deepStrictEqual(faults(T, D), [], k); assert.strictEqual(starts(T).length, 4, k); assert.ok(count(T) <= 60, k); assert.strictEqual(reach(T), count(T), `${k}: every zone can be reached`);
		if (THEMES[k].core) assert.ok(placed(T).size > 1, k);
		assert.strictEqual(new Set(T.connections.map(c => [c.a, c.b].sort().join())).size, T.connections.length, `${k}: links twice`);
		// Even starts: the same but for the owner, with the same guards on the way out
		assert.strictEqual(new Set(starts(T).map(z => JSON.stringify([z.size, z.mon, z.mines, z.treasure, z.pt, z.nt, T.connections.filter(c => c.a === z.id || c.b === z.id).map(c => c.guard).sort()]))).size, 1, `${k}: even starts`);
		if (n < 3) { const s = parseSize(T.minSize), map = generate(T, { seed: n, size: s.n, levels: s.l, water: T.allowedWaterContent[0], mon: 'normal' }); for (const z of map.Z) assert.ok(map.area[z.id], `${k}: zone ${z.id} is empty`); }
	}
	for (const id of THEMES.dragons.core) assert.ok(placed(quickBuild('dragons')).has(id), id);
	// What the texts name is always there, and the rating of the treasure follows its real value
	const worth = T => { const Z = resolve(T); return Z.reduce((n, z) => n + z.size * z.treasure.reduce((n, t) => n + (t.min + t.max) / 2 * t.density, 0), 0) / Z.reduce((n, z) => n + z.size, 0); }, value = {};
	for (const k of keys) { const l = Array.from({ length: 12 }, () => quickBuild(k)); value[k] = l.reduce((n, T) => n + worth(T), 0) / l.length; for (const id of Object.values(THEMES[k].must || {}).flat()) { assert.ok(known.has(id) && !WET.has(id), id); for (const T of l) assert.ok(placed(T).has(id), `${k}: ${id} is missing`); } }
	for (const a of keys) for (const b of keys) if (THEMES[a].feel[1] > THEMES[b].feel[1] + 1) assert.ok(value[a] > value[b], `${a} is rated above ${b} but has less treasure`);
	assert.strictEqual(quickBuild('alliance').players, '4'); assert.strictEqual(quickBuild('dragons').players, '2-4');
	// Names and descriptions are exported as they were typed, in any language
	for (const [name, description] of [['龍族', '先養兵\n「再」搶 "龍巢"'], ['Драконы é', 'Логово']]) for (const kind of ['h3t', 'rmg']) {
		const { text, foreign } = toH3({ ...quickBuild('dragons'), name, description }, 'Dragons', kind, IDS), [one] = fromH3(text, IDS);
		assert.ok(foreign); assert.strictEqual(one.name, name); if (kind === 'h3t') assert.strictEqual(one.T.description, description);
	}
	assert.strictEqual(toH3({ ...quickBuild('dragons'), name: '', description: 'A\nB' }, 'Dragons', 'h3t', IDS).foreign, false);
	// The English names become the names of the templates, and VCMI uses those in file names
	const names = keys.map(k => LANG.en.strings['quick.t.' + k]);
	for (const n of names) assert.match(n, /^[A-Za-z0-9][A-Za-z0-9 -]*$/);
	assert.strictEqual(new Set(names).size, keys.length);
	// Shape, map, land and monsters together tell the directions apart, however the numbers fall
	const face = T => { const Z = resolve(T); return [Z.length, T.connections.length, T.minSize, T.allowedWaterContent[0], [...new Set(T.connections.map(c => c.type))].join(), [...new Set(Z.flatMap(z => z.ma))].sort().join(), [...new Set(Z.flatMap(z => z.terr))].sort().join(), ...['weak', 'normal', 'strong'].map(m => Z.filter(z => z.mon === m).length)]; };
	for (const a of keys) for (const b of keys) if (a < b) { const x = face(quickBuild(a)), y = face(quickBuild(b)), n = x.filter((v, i) => v !== y[i]).length; assert.ok(n >= 4, `${a} and ${b} differ in ${n} points only`); }
	// Six at a time without repeating one: all have been shown after as many windows as it takes, and two in a row share none
	assert.strictEqual(keys.length % 6, 0); let pile = deal(['gone', 'dragons']), last = [];
	for (let n = 0; n < 40; n++) { const six = pile.slice(0, 6); assert.strictEqual(new Set(six).size, 6); assert.ok(!six.some(k => last.includes(k))); last = six; pile = deal(pile); }
	pile = deal(); const seen = new Set(); for (let n = 0; n < keys.length / 6; n++) { pile.slice(0, 6).forEach(k => seen.add(k)); pile = deal(pile); } assert.strictEqual(seen.size, keys.length);
});

test('mistakes that VCMI cannot handle are found', () => {
	const D = { SETTINGS, SPELL_LEVELS }, keys = T => faults(T, D).map(([k]) => k), start = i => ({ type: 'playerStart', owner: i });
	for (const file of files) for (const [name, T] of Object.entries(parseLoose(fs.readFileSync(file, 'utf8')))) assert.deepStrictEqual(faults(T, D), [], name);
	const good = () => ({ players: '2', zones: { 1: start(1), 2: start(2) }, connections: [{ a: '1', b: '2' }] }), bad = f => { const T = good(); f(T); return keys(T); };
	assert.deepStrictEqual(keys(good()), []);
	assert.deepStrictEqual(bad(T => T.connections.push({ a: '1', b: '9' })), ['fault.conn']);
	assert.deepStrictEqual(bad(T => T.zones[1].minesLikeZone = 9), ['fault.link']);
	assert.deepStrictEqual(bad(T => T.zones[1].townHints = [{ notLikeZone: [2, 9] }]), ['fault.link']);
	assert.deepStrictEqual(bad(T => T.zones[1].treasure = [{ min: 5, max: 1, density: 1 }]), ['warn.minmax']);
	assert.deepStrictEqual(bad(T => T.players = '2-3'), ['fault.start']);
	assert.deepStrictEqual(bad(T => T.zones[1].customObjects = { requiredObjects: { buoy: 1 } }), ['fault.water']);
	assert.deepStrictEqual(bad(T => T.bannedSpells = SPELL_LEVELS[5]), ['fault.spells']);
	assert.deepStrictEqual(bad(T => { T.bannedSpells = SPELL_LEVELS[5]; T.customObjects = { bannedCategories: ['spellScroll'] }; }), []);
	assert.deepStrictEqual(bad(T => T.settings = { combat: { luckDiceSize: 0 } }), ['fault.set']);
	assert.deepStrictEqual(bad(T => T.settings = { heroes: { movementPointsLand: [] } }), ['fault.set']);
	for (const g in SETTINGS) for (const [k, [d]] of Object.entries(SETTINGS[g])) assert.ok(goodSetting(k, d, d), k);
	const known = Object.values(OBJECTS).flat().map(x => x[0]); for (const w of WET) assert.ok(known.includes(w), w);
	assert.deepStrictEqual(Object.keys(SPELL_LEVELS), ['1', '2', '3', '4', '5']);
});
