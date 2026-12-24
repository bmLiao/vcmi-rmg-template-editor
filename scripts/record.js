// Records the pictures of the README from dist/index.html with Chrome: node scripts/record.js [en|zh-Hant] [main|quick|map|show|files|phone]
// "main" is the picture at the top: a phone with captions.
// The page gets its own clock, so every frame is drawn in full however slow the computer is. CHROME sets another browser, and
// FRAMES a folder that also gets every single picture.
const fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
const { Gif, readPng } = require('./gif.js');
const root = path.join(__dirname, '..'), STEP = 70;
const CHROME = process.env.CHROME || { darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', win32: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' }[process.platform] || 'google-chrome';

// Runs in the page before its own script
function setup(lang, phone) {
	localStorage.setItem('rmglang', lang); localStorage.setItem('rmgrules', '{"rules":"1.8","mods":true}');
	let s = 11; Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
	let now = 0, id = 1; const jobs = new Map(), realFrame = requestAnimationFrame.bind(window), owned = new WeakMap();
	performance.now = () => now;
	window.setTimeout = (f, ms = 0, ...a) => (jobs.set(id, { at: now + ms, f: () => f(...a) }), id++);
	window.setInterval = (f, ms, ...a) => (jobs.set(id, { at: now + ms, every: ms, f: () => f(...a) }), id++);
	window.requestAnimationFrame = f => (jobs.set(id, { at: now + 1, f: () => f(now) }), id++);
	window.clearTimeout = window.clearInterval = window.cancelAnimationFrame = i => { jobs.delete(i); };
	const rec = window.rec = {
		async tick(ms) {
			const end = now + ms;
			for (;;) {
				const due = [...jobs].filter(([, j]) => j.at <= end).sort((a, b) => a[1].at - b[1].at || a[0] - b[0])[0];
				if (!due) break;
				const [i, j] = due; now = Math.max(now, j.at);
				if (j.every) j.at += j.every; else jobs.delete(i);
				j.f(); await null;
			}
			now = end;
			for (const a of document.getAnimations()) {
				if (a.playState === 'running') { a.pause(); owned.set(a, 0); }
				if (!owned.has(a)) continue;
				const t = owned.get(a) + ms;
				if (t >= a.effect.getComputedTiming().endTime) { owned.delete(a); a.finish(); } else { owned.set(a, t); a.currentTime = t; }
			}
			await new Promise(r => realFrame(() => realFrame(r)));
		},
		el: q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width, r.height]; },
		// The middle of each zone that the map shows and its number, the largest first
		zones() {
			const m = document.getElementById('map'), r = m.getBoundingClientRect(), tip = document.getElementById('tip'), all = {};
			for (let y = 5; y < 36; y++) for (let x = 1; x < 40; x++) {
				const p = [r.left + r.width * x / 40, r.top + r.height * y / 40];
				m.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse', clientX: p[0], clientY: p[1] }));
				const n = tip.style.display !== 'none' && tip.querySelector('b')?.textContent.match(/(?:Zone|區域|区域) (\d+)/)?.[1];
				if (n) (all[n] ??= []).push(p);
			}
			m.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
			return Object.entries(all).sort((a, b) => b[1].length - a[1].length).map(([id, hits]) => {
				const c = [0, 1].map(i => hits.reduce((s, h) => s + h[i], 0) / hits.length), far = h => Math.hypot(h[0] - c[0], h[1] - c[1]);
				return [...hits.sort((a, b) => far(a) - far(b))[0], id];
			});
		},
		pointer(x, y, down) { const e = rec.mark; if (down && document.querySelector('dialog[open]')) { e.popover = 'manual'; if (e.matches(':popover-open')) e.hidePopover(); e.showPopover(); } e.style.left = x + 'px'; e.style.top = y + 'px'; e.style[phone ? 'opacity' : 'scale'] = phone ? (down ? 1 : 0) : down ? .82 : 1; },
	};
	addEventListener('DOMContentLoaded', () => {
		document.head.insertAdjacentHTML('beforeend', '<style>:focus,:focus-visible{outline:0!important}::-webkit-scrollbar{display:none}html{scrollbar-width:none}</style>');
		const e = rec.mark = document.createElement('div');
		e.style.cssText = 'border:0;padding:0;margin:0;overflow:visible;background:none;width:0;height:0;position:fixed;right:auto;bottom:auto;z-index:99999;pointer-events:none;transform-origin:0 0;left:-50px;top:-50px';
		e.innerHTML = phone ? '<div style="width:40px;height:40px;margin:-20px;box-sizing:border-box;border-radius:50%;background:#fffa;border:2px solid #02182a"></div>'
			: '<svg width="24" height="35" viewBox="0 0 11 16"><path d="M.5.5v13l3-2.8 2 4.6 2-.9-2-4.5h4.2z" fill="#fff" stroke="#000"/></svg>';
		document.documentElement.append(e);
	});
}

