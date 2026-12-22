'use strict';
/* Local content editor for Boss Translator website.
   Usage: node tools/content-editor/server.js [port]   (default 8788) */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const L = require('./lib');

const SITE = L.SITE;
const PORT = Number(process.argv[2] || 8788);
const GEN = path.join(__dirname, 'generate.js');
const FOLDERS = { guide: 'guides', update: 'updates' };
const EDITOR = path.join(__dirname, 'editor.html');

function send(res, code, obj, type) {
  const body = type ? obj : JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': type || 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let buf = '';
    req.on('data', c => { buf += c; if (buf.length > 2e6) { reject(new Error('payload too large')); req.destroy(); } });
    req.on('end', () => { try { resolve(buf ? JSON.parse(buf) : {}); } catch (e) { reject(new Error('invalid JSON')); } });
    req.on('error', reject);
  });
}
function contentPath(rel) {
  const fp = path.resolve(SITE, 'content', rel);
  if (!fp.startsWith(path.join(SITE, 'content') + path.sep)) throw new Error('bad path');
  return fp;
}
function listPosts() {
  const out = [];
  for (const folder of ['guides', 'updates']) {
    const dir = path.join(SITE, 'content', folder);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.md'))) {
      try {
        const { meta } = L.parseFrontMatter(fs.readFileSync(path.join(dir, f), 'utf8'));
        out.push({ file: `${folder}/${f}`, folder, filename: f, slug: meta.slug || f.replace(/(\.en)?\.md$/, ''), title: meta.title || '', description: meta.description || '', date: meta.date || '', lang: meta.lang === 'en' ? 'en' : 'zh', type: meta.type || (folder === 'guides' ? 'guide' : 'update') });
      } catch (e) {}
    }
  }
  out.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  return out;
}
function run(args) {
  const r = spawnSync('git', args, { cwd: SITE, encoding: 'utf8' });
  return { ok: r.status === 0, out: (r.stdout || '').trim(), err: (r.stderr || '').trim(), status: r.status };
}
function build() {
  const r = spawnSync(process.execPath, [GEN], { cwd: SITE, encoding: 'utf8' });
  if (r.status !== 0) throw new Error((r.stderr || r.stdout || 'content build failed').trim());
  return (r.stdout || '').trim();
}

const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://127.0.0.1:' + PORT);
    if (req.method === 'GET' && (u.pathname === '/' || u.pathname === '/editor.html')) {
      return send(res, 200, fs.readFileSync(EDITOR, 'utf8'), 'text/html; charset=utf-8');
    }
    if (req.method === 'GET' && u.pathname === '/api/list') return send(res, 200, { ok: true, posts: listPosts() });
    if (req.method === 'GET' && u.pathname === '/api/get') {
      const rel = u.searchParams.get('file') || '';
      const fp = contentPath(rel);
      if (!fs.existsSync(fp)) return send(res, 404, { ok: false, error: 'not found' });
      return send(res, 200, { ok: true, raw: fs.readFileSync(fp, 'utf8'), file: rel });
    }
    if (req.method === 'POST' && u.pathname === '/api/preview') {
      const body = await readBody(req);
      const meta = { title: body.title || '', description: body.description || '', slug: body.slug || '', date: body.date || '', lang: body.lang === 'en' ? 'en' : 'zh', type: body.type === 'update' ? 'update' : 'guide' };
      const html = L.mdToHtml(body.body || '');
      const seo = L.seoCheck(meta, body.body || '');
      const words = String(body.body || '').replace(/[#>*`\-\[\]()|]/g, ' ').trim().split(/\s+/).filter(Boolean).length;
      return send(res, 200, { ok: true, html, seo, words });
    }
    if (req.method === 'POST' && u.pathname === '/api/save') {
      const body = await readBody(req);
      const type = body.type === 'update' ? 'update' : 'guide';
      const lang = body.lang === 'en' ? 'en' : 'zh';
      const slug = String(body.slug || '').trim();
      const title = String(body.title || '').trim();
      const description = String(body.description || '').trim();
      const date = String(body.date || '').trim();
      if (!title) return send(res, 400, { ok: false, error: '请填写标题 / Title is required' });
      if (!L.validateSlug(slug)) return send(res, 400, { ok: false, error: 'Slug 只能使用小写字母、数字和连字符 / Invalid slug' });
      if (!description) return send(res, 400, { ok: false, error: '请填写描述 / Description is required' });
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return send(res, 400, { ok: false, error: '日期格式须为 YYYY-MM-DD / Invalid date' });
      const folder = FOLDERS[type];
      const dir = path.join(SITE, 'content', folder);
      fs.mkdirSync(dir, { recursive: true });
      const filename = `${slug}${lang === 'en' ? '.en' : ''}.md`;
      const rel = `${folder}/${filename}`;
      const fp = path.join(dir, filename);
      const meta = { title, slug, description, date, lang, type };
      if (body.tags) meta.tags = String(body.tags).split(',').map(s => s.trim()).filter(Boolean);
      fs.writeFileSync(fp, L.stringifyFrontMatter(meta, body.body || ''), 'utf8');
      const buildMsg = build();
      const action = body.action || 'build';
      const result = { ok: true, file: rel, build: buildMsg, committed: false, pushed: false, git: [] };
      if (action === 'commit' || action === 'push') {
        run(['add', '-A']);
        let c = run(['commit', '-m', `content: publish ${type} "${title}" (${lang})`]);
        if (c.ok) { result.committed = true; result.git.push(c.out); }
        else if (/nothing to commit/i.test(c.out + c.err)) { result.git.push('没有新的变更可提交 (nothing to commit)'); }
        else return send(res, 500, { ok: false, error: 'git commit 失败: ' + (c.err || c.out), file: rel });
        if (action === 'push') {
          const p = run(['push', 'origin', 'main']);
          if (!p.ok) return send(res, 500, { ok: false, error: 'git push 失败: ' + (p.err || p.out), file: rel, committed: true });
          result.pushed = true; result.git.push(p.err || p.out || 'pushed');
        }
      }
      return send(res, 200, result);
    }
    return send(res, 404, { ok: false, error: 'not found' });
  } catch (e) {
    return send(res, 500, { ok: false, error: e.message });
  }
});
server.listen(PORT, '127.0.0.1', () => console.log(`Boss Translator content editor: http://127.0.0.1:${PORT}`));