const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const { findTemplates, generate, parseLoose, parseSize, rootOf } = require('../src/core.js');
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

test('dist/index.html is up to date', () => {
	assert.ok(fs.readFileSync(path.join(__dirname, '..', 'dist', 'index.html'), 'utf8') === build(), 'run npm run build');
});