async function record(lang, kind) {
	const promo = kind === 'main', phone = promo || kind === 'phone', zoom = promo ? 1.5 : 1;
	const home = fs.mkdtempSync(path.join(os.tmpdir(), 'rmg-record-'));
	const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-pipe', '--no-first-run', '--hide-scrollbars', '--force-color-profile=srgb', '--user-data-dir=' + home, 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
	try {
		let n = 0, rest = Buffer.alloc(0), session; const waiting = new Map();
		chrome.stdio[4].on('data', d => {
			rest = Buffer.concat([rest, d]);
			for (let i; (i = rest.indexOf(0)) >= 0; rest = rest.subarray(i + 1)) { const m = JSON.parse(rest.subarray(0, i)), w = waiting.get(m.id); if (w) { waiting.delete(m.id); m.error ? w[1](Error(m.error.message)) : w[0](m.result); } }
		});
		const send = (method, params = {}) => new Promise((ok, no) => { waiting.set(++n, [ok, no]); chrome.stdio[3].write(JSON.stringify({ id: n, method, params, sessionId: session }) + '\0'); });
		const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
		session = (await send('Target.attachToTarget', { targetId, flatten: true })).sessionId;
		const run = async (f, ...a) => {
			const r = await send('Runtime.evaluate', { expression: `(${f})(...${JSON.stringify(a)})`, awaitPromise: true, returnByValue: true });
			if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
			return r.result.value;
		};
		const size = promo ? [390, 740] : phone ? [390, 720] : [1100, 790], shot = async () => Buffer.from((await send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true })).data, 'base64');
		// The phone around the page, drawn once per caption. Drawn with a black and with a white screen, the difference tells how much of the page shows
		const around = {}; let caption;
		if (promo) {
			await send('Emulation.setDeviceMetricsOverride', { width: 460, height: 900, deviceScaleFactor: zoom, mobile: false });
			for (const [key, [head, line]] of Object.entries(CAPTIONS[lang])) {
				const draw = async color => {
					await send('Page.navigate', { url: 'data:text/html;charset=utf-8,' + encodeURIComponent(`<body style="margin:0;height:900px;background:radial-gradient(circle at 50% 30%,#1d5480,#02182a);color:#fff;font-family:'PingFang TC','Noto Sans TC',system-ui,sans-serif;text-align:center"><div style="height:120px;display:grid;align-content:center;gap:6px"><b style="font-size:30px;color:#ffe08a">${head}</b><span style="font-size:18px">${line}</span></div><div style="position:absolute;left:35px;top:125px;width:390px;height:740px;background:${color};border-radius:36px;box-shadow:0 0 0 9px #0b0f13,0 0 0 11px #54616b,0 14px 40px 8px #0009"></div>`) });
					await new Promise(r => setTimeout(r, 250));
					return readPng(await shot());
				};
				around[key] = { dark: await draw('#000'), light: await draw('#fff') };
			}
		}
		const compose = png => {
			const page = readPng(png), { dark, light } = around[caption], px = Uint32Array.from(dark.px), left = 35 * zoom | 0, top = 125 * zoom | 0;
			for (let y = 0; y < page.h; y++) for (let x = 0; x < page.w; x++) {
				const i = (y + top) * dark.w + x + left, d = dark.px[i], a = ((light.px[i] & 255) - (d & 255)) / 255, c = page.px[y * page.w + x];
				if (a >= .99) px[i] = c;
				else if (a > 0) px[i] = [16, 8, 0].reduce((s, b) => s | Math.min(255, Math.round((d >> b & 255) + (c >> b & 255) * a)) << b, 0);
			}
			return { w: dark.w, h: dark.h, px };
		};
		await send('Emulation.setDeviceMetricsOverride', { width: size[0], height: size[1], deviceScaleFactor: zoom, mobile: phone });
		if (phone) await send('Emulation.setTouchEmulationEnabled', { enabled: true });
		await send('Page.enable');
		await send('Page.addScriptToEvaluateOnNewDocument', { source: `(${setup})(${JSON.stringify(lang)},${phone})` });
		await send('Page.navigate', { url: 'file://' + path.join(root, 'dist/index.html') });
		for (let i = 0; i < 100 && !await run(() => document.getElementById('preset')?.options.length > 0); i++) await new Promise(r => setTimeout(r, 100));
		await new Promise(r => setTimeout(r, 1500));

		const gif = new Gif(promo ? 256 : phone ? 128 : 96); let shots = 0;
		let at = phone ? [size[0] / 2, size[1] / 2] : [size[0] * .5, size[1] * .8], down = false, on = false;
		const frame = async () => {
			await run((x, y, d) => rec.pointer(x, y, d), ...at, down);
			await run(ms => rec.tick(ms), STEP);
			if (!on) return;
			const png = await shot();
			gif.add(promo ? compose(png) : png, STEP / 10);
			if (process.env.FRAMES) fs.writeFileSync(path.join(process.env.FRAMES, `${kind}-${lang}-${String(++shots).padStart(3, '0')}.png`), png);
		};
		const input = type => phone ? type === 'Moved' && !down ? null : send('Input.dispatchTouchEvent', { type: { Pressed: 'touchStart', Moved: 'touchMove', Released: 'touchEnd' }[type], touchPoints: type === 'Released' ? [] : [{ x: at[0], y: at[1] }] })
			: send('Input.dispatchMouseEvent', { type: 'mouse' + type, x: at[0], y: at[1], button: down || type !== 'Moved' ? 'left' : 'none', buttons: down ? 1 : 0, clickCount: type === 'Moved' ? 0 : 1 });
		const hand = {
			run,
			start: () => { on = true; },
			cut: () => { on = false; },
			say: key => { caption = key; },
			wait: async ms => { for (let t = 0; t < ms; t += STEP) await frame(); },
			spot: async q => { return Array.isArray(q) ? q : run(q => rec.el(q), q); },
			zones: () => run(() => rec.zones()),
			move: async (to, ms = 420) => {
				const from = at, k = Math.max(1, Math.round(ms / STEP));
				if (phone && !down) { at = to.slice(0, 2); return; }
				for (let i = 1; i <= k; i++) { const t = i / k, e = t * t * (3 - 2 * t); at = [0, 1].map(j => from[j] + (to[j] - from[j]) * e); await input('Moved'); await frame(); }
			},
			press: async () => { down = true; await input('Pressed'); await frame(); },
			release: async () => { down = false; await input('Released'); await frame(); },
			tap: async (q, ms) => { await hand.move(await hand.spot(q), ms); await hand.press(); await hand.release(); },
			wheel: async dy => { await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: at[0], y: at[1], deltaX: 0, deltaY: dy }); await frame(); },
			// A swipe of the page. The scrolling itself is set, as a real one goes on for an unknown time
			swipe: async (dy, ms = 700) => {
				const y0 = await run(() => scrollY), a = at, k = Math.round(ms / STEP);
				for (let i = 1; i <= k; i++) { const e = 1 - (1 - i / k) ** 3; await run(y => scrollTo(0, y), y0 + dy * e); at = [a[0], a[1] - Math.sign(dy) * 200 * e]; down = i < k * .6; await frame(); }
				down = false;
			},
		};
		await FILMS[kind](hand);
		return gif.end();
	} finally {
		const gone = new Promise(r => chrome.once('exit', r)); chrome.kill(); await gone;
		fs.rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
	}
}

