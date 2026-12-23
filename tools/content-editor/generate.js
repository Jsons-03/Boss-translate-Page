'use strict';
/* Build static article pages, guide/update lists and sitemap.xml from Markdown content.
   Usage: node tools/content-editor/generate.js [--check] */
const fs = require('fs');
const path = require('path');
const L = require('./lib');

const SITE = L.SITE;
const CONTENT = path.join(SITE, 'content');
const TODAY = '2026-12-22';
const TYPE_DIR = { guide: 'guides', update: 'updates' };
const TYPE_FOLDER = { guides: 'guide', updates: 'update' };

function walkMd(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => f.endsWith('.md')).map(f => path.join(dir, f));
}

function loadPosts() {
  const posts = [];
  for (const folder of ['guides', 'updates']) {
    for (const fp of walkMd(path.join(CONTENT, folder))) {
      const raw = fs.readFileSync(fp, 'utf8');
      const { meta, body } = L.parseFrontMatter(raw);
      const type = meta.type || TYPE_FOLDER[folder];
      const lang = meta.lang === 'en' ? 'en' : 'zh';
      const slug = String(meta.slug || path.basename(fp, '.md')).trim();
      const p = { ...meta, type, lang, slug, body, file: fp, rel: path.relative(SITE, fp).replace(/\\/g, '/') };
      const errors = [];
      if (!p.title) errors.push('missing title');
      if (!p.description) errors.push('missing description');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(p.date || ''))) errors.push('date must be YYYY-MM-DD');
      if (!L.validateSlug(slug)) errors.push('slug must be lowercase letters, digits and hyphens');
      if (!TYPE_DIR[type]) errors.push('type must be guide or update');
      if (errors.length) throw new Error(`${p.rel}: ${errors.join('; ')}`);
      posts.push(p);
    }
  }
  const seen = new Set();
  for (const p of posts) {
    const key = `${p.lang}/${p.type}/${p.slug}`;
    if (seen.has(key)) throw new Error('duplicate article ' + key);
    seen.add(key);
  }
  posts.sort((a, b) => String(b.date).localeCompare(String(a.date)) || a.title.localeCompare(b.title));
  return posts;
}

function listBlock(posts, folder, lang) {
  if (!posts.length) {
    const en = lang === 'en';
    const empty = folder === 'guides'
      ? (en ? 'Guides are being prepared. Published articles will appear here automatically and be added to the sitemap. Planned topics include WhatsApp reply templates, quotation and lead-time emails, Arabic RTL formatting, Brazilian Portuguese usage, and installation and activation walkthroughs.' : '指南内容正在整理中。已发布的文章会自动出现在这里，并同步更新到 sitemap。重点主题包括：WhatsApp 外贸回复模板、报价与交期邮件表达、阿拉伯语 RTL 排版、巴西葡萄牙语用法、安装与激活教程。')
      : (en ? 'Current version: v1.21.0 — USD payments now run through Waffo Pancake with automatic license delivery, alongside CNY QR payments, the local purchase page inside the extension and automatic license detection. Future release notes will be posted here.' : '当前版本：v1.21.0。已上线 Waffo Pancake 美元收款与自动发码，保留人民币扫码付款、扩展内本地购买页与自动检测授权。后续更新日志会发布在这里。');
    return `\n      <div class="empty-state">${empty}</div>\n    `;
  }
  const items = posts.map(p => L.renderCard(p, `${folder}/${p.slug}.html`, lang)).join('\n      ');
  return `\n      ${items}\n    `;
}

function replaceList(html, id, inner) {
  const rx = new RegExp(`(<div class="article-list" id="${id}">\\s*<!-- LIST:START -->)[\\s\\S]*?(<!-- LIST:END --></div>)`);
  if (!rx.test(html)) throw new Error(`list markers not found: #${id}`);
  return html.replace(rx, (_, a, b) => a + inner + b);
}

