// A small GIF writer for scripts/record.js: takes PNG screenshots, stores only what changed since the last one.
const zlib = require('zlib');

// 8-bit RGB or RGBA, not interlaced, as Chrome writes them
function readPng(buf) {
	let at = 8, w, h, bpp;
	const parts = [];
	while (at < buf.length) {
		const size = buf.readUInt32BE(at), type = buf.toString('latin1', at + 4, at + 8), body = buf.subarray(at + 8, at + 8 + size);
		if (type === 'IHDR') {
			w = body.readUInt32BE(0); h = body.readUInt32BE(4); bpp = { 2: 3, 6: 4 }[body[9]];
			if (body[8] !== 8 || !bpp || body[12]) throw Error('Unexpected PNG');
		} else if (type === 'IDAT') parts.push(body);
		at += size + 12;
	}
	const raw = zlib.inflateSync(Buffer.concat(parts)), line = w * bpp, out = Buffer.alloc(line * h), px = new Uint32Array(w * h);
	for (let y = 0; y < h; y++) {
		const filter = raw[y * (line + 1)], from = y * (line + 1) + 1, to = y * line;
		for (let x = 0; x < line; x++) {
			const a = x < bpp ? 0 : out[to + x - bpp], b = y ? out[to + x - line] : 0, c = x < bpp || !y ? 0 : out[to + x - line - bpp];
			let add = 0;
			if (filter === 1) add = a;
			else if (filter === 2) add = b;
			else if (filter === 3) add = (a + b) >> 1;
			else if (filter === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); add = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
			out[to + x] = raw[from + x] + add;
		}
	}
	for (let i = 0, p = 0; i < px.length; i++, p += bpp) px[i] = out[p] << 16 | out[p + 1] << 8 | out[p + 2];
	return { w, h, px };
}

// Median cut over the colours that occur, weighted by how often
function palette(count, max) {
	const all = [...count].map(([c, n]) => [c >> 16, c >> 8 & 255, c & 255, n, c]);
	const box = list => {
		let best = 0, axis = 0, n = 0;
		for (const c of list) n += c[3];
		for (let i = 0; i < 3; i++) {
			let lo = 255, hi = 0;
			for (const c of list) { if (c[i] < lo) lo = c[i]; if (c[i] > hi) hi = c[i]; }
			if (hi - lo > best) { best = hi - lo; axis = i; }
		}
		return { list, axis, score: best * Math.sqrt(n) };
	};
	const boxes = [box(all)];
	while (boxes.length < max) {
		let k = 0;
		for (let i = 1; i < boxes.length; i++) if (boxes[i].score > boxes[k].score) k = i;
		if (!boxes[k].score) break;
		const { list, axis } = boxes[k];
		list.sort((a, b) => a[axis] - b[axis]);
		let half = 0, cut = 0;
		for (const c of list) half += c[3] / 2;
		while (cut < list.length - 1 && half > 0) half -= list[cut++][3];
		cut = Math.max(1, cut);
		boxes.splice(k, 1, box(list.slice(0, cut)), box(list.slice(cut)));
	}
	const colors = [], index = new Map();
	for (const { list } of boxes) {
		const sum = [0, 0, 0, 0];
		for (const c of list) { for (let i = 0; i < 3; i++) sum[i] += c[i] * c[3]; sum[3] += c[3]; index.set(c[4], colors.length); }
		colors.push(sum.slice(0, 3).map(v => Math.round(v / sum[3])));
	}
	return { colors, index };
}

function lzw(px, bits) {
	const out = [], clear = 1 << bits, end = clear + 1;
	let table = new Map(), next = end + 1, size = bits + 1, acc = 0, have = 0;
	const put = code => { acc |= code << have; have += size; while (have >= 8) { out.push(acc & 255); acc >>>= 8; have -= 8; } };
	put(clear);
	let cur = px[0];
	for (let i = 1; i < px.length; i++) {
		const key = cur << 8 | px[i], hit = table.get(key);
		if (hit !== undefined) { cur = hit; continue; }
		put(cur);
		if (next < 4096) { if (next === 1 << size) size++; table.set(key, next++); }
		else { put(clear); table = new Map(); next = end + 1; size = bits + 1; }
		cur = px[i];
	}
	put(cur);
	if (next === 1 << size && size < 12) size++;
	put(end);
	if (have) out.push(acc & 255);
	const blocks = [Buffer.from([bits])];
	for (let i = 0; i < out.length; i += 255) { const b = out.slice(i, i + 255); blocks.push(Buffer.from([b.length, ...b])); }
	return Buffer.concat([...blocks, Buffer.from([0])]);
}

class Gif {
	constructor(colors = 128) { this.colors = colors; this.frames = []; this.last = null; }
	add(png, cs) {
		const { w, h, px } = Buffer.isBuffer(png) ? readPng(png) : png, old = this.last;
		let x0 = w, y0 = h, x1 = -1, y1 = -1;
		for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (!old || old[i] !== px[i]) {
			if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y;
		}
		if (x1 < 0) { this.frames.at(-1).cs += cs; return; }
		this.w = w; this.h = h; this.last = px;
		const fw = x1 - x0 + 1, fh = y1 - y0 + 1, count = new Map();
		for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * w + x; if (!old || old[i] !== px[i]) count.set(px[i], (count.get(px[i]) || 0) + 1); }
		const { colors, index } = palette(count, this.colors - 1), clear = colors.length, bits = Math.max(2, Math.ceil(Math.log2(clear + 1))), idx = new Uint8Array(fw * fh);
		for (let y = 0, o = 0; y < fh; y++) for (let x = 0; x < fw; x++, o++) { const i = (y + y0) * w + x + x0; idx[o] = old && old[i] === px[i] ? clear : index.get(px[i]); }
		const table = Buffer.alloc(3 << bits);
		colors.forEach((c, i) => table.set(c, i * 3));
		const head = Buffer.from([0x2c, x0 & 255, x0 >> 8, y0 & 255, y0 >> 8, fw & 255, fw >> 8, fh & 255, fh >> 8, 0x80 | bits - 1]);
		this.frames.push({ cs, clear, data: Buffer.concat([head, table, lzw(idx, bits)]) });
	}
	end() {
		const { w, h } = this, out = [Buffer.from('GIF89a'), Buffer.from([w & 255, w >> 8, h & 255, h >> 8, 0x70, 0, 0]), Buffer.from('\x21\xff\x0bNETSCAPE2.0\x03\x01\0\0\0', 'latin1')];
		for (const f of this.frames) out.push(Buffer.from([0x21, 0xf9, 4, 0x05, f.cs & 255, f.cs >> 8, f.clear, 0]), f.data);
		return Buffer.concat([...out, Buffer.from([0x3b])]);
	}
}
module.exports = { Gif, readPng };