// Closes the questions of the first visit and opens a template
async function open(h, template, zone, size = '144/2') {
	for (let i = 0; i < 4 && await h.run(() => document.getElementById('ask').open); i++) {
		await h.run(() => { (document.querySelector('#ask [data-ask=later]') || document.querySelector('#ask [data-ask=ok]')).click(); });
		await h.wait(200);
	}
	const set = (id, start) => h.run((id, start) => { const e = document.getElementById(id); e.value = [...e.options].find(o => o.text.trim().startsWith(start) || o.value.trim() === start).value; e.dispatchEvent(new Event('change', { bubbles: true })); }, id, start);
	await set('preset', template); await h.wait(200);
	if (size) { await set('vsize', size); await h.wait(1300); }
	await h.run(() => { document.getElementById('tab-zone').click(); });
	await set('selz', zone); await h.wait(1500);
}

const FILMS = {};
const part = async (h, a, b) => { const m = await h.spot('#map'); return [m[0] + m[2] * a, m[1] + m[3] * b]; };

// Dice, the underground, zones, a live change and zooming
FILMS.map = async h => {
	await open(h, 'Worlds at War', '6');
	h.start();
	await h.wait(500);
	for (const ms of [500, 0, 0]) { await h.tap('#roll', ms); await h.wait(1150); }
	await h.tap('#lvl', 500); await h.wait(1300); await h.tap('#lvl', 0); await h.wait(900);
	const seen = await h.zones(), main = seen[0];
	for (const z of [seen[2], seen[1], main]) { await h.move(z, 420); await h.wait(560); }
	await h.press(); await h.release(); await h.wait(500);
	// The size of the zone: the map follows the slider
	const [x, y, w] = await h.spot('#zbox input[type=range]'), v = await h.run(() => { const e = document.querySelector('#zbox input[type=range]'); return (e.value - e.min) / (e.max - e.min); });
	const knob = t => [x - w / 2 + 8 + (w - 16) * t, y];
	await h.move(knob(v), 420); await h.press(); await h.move(knob(.95), 850); await h.wait(280); await h.move(knob(v), 560); await h.release(); await h.wait(200);
	// Closer, and around
	await h.move(main, 420); await h.press(); await h.release(); await h.wait(200); await h.wheel(-100); await h.wait(280); await h.wheel(-100); await h.wait(350);
	await h.move(await part(h, -.3, -.2), 280); await h.press(); await h.move(await part(h, .2, .15), 700); await h.release(); await h.wait(280);
	await h.tap('#zpct', 420); await h.wait(900);
};

