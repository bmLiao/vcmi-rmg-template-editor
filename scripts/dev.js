// Live preview: serves the page on this computer (HOST=0.0.0.0: also to other devices in the network, see npm run phone), rebuilds it when src/ or templates/ change and reloads the open page.
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), port = +process.env.PORT || 8123, host = process.env.HOST || '127.0.0.1', open = new Set();
// Added to the served page only, never to dist/index.html. A live reload skips the page's question about unsaved changes, which would hold it up; the capturing listener runs before the one of the page.
const LIVE = `<script>{let up,live;const go=()=>{live=1;location.reload()};addEventListener('beforeunload',e=>{if(live)e.stopImmediatePropagation()},true);const s=new EventSource('/live');s.onmessage=go;s.onopen=()=>{if(up)go();up=1}}</script>`;

let page = '';
function rebuild() {
	for (const f in require.cache) if (f.startsWith(path.join(root, 'src')) || f.endsWith('build.js')) delete require.cache[f];
	page = require('./build.js').build();
	fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
	fs.writeFileSync(path.join(root, 'dist', 'index.html'), page);
}
rebuild();

let wait;
for (const dir of ['src', 'templates'])
	fs.watch(path.join(root, dir), () => {
		clearTimeout(wait);
		wait = setTimeout(() => {
			// A half-finished edit must not stop the server; the page keeps the last working version
			try { rebuild(); console.log('rebuilt'); for (const r of open) r.write('data: 1\n\n'); } catch (e) { console.error(e.message); }
		}, 200);
	});

http.createServer((q, r) => {
	if (q.url === '/live') {
		r.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
		r.write(':\n\n'); open.add(r); q.on('close', () => open.delete(r));
	} else if (q.url.split('?')[0] === '/') {
		r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
		r.end(page + LIVE);
	} else { r.writeHead(404); r.end(); }
}).listen(port, host, () => console.log(`http://localhost:${port}`));
