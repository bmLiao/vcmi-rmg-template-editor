// Lists every marked parameter, "1.8" or the yellow warning, and checks it in the VCMI source:
//   node scripts/check-support.js <vcmi folder> <release tag> [development commit]
// Writes docs/engine-support.md. Run it again when a new VCMI version is released.
const fs = require('fs'), path = require('path'), { execFileSync, spawnSync } = require('child_process');
const { SETTINGS } = require('../src/data.js');
const { LANG } = require('../src/lang.js'), { NAMES } = require('../src/names.js');
const [vcmi, tag, dev = 'HEAD'] = process.argv.slice(2);
if (!vcmi || !tag) throw Error('usage: node scripts/check-support.js <vcmi folder> <release tag> [development commit]');
const T = { ...LANG['zh-Hant'].strings, ...NAMES['zh-Hant'] }, git = (...a) => execFileSync('git', ['-C', vcmi, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 });
const cache = {}, file = (ref, f) => cache[ref + f] ??= git('show', `${ref}:${f}`);
const TPL = 'lib/rmg/CRmgTemplate.cpp', OBJ = 'lib/rmg/ObjectConfig.cpp', CFG = 'config/gameConfig.json';
// The body of one serializeJson, so that zone, connection and template fields are told apart
const part = (ref, cls) => { const s = file(ref, TPL), i = s.indexOf(`void ${cls}::serializeJson(`); if (i < 0) throw Error(`${cls}::serializeJson not found in ${TPL} at ${ref}`); return s.slice(i, s.indexOf('\n}', i)); };
const Z = 'ZoneOptions', C = 'ZoneConnection', M = 'CRmgTemplate';
const inPart = (cls, re) => ref => re.test(part(ref, cls)), inObj = re => ref => re.test(file(ref, OBJ));