// Quick setup: a look at some play styles, another six, and a new template
FILMS.quick = async h => {
	await open(h, 'Worlds at War', '6');
	await h.run(() => { document.getElementById('tab-map').click(); }); await h.wait(300);
	const orbs = () => h.run(() => [...document.querySelectorAll('button.orb:not([data-o=any])')].map(e => `button.orb[data-o=${e.dataset.o}]`));
	h.start();
	await h.wait(400);
	await h.tap('[data-a=quickroll]', 500);
	// The window opened above the pointer
	await h.run(() => { rec.mark.popover = 'manual'; rec.mark.showPopover(); }); await h.wait(2600);
	const first = await orbs(); for (const o of [first[0], first[1]]) { await h.move(await h.spot(o), 420); await h.wait(1000); }
	await h.tap('#pickre', 500); await h.wait(2800);
	const next = await orbs(); await h.tap(next[2], 500); await h.wait(1500);
	// Its colour runs in around the map, and goes with the way back
	await h.tap('#pickgo', 420); await h.wait(4000);
	await h.tap('[data-a=quickback]', 500); await h.wait(1300);
};

// What the map shows, and the terrains of mods
FILMS.show = async h => {
	await open(h, 'Worlds at War', '6');
	h.start();
	await h.wait(300);
	await h.tap('#showbtn', 420); await h.wait(200);
	for (const k of ['loot', 'mine', 'road', 'town']) { await h.tap('#sh' + k, 210); await h.wait(140); }
	await h.wait(500);
	for (const k of ['town', 'road', 'mine', 'loot']) { await h.tap('#sh' + k, 210); await h.wait(70); }
	await h.tap('#showbtn', 350); await h.wait(200);
	await h.tap('#mods', 420); await h.wait(900); await h.tap('#mods', 0); await h.wait(1300);
	await h.move(await part(h, 0, .3), 420); await h.wait(500);
};

