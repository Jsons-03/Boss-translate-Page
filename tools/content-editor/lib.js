'use strict';
/* Boss Translator content library: front matter, Markdown, SEO checks and article HTML. */
const fs = require('fs');
const path = require('path');
const SITE = path.resolve(__dirname, '..', '..');
const BASE = 'https://boss-translator.online';
const SITE_NAME_ZH = 'Boss翻译助手';
const SITE_NAME_EN = 'Boss Translator';

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function safeUrl(u) {
  u = String(u || '').trim();
  if (/^(https?:|mailto:|\/|\.\.?\/|#)/i.test(u)) return esc(u);
  return '#';
}

function parseFrontMatter(raw) {
  raw = raw.replace(/^\uFEFF/, '');
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { meta: {}, body: raw.trim() };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const mm = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!mm) continue;
    let val = mm[2].trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1).replace(/\\"/g, '"');
    if (val.startsWith('[') && val.endsWith(']')) {
      try { val = JSON.parse(val); } catch (e) { val = val.slice(1, -1).split(',').map(s => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean); }
    }
    meta[mm[1]] = val;
  }
  return { meta, body: raw.slice(m[0].length).trim() };
}

function stringifyFrontMatter(meta, body) {
  const order = ['title', 'slug', 'description', 'date', 'lang', 'type', 'tags'];
  const keys = [...new Set([...order.filter(k => meta[k] != null && meta[k] !== ''), ...Object.keys(meta).filter(k => !order.includes(k) && meta[k] != null && meta[k] !== '')])];
  const lines = keys.map(k => `${k}: ${Array.isArray(meta[k]) ? JSON.stringify(meta[k]) : String(meta[k]).replace(/\r?\n/g, ' ')}`);
  return `---\n${lines.join('\n')}\n---\n\n${String(body || '').trim()}\n`;
}

function inline(text) {
  let s = esc(text);
  s = s.replace(/`([^`]+)`/g, (_, c) => `<code>${c}</code>`);
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;([^&]*)&quot;)?\)/g, (_, alt, u, t) => `<img src="${safeUrl(u)}" alt="${alt}"${t ? ` title="${t}"` : ''} loading="lazy">`);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;([^&]*)&quot;)?\)/g, (_, label, u, t) => {
    const url = safeUrl(u);
    const ext = /^https?:\/\//i.test(u) ? ' target="_blank" rel="noopener"' : '';
    return `<a href="${url}"${ext}${t ? ` title="${t}"` : ''}>${label}</a>`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  return s;
}

function mdToHtml(md) {
  const lines = String(md || '').replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (/^```/.test(line)) {
      const lang = line.slice(3).trim();
      const buf = []; i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++;
      out.push(`<pre${lang ? ` data-lang="${esc(lang)}"` : ''}><code>${esc(buf.join('\n'))}</code></pre>`);
      continue;
    }
    if (!line.trim()) { i++; continue; }
    let h = line.match(/^(#{1,4})\s+(.+)$/);
    if (h) {
      const lv = Math.min(Math.max(h[1].length + 1, 2), 4); // body h1 # is rendered as h2 (page h1 is title)
      out.push(`<h${lv}>${inline(h[2].trim())}</h${lv}>`); i++; continue;
    }
    if (/^(-{3,}|\*{3,})$/.test(line.trim())) { out.push('<hr>'); i++; continue; }
    if (/^>\s?/.test(line)) {
      const buf = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ''));
      out.push(`<blockquote>${inline(buf.join(' '))}</blockquote>`);
      continue;
    }
    if (/^\s*([-*+]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\.\s+/.test(line);
      const tag = ordered ? 'ol' : 'ul';
      const items = [];
      while (i < lines.length && /^\s*([-*+]|\d+\.)\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*([-*+]|\d+\.)\s+/, '')); i++;
      }
      out.push(`<${tag}>${items.map(t => `<li>${inline(t)}</li>`).join('')}</${tag}>`);
      continue;
    }
    if (/^\|.+\|\s*$/.test(line) && i + 1 < lines.length && /^\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
      const rows = [line, lines[i + 1]]; i += 2;
      while (i < lines.length && /^\|.+\|\s*$/.test(lines[i])) rows.push(lines[i++]);
      const cells = r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => inline(c.trim()));
      const head = cells(rows[0]);
      const body = rows.slice(2).map(r => cells(r));
      out.push(`<table><thead><tr>${head.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${body.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
      continue;
    }
    const para = [line.trim()]; i++;
    while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|```|>\s?|\s*([-*+]|\d+\.)\s+|-{3,})/.test(lines[i])) para.push(lines[i++].trim());
    out.push(`<p>${inline(para.join(' '))}</p>`);
  }
  return out.join('\n');
}