const name = k => { if (!T[k]) throw Error(`no text for ${k}`); return T[k]; };
const page = (...k) => k.map(name).join(' → '), both = k => `${name('tab.zone')}、${page('tab.map', 'sub.obj', k)}`;
// [parameter, where it is in the editor, VCMI file, test]
const NEWER = [
	['區域的 `monsterJoining`', page('tab.zone', 'sub.mon', 'join.title'), TPL, inPart(Z, /monsterJoining/i)],
	['整個模板的 `monsterJoining`', page('tab.map', 'sub.base', 'join.title'), TPL, inPart(M, /monsterJoining/i)],
	['區域的 `townsIgnoreGuards`', page('tab.zone', 'sub.town', 'zone.spread'), TPL, inPart(Z, /"townsIgnoreGuards"/)],
	['整個模板的 `townsIgnoreGuards`', page('tab.map', 'sub.base', 'zone.spread'), TPL, inPart(M, /"townsIgnoreGuards"/)],
	['`penroseTileScale`', page('tab.map', 'sub.base', 'map.edge'), TPL, inPart(M, /"penroseTileScale"/)],
	['`oneWay` 路線', page('tab.conn', 'conn.type'), TPL, inPart(C, /"oneWay"/)],
	['整個模板的 `customObjects`', page('tab.map', 'sub.obj'), TPL, inPart(M, /"customObjects"/)],
	['`customObjects.closeObjects`', both('part.required') + '、寶盒、小屋', OBJ, inObj(/"closeObjects"/)],
	['`customObjects.spellScrolls`', both('part.scrolls'), OBJ, inObj(/"spellScrolls"/)],
	['`customObjects.pandoraBoxes`', both('part.boxes'), OBJ, inObj(/"pandoraBoxes"/)],
	['`customObjects.seerHuts`', both('part.huts'), OBJ, inObj(/"seerHuts"/)],
	['`requiredObjects` 的隨機巢穴', both('part.required'), OBJ, inObj(/parseRandomDwellingLevel/)],
	['`requiredObjects` 的法術卷軸', both('part.required'), OBJ, inObj(/resolver\.requestIdentifierIfFound\(spells\.getModScope\(\), "spell"/)],
	['`requiredObjects` 的潘朵拉的寶盒、預言家的小屋內容', both('part.required'), OBJ, inObj(/box\.config = value\["config"\]/)],
	...Object.entries(SETTINGS).flatMap(([g, o]) => Object.entries(o).filter(([, v]) => v[1]).map(([k]) => [`\`settings.${g}.${k}\``, `${page('tab.map', 'sub.set')} → ${name('gs.' + g)} → ${name(`gs.${g}.${k}`)}`, CFG, ref => new RegExp(`"${k}"\\s*:`).test(file(ref, CFG))])),
];
// Read by VCMI but not used. The test looks for a use outside the file that reads the template and outside the map editor.
const UNUSED = [
	['`townDensity`', 'TownDensity'], ['`castleDensity`', 'CastleDensity'], ['`townTypesLikeZone`', 'TownTypesLikeZone'], ['`townTypesNotLikeZone`', 'TownTypesNotLikeZone'], ['`townTypesRelatedToZoneTerrain`', 'TownTypesRelatedToZoneTerrain'],
	['`visiblePositionX`、`visiblePositionY`', '(get|set)VisiblePosition\\b'], ['`visibleSize`', '(get|set)VisibleSize\\b'],
].map(([n, re], i) => [n, page('tab.zone', ...(i < 2 ? ['sub.town', 'dens.title'] : i < 5 ? ['sub.town', 'old.title'] : ['sub.base', 'pos.title'])) + (i < 5 ? '' : '（有值才顯示）'), re, i < 5 ? '保留' : '保留，唯讀']);
const uses = (ref, re) => { const r = spawnSync('git', ['-C', vcmi, 'grep', '-liE', re, ref, '--', 'lib', 'server', ':!lib/rmg/CRmgTemplate.*'], { encoding: 'utf8' }); if (r.status > 1) throw Error(r.stderr); return r.stdout.trim().split('\n').filter(Boolean).map(l => l.slice(l.indexOf(':') + 1)); };

const id = git('rev-parse', '--short=9', dev).trim(), day = git('log', '-1', '--format=%cs', dev).trim(), yes = b => b ? '有' : '沒有';
const newer = NEWER.map(([n, where, f, has]) => { const a = has(tag), b = has(dev); return { n, where, f, a, b, todo: a ? '**拿掉標記**' : b ? '保留' : '**兩邊都找不到，要人工確認**' }; });
const unused = UNUSED.map(([n, where, re, keep]) => { const a = uses(tag, re), b = uses(dev, re); return { n, where, a, b, todo: a.length ? `**確認後拿掉標記**：${a.join('、')}` : keep }; });
const release = newer.filter(x => x.a).length, use = unused.filter(x => x.a.length).length;
fs.writeFileSync(path.join(__dirname, '..', 'docs', 'engine-support.md'), `# 引擎不支援項目對照表

由 \`scripts/check-support.js\` 產生，請勿手動修改。

關鍵字：更新版本差異、版本差異、版本比對、新版本對照、驚嘆號、引擎不支援、VCMI 更新、1.8.0

- 正式版：VCMI ${tag}
- 開發版：\`${id}\`（${day}）
- 正式版已經有、可以拿掉標記的：${release} 項
- 正式版已經開始使用、需要確認的：${use} 項

編輯器以開發版為準。正式版沒有的參數標「1.8」，VCMI 不使用的參數標黃色驚嘆號。

## 新版本發布後

1. 更新 VCMI 專案並取得新版本的標籤。
2. 重新產生這份表，\`<新版本>\` 換成標籤，例如 \`1.8.0\`：

   \`\`\`bash
   node scripts/check-support.js <VCMI 專案資料夾> <新版本>
   \`\`\`

3. 看「處理」欄。寫著「拿掉標記」的項目，到 \`src/shell.html\` 或 \`src/objects.js\` 移除對應的 \`flag('newer', …)\`。\`settings\` 的項目改用 \`node scripts/update-data.js <VCMI 專案資料夾> <新版本>\` 更新。
4. 比對 VCMI 的 \`lib/rmg/\` 和 \`config/randomMap.json\` 從 \`5f7a0bced\` 之後的修改，區域排列、邊界或道路有變就更新 \`src/rules18.js\`。
5. 把 \`src/lang.js\` 的 \`flag.newer\`、\`docs/parameters.md\`、\`docs/parameters.zh-Hant.md\` 和 \`src/shell.html\` 裡 \`flag()\` 的版本號改成新版本，再執行 \`npm run build\` 和 \`npm test\`。

這份表只檢查原始碼裡有沒有讀取這些參數，不代表已經在遊戲裡測過。拿掉標記的項目如果從程式移除，也要從 \`scripts/check-support.js\` 的清單移除。

## 正式版沒有的參數（${newer.length} 項）

| 參數 | 編輯器裡的位置 | ${tag} | 開發版 | 處理 | VCMI 檔案 |
| --- | --- | --- | --- | --- | --- |
${newer.map(x => `| ${x.n} | ${x.where} | ${yes(x.a)} | ${yes(x.b)} | ${x.todo} | \`${x.f}\` |`).join('\n')}

## VCMI 產生地圖時不使用（${unused.length} 項）

| 參數 | 編輯器裡的位置 | ${tag} | 開發版 | 處理 |
| --- | --- | --- | --- | --- |
${unused.map(x => `| ${x.n} | ${x.where} | ${x.a.length ? '有使用' : '不使用'} | ${x.b.length ? '有使用' : '不使用'} | ${x.todo} |`).join('\n')}
`);
console.log(`docs/engine-support.md: ${newer.length} newer (${release} now in ${tag}), ${unused.length} unused (${use} now used)`);