// Where templates come from and go to
FILMS.files = async h => {
	await open(h, 'Worlds at War', '6');
	h.start();
	await h.wait(300);
	await h.tap('#tab-map', 420); await h.wait(300);
	for (const a of ['new', 'export']) { await h.tap(`[data-a=${a}]`, 420); await h.wait(1400); await h.tap('#ask [data-ask=""]', 420); await h.wait(200); }
	await h.tap('#tab-zone', 420); await h.wait(500);
};

// Only what a narrow window adds: the floating map
FILMS.phone = async h => {
	await open(h, 'Worlds at War', '6');
	h.start();
	await h.wait(600);
	await h.move([300, 600]); await h.swipe(620, 900); await h.wait(500);
	const m = await h.spot('#map');
	await h.move([m[0], m[1] + 10]); await h.press(); await h.move([90, 95], 1100); await h.release(); await h.wait(400);
	// The slider of the size, with the map following it
	const box = await h.run(() => { const e = document.querySelector('#zbox input[type=range]'), r = e.getBoundingClientRect(); return [r.left, r.top + r.height / 2, r.width, (e.value - e.min) / (e.max - e.min)]; });
	const [x, y, w, v] = box, knob = t => [x + 8 + (w - 16) * t, y];
	await h.move(knob(v)); await h.press(); await h.move(knob(.95), 850); await h.wait(280); await h.move(knob(v), 560); await h.release(); await h.wait(300);
	{ const [a, b, c] = await h.spot('#map'); await h.tap([a - c * .3, b + c * .25]); } await h.wait(900);
	await h.move([300, 300]); await h.swipe(-620, 900); await h.wait(900);
};

