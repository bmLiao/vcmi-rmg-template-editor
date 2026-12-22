const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const { findTemplates, generate, parseLoose, parseSize, rootOf } = require('../src/core.js');
const { toH3, h3head } = require('../src/export.js'), { IDS } = require('../src/data.js'), { LANG } = require('../src/lang.js');
const { build } = require('../scripts/build.js');

// VCMI_RMG can point at more templates, e.g. <vcmi>/Mods/vcmi/Content/config/rmg/heroes3
const dirs = [path.join(__dirname, '..', 'templates'), process.env.VCMI_RMG].filter(Boolean);
const files = dirs.flatMap(d => fs.readdirSync(d).filter(f => /\.json$/i.test(f)).map(f => path.join(d, f)));

for (const file of files)
	test(path.basename(file), () => {
		for (const [name, T] of Object.entries(parseLoose(fs.readFileSync(file, 'utf8')))) {
			const min = parseSize(T.minSize), max = parseSize(T.maxSize);
			assert.ok(min && max, `${name}: map size`);
			for (const water of ['none', 'normal', 'islands']) {
				const options = { seed: '7', size: Math.min(108, max.n), levels: max.l, water, mon: 'normal' };
				const map = generate(T, options);
				for (const z of map.Z) assert.ok(map.area[z.id], `${name}, water ${water}: zone ${z.id} is empty`);
				assert.deepStrictEqual(generate(T, options).objs, map.objs, `${name}: same seed, same map`);
			}
		}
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

test('dist/index.html is up to date', () => {
	assert.ok(fs.readFileSync(path.join(__dirname, '..', 'dist', 'index.html'), 'utf8') === build(), 'run npm run build');
});
