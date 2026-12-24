// Builds dist/index.html, one self-contained page, from src/ and templates/.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const read = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
const { parseLoose } = require('../src/core.js');
const { LANG, slots } = require('../src/lang.js'), { NAMES } = require('../src/names.js');

// Order of the template menu. The first one opens by default (see start0 in shell.html); its sizes include maps with an underground.
const PRESETS = ['worldsAtWar', 'jebusCross', 'golemsAplenty', '4sm0d', 'diamond'];

function checkLanguages() {
	const en = LANG.en.strings;
	const check = (file, code, strings, en) => {
		for (const [key, text] of Object.entries(strings))
			if (!(key in en) || slots(text) !== slots(en[key]) || /[<>"]/.test(text))
				throw Error(`src/${file}: ${code} ${key}`);
	};
	for (const code in LANG) check('lang.js', code, LANG[code].strings, en);
	for (const code in NAMES) check('names.js', code, NAMES[code], NAMES.en);
}

function build() {
	checkLanguages();
	const presets = Object.assign({}, ...PRESETS.map(f => parseLoose(read('templates', f + '.json'))));
	const script = f => read('src', f).replace(/^if\(typeof module.*$/m, '');
	const icon = 'data:image/svg+xml,' + read('src', 'icon.svg').trim().replace(/"/g, "'").replace(/[<>#%]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
	return read('src', 'shell.html')
		.replaceAll('/*ICON*/', () => icon)
		.replace('/*CORE*/', () => script('rules18.js') + script('core.js'))
		.replace('/*LANG*/', () => script('lang.js') + script('names.js') + script('data.js') + script('export.js') + script('quick.js'))
		.replace('/*OBJECTS*/', () => script('objects.js'))
		.replace('/*PRESETS*/', () => JSON.stringify(presets).replace(/</g, '\\u003c'));
}

if (require.main === module) {
	fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
	fs.writeFileSync(path.join(root, 'dist', 'index.html'), build());
	console.log('dist/index.html');
}
module.exports = { build };