// Texts above the phone
const CAPTIONS = {
	'zh-Hant': {
		start: ['隨機地圖模板編輯器', '英雄無敵 3・VCMI、HotA、HD 版'],
		quick: ['挑一種玩法', '馬上得到一張新模板'],
		dye: ['每種玩法，自己的顏色', '像水滴一樣暈開'],
		dice: ['擲骰子，換一張地圖', '同一個模板，不同的配置'],
		level: ['地表、地下一鍵切換', '兩層的配置都看得到'],
		hold: ['長按，看區域內容', '地形、怪物、城鎮、礦和寶物'],
		show: ['只留想看的標籤', '城、路、守衛、礦、寶物都能開關'],
		size: ['拖一下，地圖跟著變', '區域大小即時更新'],
		land: ['換地形，立刻看到', '不用再編輯文字檔'],
		end: ['打開瀏覽器就能用', 'bmliao.github.io/vcmi-rmg-template-editor'],
	},
	en: {
		start: ['Map template editor', 'Heroes III random maps: VCMI, HotA, HD'],
		quick: ['Pick a play style', 'and get a whole new template'],
		dye: ['A colour for every style', 'it runs in like ink in water'],
		dice: ['Roll the dice', 'same template, another layout'],
		level: ['Surface and underground', 'one tap switches the level'],
		hold: ['Long-press a zone', 'terrain, monsters, towns, mines, treasure'],
		show: ['Show what matters', 'towns, roads, guards, mines, treasure'],
		size: ['Drag, and the map follows', 'the size of a zone, live'],
		land: ['Change the terrain', 'no more editing text files'],
		end: ['Runs in your browser', 'bmliao.github.io/vcmi-rmg-template-editor'],
	},
};
FILMS.main = async h => {
	const tap = async (q, after) => { await h.move(await h.spot(q)); await h.press(); await h.wait(70); await h.release(); await h.wait(after); };
	await open(h, 'Worlds at War', '6');
	h.say('start'); h.start(); await h.wait(1500);
	h.say('dice'); for (let i = 0; i < 2; i++) await tap('#roll', 1250);
	h.say('level'); await tap('#lvl', 1500); await tap('#lvl', 1100);
	h.say('hold');
	const seen = await h.zones(), main = seen.find(z => ['6', '7', '8'].includes(z[2]));
	if (!main) throw Error('no zone with its own terrain on the surface: ' + seen.map(z => z[2]));
	await h.move(seen[1]); await h.press(); await h.wait(1050); await h.move(seen[2], 700); await h.wait(500); await h.release(); await h.wait(200);
	h.say('show'); await tap('#showbtn', 250);
	for (const k of ['loot', 'mine', 'town']) await tap('#sh' + k, 210);
	await tap('#showbtn', 1100); await tap('#showbtn', 210);
	for (const k of ['town', 'mine', 'loot']) await tap('#sh' + k, 70);
	await tap('#showbtn', 300);
	h.say('size'); await tap(main, 900); await h.move([300, 640]); await h.swipe(620, 840); await h.wait(300);
	const [x, y, w, v] = await h.run(() => { const e = document.querySelector('#zbox input[type=range]'), r = e.getBoundingClientRect(); return [r.left, r.top + r.height / 2, r.width, (e.value - e.min) / (e.max - e.min)]; }), knob = t => [x + 8 + (w - 16) * t, y];
	await h.move(knob(v)); await h.press(); await h.move(knob(.95), 1000); await h.wait(500); await h.move(knob(.6), 600); await h.release(); await h.wait(400);
	// The floating map covers the button of the terrains, so it is moved first
	const m = await h.spot('#map'); await h.move(m); await h.press(); await h.move([90, 95], 1000); await h.release(); await h.wait(250);
	h.say('land'); await tap('#pop-set-terr', 500); await tap('#ch-terr-lava', 350); await tap('#ch-terr-' + { 6: 'swamp', 7: 'dirt', 8: 'rough' }[main[2]], 350); await tap('#sheetend', 1000);
	await h.move([300, 300]); await h.swipe(-620, 840); await h.wait(900);
	// Last, a whole new template. Not recorded: the changes are discarded, as they would bring up a question, and windows are
	// opened until Inferno, which has an underground, is in the next one
	h.cut();
	const click = q => h.run(q => { document.querySelector(q).click(); }, q);
	await click('#tab-map'); await h.wait(300); await click('#revert'); await h.wait(300); await click('#ask [data-ask=yes]'); await h.wait(5000);
	for (let i = 0; ; i++) {
		if (i === 30) throw Error('Inferno does not turn up');
		await click('[data-a=quickroll]'); await h.wait(1700); await click('#pickx'); await h.wait(300);
		if (await h.run(() => JSON.parse(sessionStorage.getItem('rmgtpl1')).setup.pile.slice(6, 12).includes('hell'))) break;
	}
	h.say('quick'); h.start(); await h.wait(500);
	const [, by] = await h.spot('[data-a=quickroll]'); await h.move([300, 600]); await h.swipe(by - 470, 700); await h.wait(250);
	await tap('[data-a=quickroll]', 2000); await tap('button.orb[data-o=hell]', 1700);
	// Behind the window the page goes to its top, where the colour runs in
	await h.run(() => { scrollTo(0, 0); }); await tap('#pickgo', 3300); await tap('#lvl', 1500);
	// Another one with a colour that is far from red. The window is already open when the recording goes on
	h.cut(); let next;
	for (let i = 0; !next; i++) {
		if (i === 10) throw Error('no play style with a colour of its own');
		if (i) { await click('#pickx'); await h.wait(300); }
		await click('[data-a=quickroll]'); await h.wait(2300);
		next = await h.run(() => ['magic', 'forest', 'city', 'open', 'gates', 'isles', 'dragons'].find(k => document.querySelector(`button.orb[data-o=${k}]`)));
	}
	h.say('dye'); h.start(); await h.wait(500); await tap(`button.orb[data-o=${next}]`, 1100); await tap('#pickgo', 3300);
	h.say('end'); await h.wait(2600);
};

(async () => {
	const t0 = Date.now(), [, , lang, kind] = process.argv;
	await Promise.all(['en', 'zh-Hant'].filter(l => !lang || l === lang).flatMap(l => Object.keys(FILMS).filter(k => !kind || k === kind).map(async k => {
		const file = path.join(root, 'docs/images', `${k}-${l}.gif`), data = await record(l, k);
		fs.writeFileSync(file, data);
		console.log(path.relative(root, file), (data.length / 1048576).toFixed(1) + ' MB', Math.round((Date.now() - t0) / 1000) + ' s');
	})));
})().catch(e => { console.error(e); process.exit(1); });