function buildSitemap(posts) {
  const pairs = [];
  const staticZh = ['', 'product.html', 'features.html', 'pricing.html', 'compare.html', 'how-to-buy.html', 'payment.html', 'contact.html', 'support.html', 'guides.html', 'updates.html', 'terms.html', 'refund.html', 'privacy.html'];
  for (const rel of staticZh) {
    const zh = `${L.BASE}/${rel}`;
    const en = `${L.BASE}/en/${rel}`;
    pairs.push({ loc: zh, alt: [['zh-CN', zh], ['en', en], ['x-default', zh]], lastmod: TODAY });
    pairs.push({ loc: en, alt: [['zh-CN', zh], ['en', en], ['x-default', zh]], lastmod: TODAY });
  }
  const byKey = new Map(posts.map(p => [`${p.lang}/${p.type}/${p.slug}`, p]));
  const done = new Set();
  for (const p of posts) {
    const key = `${p.lang}/${p.type}/${p.slug}`;
    if (done.has(key)) continue;
    const other = byKey.get(`${p.lang === 'zh' ? 'en' : 'zh'}/${p.type}/${p.slug}`);
    const zhUrl = `${L.BASE}/${TYPE_DIR[p.type]}/${p.slug}.html`;
    const enUrl = `${L.BASE}/en/${TYPE_DIR[p.type]}/${p.slug}.html`;
    if (other) {
      done.add(key);
      done.add(`${p.lang === 'zh' ? 'en' : 'zh'}/${p.type}/${p.slug}`);
      const zh = p.lang === 'zh' ? p : other;
      const en = p.lang === 'en' ? p : other;
      const alts = [['zh-CN', zhUrl], ['en', enUrl], ['x-default', zhUrl]];
      pairs.push({ loc: zhUrl, alt: alts, lastmod: zh.date || TODAY });
      pairs.push({ loc: enUrl, alt: alts, lastmod: en.date || TODAY });
    } else {
      done.add(key);
      const loc = p.lang === 'en' ? enUrl : zhUrl;
      pairs.push({ loc, alt: [[p.lang === 'en' ? 'en' : 'zh-CN', loc], ['x-default', loc]], lastmod: p.date || TODAY });
    }
  }
  const esc = L.esc;
  const urls = pairs.map(u => `  <url>\n    <loc>${esc(u.loc)}</loc>\n    <lastmod>${esc(u.lastmod)}</lastmod>\n${u.alt.map(([h, href]) => `    <xhtml:link rel="alternate" hreflang="${h}" href="${esc(href)}"/>`).join('\n')}\n  </url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
}

function compute() {
  const posts = loadPosts();
  const files = new Map();
  const byKey = new Map(posts.map(p => [`${p.lang}/${p.type}/${p.slug}`, p]));
  for (const p of posts) {
    const en = p.lang === 'en';
    const other = byKey.get(`${en ? 'zh' : 'en'}/${p.type}/${p.slug}`);
    const url = `${L.BASE}${en ? '/en' : ''}/${TYPE_DIR[p.type]}/${p.slug}.html`;
    const zhPair = en ? other : p;
    const enPair = en ? p : other;
    const altZh = zhPair ? `${L.BASE}/${TYPE_DIR[p.type]}/${zhPair.slug}.html` : '';
    const altEn = enPair ? `${L.BASE}/en/${TYPE_DIR[p.type]}/${enPair.slug}.html` : '';
    const html = L.renderArticle(p, L.mdToHtml(p.body), { url, altZh, altEn });
    files.set(`${en ? 'en/' : ''}${TYPE_DIR[p.type]}/${p.slug}.html`, html);
  }
  // list pages
  const listDefs = [
    ['guides.html', 'guide-list', 'guides', 'zh'],
    ['updates.html', 'update-list', 'updates', 'zh'],
    ['en/guides.html', 'guide-list', 'guides', 'en'],
    ['en/updates.html', 'update-list', 'updates', 'en']
  ];
  for (const [file, id, folder, lang] of listDefs) {
    const fp = path.join(SITE, file);
    if (!fs.existsSync(fp)) continue;
    const sub = posts.filter(p => (folder === 'guides' ? p.type === 'guide' : p.type === 'update') && p.lang === lang);
    const cur = fs.readFileSync(fp, 'utf8');
    files.set(file, replaceList(cur, id, listBlock(sub, folder, lang)));
  }
  files.set('sitemap.xml', buildSitemap(posts));
  return { files, posts };
}

function main() {
  const check = process.argv.includes('--check');
  const { files, posts } = compute();
  if (check) {
    const diffs = [];
    for (const [rel, content] of files) {
      const fp = path.join(SITE, rel);
      if (!fs.existsSync(fp) || fs.readFileSync(fp, 'utf8') !== content) diffs.push(rel);
    }
    // orphan article pages
    const expected = new Set(files.keys());
    for (const dir of ['guides', 'updates', 'en/guides', 'en/updates']) {
      const d = path.join(SITE, dir);
      if (!fs.existsSync(d)) continue;
      for (const f of fs.readdirSync(d).filter(x => x.endsWith('.html'))) {
        const rel = `${dir}/${f}`;
        if (!expected.has(rel)) diffs.push('orphan ' + rel);
      }
    }
    if (diffs.length) {
      console.error('Content build out of date:\n - ' + diffs.join('\n - '));
      process.exit(1);
    }
    console.log(`content check ok (${posts.length} article(s))`);
    return;
  }
  // write articles / lists / sitemap
  for (const [rel, content] of files) {
    const fp = path.join(SITE, rel);
    fs.mkdirSync(path.dirname(fp), { recursive: true });
    fs.writeFileSync(fp, content, 'utf8');
  }
  // remove stale article html
  const expected = new Set(files.keys());
  for (const dir of ['guides', 'updates', 'en/guides', 'en/updates']) {
    const d = path.join(SITE, dir);
    if (!fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d).filter(x => x.endsWith('.html'))) {
      const rel = `${dir}/${f}`;
      if (!expected.has(rel)) fs.unlinkSync(path.join(d, f));
    }
  }
  console.log(`built ${posts.length} article(s), updated lists and sitemap.xml`);
}
try { main(); } catch (e) { console.error('ERROR: ' + e.message); process.exit(1); }