// Compares the same templates in the formats of VCMI, HD and HotA, and checks that converted templates survive a round trip.
// node scripts/compare-formats.js <folder>...   Folders are read like in the editor: VCMI's Mods, or the game folder of HotA or HD.
const fs = require('fs'), path = require('path');
const { findTemplates, resolve, parseSize, generate } = require('../src/core.js');
const { toH3, fromH3 } = require('../src/export.js'), { IDS } = require('../src/data.js');

const table = s => fromH3(s, IDS);
const WANTED = /(^|\/)(mod\.json|content\.zip|rmg\.txt)$|\.h3t$|\/content\/.*\.json$/i;

function filesIn(top) {
	const out = [], walk = (dir, at, depth) => {
		for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
			const file = path.join(dir, e.name), p = `${at}/${e.name}`;
			if (e.isDirectory()) { if (depth < 9) walk(file, p, depth + 1); }
			else if (WANTED.test(p)) out.push({ path: p, size: e.size, get blob() { return new Blob([fs.readFileSync(file)]); }, text: async () => fs.readFileSync(file, 'utf8') });
		}
	};
	walk(top, path.basename(top), 0);
	return out;
}

// What a template means, without the ways to write it: same-as links are followed and defaults filled in
const list = a => [...a].map(x => String(x).split(':').pop()).sort().join(' ');
const towns = o => ['towns', 'castles', 'townDensity', 'castleDensity'].map(k => +o[k] || 0).join();
function meaning(T) {
	const out = { size: [T.minSize, T.maxSize].map(s => { const p = parseSize(s); return p && (p.n / 36) ** 2 * p.l; }).join('-'), players: `${T.players}+${T.humans || 0}` };
	const Z = resolve(T), all = k => Z.map(z => `${z.id}:${k(z)}`).join(' | ');
	Object.assign(out, {
		zones: all(z => z.type), 'zone size': all(z => z.size), owner: all(z => z.owner), 'player towns': all(z => towns(z.pt)), 'neutral towns': all(z => towns(z.nt)),
		'town types': all(z => list(z.ta) + '/' + list(z.tb)), terrain: all(z => z.match + ' ' + list(z.terr) + '/' + list(z.ban)), monsters: all(z => z.mon), 'monster types': all(z => list(z.ma) + '/' + list(z.mb)),
		mines: all(z => ['wood', 'ore', 'mercury', 'sulfur', 'crystal', 'gems', 'gold'].map(k => +z.mines[k] || 0)),
		treasure: all(z => z.treasure.filter(t => t.max && t.density).map(t => [t.min, t.max, t.density].join('-')).sort()), level: all(z => z.forced),
		links: (T.connections || []).map(c => [...[+c.a, +c.b].sort((a, b) => a - b), +c.guard || 0, c.type || 'guarded'].join('-')).sort().join(' | '),
		bans: ['Heroes', 'Artifacts', 'Spells', 'Skills'].map(k => list(T['banned' + k] || []) + '/' + list(T['enabled' + k] || [])).join(' | '),
	});
	return out;
}
const differing = (A, B) => { const a = meaning(A), b = meaning(B); return Object.keys(a).filter(k => a[k] !== b[k]); };
const count = (into, keys) => keys.forEach(k => into[k] = (into[k] || 0) + 1);
const table2 = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ') || '-';

(async () => {
	const by = { VCMI: [], HD: [], HotA: [] };
	for (const dir of process.argv.slice(2)) {
		const { found, bad } = await findTemplates(filesIn(dir), table);
		for (const f of found) by[['HD', 'HotA'].includes(f.mod) && f.from ? f.mod : 'VCMI'].push(f);
		console.log(`${dir}: ${found.length} templates, ${bad} files could not be read`);
	}
	for (const kind of ['HD', 'HotA']) {
		const lost = {}, trip = {}, fail = [];
		for (const { name, T, lost: l } of by[kind]) {
			count(lost, l);
			try {
				generate(T, { seed: '7', size: Math.min(108, parseSize(T.maxSize).n), levels: 1, water: 'none', mon: 'normal' });
				const [back] = fromH3(toH3(T, name, 'h3t', IDS).text, IDS);
				count(trip, differing(T, back.T));
			} catch (e) { fail.push(`${name}: ${e.message}`); }
		}
		console.log(`\n${kind}: ${by[kind].length} converted\n  left out: ${table2(lost)}\n  changed by export to .h3t and back: ${table2(trip)}\n  failed: ${fail.length ? fail.slice(0, 10).join('; ') : 'none'}`);
	}
	const key = s => s.toLowerCase().replace(/^\[hota\]|^mt_/, '').replace(/[^a-z0-9]/g, '');
	for (const [a, b] of [['VCMI', 'HD'], ['VCMI', 'HotA'], ['HD', 'HotA']]) {
		const diff = {}, seen = new Map(by[b].map(f => [key(f.name), f]));
		let n = 0, same = 0;
		const lines = [];
		for (const f of by[a]) {
			const g = seen.get(key(f.name));
			if (!g) continue;
			n++;
			const d = differing(f.T, g.T);
			if (!d.length) same++;
			count(diff, d);
			lines.push(`  ${f.name}: ${d.join(', ') || 'same'}`);
			if (process.env.DETAIL && f.name === process.env.DETAIL) { const x = meaning(f.T), y = meaning(g.T); for (const k of d) console.log(`${k}\n  ${a}: ${x[k]}\n  ${b}: ${y[k]}`); }
		}
		console.log(`\n${a} and ${b}: ${n} templates with the same name, ${same} the same\n  differences: ${table2(diff)}\n${lines.join('\n')}`);
	}
})();