function validateSlug(slug) { return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(slug || '')); }

function seoCheck(meta, body) {
  const res = [];
  const add = (ok, msg) => res.push({ ok: !!ok, msg });
  const title = String(meta.title || '');
  const desc = String(meta.description || '');
  const lang = meta.lang === 'en' ? 'en' : 'zh';
  const zh = /[\u4e00-\u9fff]/.test(title + desc + body);
  add(title.length >= (lang === 'en' ? 20 : 10) && title.length <= (lang === 'en' ? 70 : 36), lang === 'en' ? `Title length ${title.length} (recommended 20–70 chars)` : `标题长度 ${title.length}（建议 10–36 字）`);
  add(desc.length >= (lang === 'en' ? 70 : 40) && desc.length <= (lang === 'en' ? 170 : 110), lang === 'en' ? `Description length ${desc.length} (recommended 70–170 chars)` : `描述长度 ${desc.length}（建议 40–110 字）`);
  add(validateSlug(meta.slug), lang === 'en' ? 'Slug uses lowercase letters, digits and hyphens' : 'Slug 仅使用小写字母、数字和连字符');
  add(/^\d{4}-\d{2}-\d{2}$/.test(String(meta.date || '')), lang === 'en' ? 'Date is YYYY-MM-DD' : '日期格式为 YYYY-MM-DD');
  add(!(lang === 'en' && zh), lang === 'en' ? 'English article should not contain Chinese characters' : '中文文章应包含中文内容');
  add(String(body || '').replace(/\s/g, '').length >= 300, lang === 'en' ? 'Body has at least ~300 characters' : '正文至少约 300 字');
  add(/^#{2,3}\s+/m.test(String(body || '')), lang === 'en' ? 'Body uses at least one H2/H3 section' : '正文至少包含一个 H2/H3 小标题');
  return res;
}

const NAV = [
  ['/product.html', '产品介绍', 'Product'],
  ['/features.html', '核心功能', 'Core features'],
  ['/pricing.html', '价格方案', 'Pricing'],
  ['/compare.html', '方案对比', 'Compare'],
  ['/how-to-buy.html', '购买流程', 'How to buy'],
  ['/payment.html', '付款说明', 'Payment'],
  ['/support.html', '技术支持', 'Help']
];

function header(lang) {
  const en = lang === 'en';
  const nav = NAV.map(([href, zh, e]) => `<a href="${en ? '/en' : ''}${href}">${en ? e : zh}</a>`).join('\n      ');
  const mnav = NAV.map(([href, zh, e]) => `<a href="${en ? '/en' : ''}${href}">${en ? e : zh}</a>`).join('\n        ');
  return `<header>
  <div class="wrap">
    <div class="logo">${en ? 'B' : '译'}</div>
    <a class="brand" href="${en ? '/en/' : '/'}">${en ? SITE_NAME_EN : SITE_NAME_ZH}</a>
    <nav aria-label="${en ? 'Main navigation' : '主导航'}">
      ${nav}
    </nav>
    <details class="mnav">
      <summary aria-label="${en ? 'Open navigation menu' : '打开导航菜单'}"><span class="bars"></span></summary>
      <div class="mnav-panel">
        ${mnav}
        <div class="sep"></div>
        <a href="${en ? '/en' : ''}/contact.html">${en ? 'Support' : '客服入口'}</a>
        <a href="${en ? '/en' : ''}/terms.html">${en ? 'Terms of Service' : '服务条款'}</a>
        <a href="${en ? '/en' : ''}/refund.html">${en ? 'Refund Policy' : '退款政策'}</a>
        <a href="${en ? '/en' : ''}/privacy.html">${en ? 'Privacy Policy' : '隐私条款'}</a>
        <div class="sep"></div>
        <a href="${en ? '/en' : ''}/guides.html">${en ? 'Guides' : '使用指南'}</a>
        <a href="${en ? '/en' : ''}/updates.html">${en ? 'Updates' : '内容更新'}</a>
      </div>
    </details>
    <a class="btn btn-primary header-cta" href="${en ? '/en' : ''}/pricing.html">${en ? 'Start 7-day free trial' : '免费试用 7 天'}</a>
    <div class="site-lang-toggle" role="group" aria-label="界面语言 / Interface language"><button type="button" data-ui-lang="zh" data-no-i18n${en ? '' : ' class="active" aria-pressed="true"'}>中文</button><button type="button" data-ui-lang="en"${en ? ' class="active" aria-pressed="true"' : ' aria-pressed="false"'}>EN</button></div>
  </div>
</header>`;
}

function footer(lang) {
  const en = lang === 'en';
  const p = en ? '/en' : '';
  return `<footer>
  <div class="wrap">
    <div class="footer-grid">
      <div class="footer-about">
        <div class="footer-brand"><span class="logo">${en ? 'B' : '译'}</span>${en ? SITE_NAME_EN : SITE_NAME_ZH}</div>
        <p>${en ? 'The cross-border translation assistant inside your web input boxes. Two-way translation between Chinese and English, Spanish, French, Arabic, Portuguese, Korean and Russian, designed for foreign-trade, e-commerce and overseas project teams.' : '网页输入框里的跨境翻译助手。中 ↔ 英 / 西 / 法 / 阿 / 葡 / 韩 / 俄 八语双向，为外贸、跨境电商与海外项目团队设计。'}</p>
        <p>${en ? 'Contact' : '联系'}：<a href="mailto:support@boss-translator.online">support@boss-translator.online</a></p>
      </div>
      <div class="footer-col"><h4>${en ? 'Product' : '产品'}</h4>
        <a href="${p}/product.html">${en ? 'Product' : '产品介绍'}</a><a href="${p}/features.html">${en ? 'Core features' : '核心功能'}</a><a href="${p}/pricing.html">${en ? 'Pricing' : '价格方案'}</a><a href="${p}/compare.html">${en ? 'Compare' : '方案对比'}</a></div>
      <div class="footer-col"><h4>${en ? 'Buy & support' : '购买与支持'}</h4>
        <a href="${p}/how-to-buy.html">${en ? 'How to buy' : '购买流程'}</a><a href="${p}/payment.html">${en ? 'Payment' : '付款说明'}</a><a href="${p}/support.html">${en ? 'Help' : '技术支持'}</a><a href="${p}/contact.html">${en ? 'Support' : '客服入口'}</a></div>
      <div class="footer-col"><h4>${en ? 'Footer links' : '页脚入口'}</h4>
        <a href="${p}/guides.html">${en ? 'Guides' : '使用指南'}</a><a href="${p}/updates.html">${en ? 'Updates' : '内容更新'}</a><a href="${p}/terms.html">${en ? 'Terms of Service' : '服务条款'}</a><a href="${p}/refund.html">${en ? 'Refund Policy' : '退款政策'}</a><a href="${p}/privacy.html">${en ? 'Privacy Policy' : '隐私条款'}</a></div>
    </div>
    <div class="footer-bottom"><span>© 2026 ${en ? SITE_NAME_EN : SITE_NAME_ZH}</span><a href="${p}/contact.html">${en ? 'Support QQ 2845816133' : '客服 QQ 2845816133'}</a></div>
  </div>
</footer>`;
}

const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://boss-relay.minyong-business.workers.dev; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests";

function articleUrl(meta, prefix) {
  // prefix is '' for zh, '/en' for en
  return `${BASE}${prefix}/${meta.type === 'update' ? 'updates' : 'guides'}/${meta.slug}.html`;
}
function listUrl(meta, prefix) {
  return `${BASE}${prefix}/${meta.type === 'update' ? 'updates' : 'guides'}.html`;
}

function renderArticle(meta, bodyHtml, opt) {
  opt = opt || {};
  const lang = meta.lang === 'en' ? 'en' : 'zh';
  const en = lang === 'en';
  const zh = !en;
  const prefix = en ? '/en' : '';
  const url = opt.url || articleUrl(meta, prefix);
  const altZh = opt.altZh || '';
  const altEn = opt.altEn || '';
  const siteName = en ? SITE_NAME_EN : SITE_NAME_ZH;
  const titleTag = `${meta.title}${en ? ' | ' : ' · '}${siteName}`;
  const typeLabel = meta.type === 'update' ? (en ? 'Updates' : '内容更新') : (en ? 'Guides' : '使用指南');
  const listHref = `${prefix}/${meta.type === 'update' ? 'updates' : 'guides'}.html`;
  const homeHref = en ? '/en/' : '/';
  const date = esc(meta.date || '');
  const ld = { '@context': 'https://schema.org', '@type': 'Article', headline: meta.title, description: meta.description, datePublished: meta.date, dateModified: meta.date, inLanguage: en ? 'en' : 'zh-CN', mainEntityOfPage: url, author: { '@type': 'Organization', name: siteName }, publisher: { '@type': 'Organization', name: siteName, url: BASE + '/' } };
  const bcLd = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: en ? 'Home' : '首页', item: BASE + '/' + (en ? 'en/' : '') },
    { '@type': 'ListItem', position: 2, name: typeLabel, item: listUrl(meta, prefix) },
    { '@type': 'ListItem', position: 3, name: meta.title, item: url }
  ]};
  const alts = [];
  if (en) {
    alts.push(['x-default', altZh || url]);
    if (altZh) alts.push(['zh-CN', altZh]);
    alts.push(['en', url]);
  } else {
    alts.push(['x-default', url]);
    alts.push(['zh-CN', url]);
    if (altEn) alts.push(['en', altEn]);
  }
  const ogAlt = en
    ? (altZh ? '<meta property="og:locale:alternate" content="zh_CN">' : '')
    : (altEn ? '<meta property="og:locale:alternate" content="en_US">' : '');
  const cta = en
    ? `<section class="wrap" style="padding-top:0;padding-bottom:12px"><div class="cta-band"><div><h2>Install it first. Try free for 7 days.</h2><p>7 days of full-feature access with eight-language translation with a 50,000-character total quota. After that you move to the Free plan automatically — no charge and no auto-renewal.</p></div><div class="cta-acts"><a class="btn btn-primary" href="/en/pricing.html">View pricing</a><a class="btn btn-secondary" href="/en/contact.html">Contact support</a></div></div></section>`
    : `<section class="wrap" style="padding-top:0;padding-bottom:12px"><div class="cta-band"><div><h2>先装好，试 7 天再决定</h2><p>7 天全功能试用（安装自动开通），八语双向、共 50,000 字符额度；到期自动降为免费版，不扣费、不自动续费。需要建议时，直接加 QQ 或发邮件。</p></div><div class="cta-acts"><a class="btn btn-primary" href="/pricing.html">查看价格方案</a><a class="btn btn-secondary" href="/contact.html">联系客服</a></div></div></section>`;
  return `<!DOCTYPE html>
<html lang="${en ? 'en' : 'zh-CN'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<style>html{display:none!important}html.fg-ok{display:block!important}</style>
<script src="/frame-guard.js?v=1"></script>
<meta name="theme-color" content="#255A41">
<title>${esc(titleTag)}</title>
<meta name="description" content="${esc(meta.description)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${esc(url)}">
${alts.map(([h, u]) => `<link rel="alternate" hreflang="${h}" href="${esc(u)}">`).join('\n')}
<meta property="og:type" content="article">
<meta property="og:site_name" content="${siteName}">
<meta property="og:locale" content="${en ? 'en_US' : 'zh_CN'}">
${ogAlt}
<meta property="og:title" content="${esc(titleTag)}">
<meta property="og:description" content="${esc(meta.description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${BASE}/images/og-cover.png">
<meta property="article:published_time" content="${esc(meta.date)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23255A41'/%3E%3Ctext x='32' y='44' font-size='34' text-anchor='middle' fill='%23fff' font-family='sans-serif'%3E%E8%AF%91%3C/text%3E%3C/svg%3E">
<link rel="stylesheet" href="/site.css?v=5">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script type="application/ld+json">${JSON.stringify(bcLd)}</script>
</head>
<body>
${header(lang)}
<div class="page-hero">
  <div class="wrap">
    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="${homeHref}">${en ? 'Home' : '首页'}</a><span aria-hidden="true">/</span><a href="${listHref}">${typeLabel}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(meta.title)}</span></nav>
    <div class="eyebrow">${typeLabel} · <time datetime="${date}">${date}</time></div>
    <h1>${esc(meta.title)}</h1>
    <p class="lead">${esc(meta.description)}</p>
  </div>
</div>
<main class="page-main">
  <section>
    <div class="wrap">
      <article class="prose" data-no-i18n>
${bodyHtml}
      </article>
    </div>
  </section>
</main>
${cta}
${footer(lang)}
<script src="/i18n.js?v=7" defer></script>
<script src="/site.js?v=6" defer></script>
</body>
</html>
`;
}

function renderCard(meta, href, lang) {
  const en = lang === 'en';
  const date = esc(meta.date || '');
  const tag = meta.type === 'update' ? (en ? 'Update' : '更新') : (en ? 'Guide' : '指南');
  return `<a class="article-card" href="${esc(href)}">
  <div class="meta">${date} · ${tag}</div>
  <h2>${esc(meta.title)}</h2>
  <p>${esc(meta.description)}</p>
  <div class="read">${en ? 'Read article →' : '阅读全文 →'}</div>
</a>`;
}

module.exports = { SITE, BASE, esc, parseFrontMatter, stringifyFrontMatter, mdToHtml, validateSlug, seoCheck, renderArticle, renderCard };