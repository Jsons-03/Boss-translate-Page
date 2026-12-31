/* Boss Translator · site menu, language navigation, interactive demos and compare picker (no external requests) */
(function () {
  'use strict';

  function isEn() { return /^en\b/i.test(document.documentElement.getAttribute('lang') || ''); }
  function $(id) { return document.getElementById(id); }
  function each(list, fn) { Array.prototype.forEach.call(list || [], fn); }

  /* ---------- legacy extension deep links (#pricing/#pay/#how) -> split pages ---------- */
  function redirectLegacyHash() {
    var hash = String(location.hash || '').toLowerCase();
    var files = { '#pricing': 'pricing.html', '#pay': 'payment.html', '#how': 'how-to-buy.html', '#renew': 'payment.html' };
    var file = files[hash];
    if (!file) return;
    var path = location.pathname || '/';
    var base = path.replace(/(index\.html)?$/i, '');
    if (!/\/$/.test(base)) base += '/';
    if (!/^\/(?:Boss-translate-Page\/)?(?:en\/)?$/i.test(base)) return;
    location.replace(base + file + (location.search || ''));
  }
  redirectLegacyHash();
  window.addEventListener('hashchange', redirectLegacyHash);

  /* ---------- language toggle: static bilingual pages navigate to the matching URL ---------- */
  function isEnPath(p) { return /\/en(\/|$)/.test(p); }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-ui-lang]') : null;
    if (!b) return;
    var lang = b.getAttribute('data-ui-lang');
    var p = location.pathname;
    var en = isEnPath(p);
    function altHref(selector) {
      var l = document.querySelector(selector);
      return l ? String(l.getAttribute('href') || '') : '';
    }
    if (lang === 'en' && !en) {
      e.preventDefault();
      e.stopImmediatePropagation();
      var prefix = p.replace(/\/(en)(\/|$)/, '/');
      if (/\/404\.html$/.test(p)) { location.href = '/en/'; return; }
      var art = p.match(/^(.*?)\/(guides|updates)\/[^/]+\.html$/);
      if (art) {
        var enHref = altHref('link[rel="alternate"][hreflang="en"]');
        var targetArt = /\/en\//.test(enHref) ? enHref : (art[1] + '/en/' + art[2] + '.html');
        location.href = targetArt + location.search + location.hash;
        return;
      }
      var base = p.replace(/[^/]*$/, '');
      var file = p.slice(base.length);
      var target = base + 'en/' + (file === '' || file === 'index.html' ? '' : file);
      location.href = target + location.search + location.hash;
    } else if (lang === 'zh' && en) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (/\/en\/404\.html$/.test(p)) { location.href = '/'; return; }
      var stripped = p.replace(/\/en(?=\/|$)/, '') || '/';
      var art2 = stripped.match(/^(.*?)\/(guides|updates)\/[^/]+\.html$/);
      if (art2) {
        var zhHref = altHref('link[rel="alternate"][hreflang="zh-CN"]');
        var targetZh = (zhHref && !/\/en\//.test(zhHref)) ? zhHref : (art2[1] + '/' + art2[2] + '.html');
        location.href = targetZh + location.search + location.hash;
        return;
      }
      location.href = stripped + location.search + location.hash;
    }
  }, true);

  /* ---------- mobile menu ---------- */
  function initMenu() {
    var menu = document.querySelector('.mnav');
    if (!menu) return;
    var panel = menu.querySelector('.mnav-panel');
    if (panel) {
      panel.addEventListener('click', function (e) {
        if (e.target && e.target.closest && e.target.closest('a')) menu.removeAttribute('open');
      });
    }
    document.addEventListener('click', function (e) {
      if (menu.hasAttribute('open') && !menu.contains(e.target)) menu.removeAttribute('open');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.hasAttribute('open')) {
        menu.removeAttribute('open');
        var s = menu.querySelector('summary');
        if (s) s.focus();
      }
    });
  }

  /* ---------- shared demo copy (UI illustration only, clearly labelled) ---------- */
  var DEMO = {
    ship: {
      zh: '这批货下周三可以发货，提单确认后我把单据发您。',
      formal: 'This batch can ship next Wednesday. I will send you the documents once the bill of lading is confirmed.',
      natural: 'This batch can go out next Wednesday — I\'ll send the paperwork as soon as the bill of lading is confirmed.'
    },
    quote: {
      zh: '感谢询价，报价单我已经整理好，今天下班前发您邮箱。',
      formal: 'Thank you for your inquiry. I have prepared the quotation and will email it to you before the end of the day today.',
      natural: 'Thanks for your inquiry — I\'ve got the quote ready and will email it to you by the end of today.'
    },
    sample: {
      zh: '样品已经寄出，物流单号我稍后发您。',
      formal: 'The samples have been shipped. I will send you the tracking number shortly.',
      natural: 'Samples are on their way — I\'ll send the tracking number in a bit.'
    }
  };
  var UI = {
    zh: {
      tones: { formal: '商务正式', natural: '自然日常' },
      run: '按空格翻译',
      undo: '撤销，恢复原文',
      hintIdle: '写中文，按 Space 翻译',
      hintDone: '译文在上，原文在下 · 切换语气会立刻更新',
      customErr: '交互演示仅支持上面 3 句示例；安装扩展后，可在任意网页输入框里翻译你自己的内容。',
      labels: ['交互演示', '示例句'],
      onlyKeep: '只留译文', restored: '还原原文', onlyHint: '已隐藏原文，便于直接复制发送'
    },
    en: {
      tones: { formal: 'Formal business', natural: 'Natural everyday' },
      run: 'Press Space to translate',
      undo: 'Undo, restore original',
      hintIdle: 'Type in Chinese, press Space to translate',
      hintDone: 'Translation on top, original below · switching tone updates it instantly',
      customErr: 'This interactive demo only supports the three sample sentences above. Install the extension to translate your own text in any web input box.',
      labels: ['Interactive demo', 'Sample'],
      onlyKeep: 'Keep translation only', restored: 'Restore original', onlyHint: 'Original hidden — ready to copy and send'
    }
  };

  /* ---------- homepage hero interactive demo ---------- */
  function initHeroDemo() {
    var root = $('hero-demo');
    if (!root) return;
    var tx = UI[isEn() ? 'en' : 'zh'];
    var src = $('demo-src'), out = $('demo-out'), status = $('demo-status');
    var runBtn = $('demo-run'), undoBtn = $('demo-undo');
    var chips = root.querySelectorAll('.demo-chip[data-sample]');
    var tones = root.querySelectorAll('.demo-tone [data-tone]');
    var state = { key: chips.length ? chips[0].getAttribute('data-sample') : 'ship', tone: 'formal', translated: false };
    if (!DEMO[state.key]) state.key = 'ship';
    function setToneUI() {
      each(tones, function (b) {
        var on = b.getAttribute('data-tone') === state.tone;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    function setHint(msg, err) {
      if (!status) return;
      status.textContent = msg;
      status.classList.toggle('err', !!err);
    }
    function resetResult(msg) {
      state.translated = false;
      if (out) { out.hidden = true; out.textContent = ''; }
      if (src) src.readOnly = false;
      if (undoBtn) undoBtn.hidden = true;
      setHint(msg || tx.hintIdle, false);
    }
    function selectSample(key) {
      if (!DEMO[key]) return;
      state.key = key;
      each(chips, function (c) { c.classList.toggle('on', c.getAttribute('data-sample') === key); c.setAttribute('aria-pressed', c.getAttribute('data-sample') === key ? 'true' : 'false'); });
      if (src) src.value = DEMO[key].zh;
      resetResult(tx.hintIdle);
      translate();
    }
    function translate() {
      if (!src) return;
      var val = src.value.replace(/\s+/g, '');
      var sample = DEMO[state.key];
      if (val !== sample.zh.replace(/\s+/g, '')) {
        resetResult('', true);
        setHint((isEn() ? '' : '当前内容不是示例句。') + tx.customErr, true);
        return;
      }
      state.translated = true;
      if (out) {
        out.hidden = false;
        out.textContent = sample[state.tone];
      }
      src.readOnly = true;
      if (undoBtn) undoBtn.hidden = false;
      setHint(tx.hintDone, false);
    }
    function undo() {
      resetResult(tx.hintIdle);
      if (src) { src.focus(); try { src.setSelectionRange(src.value.length, src.value.length); } catch (e) {} }
    }
    each(chips, function (c) {
      c.addEventListener('click', function () { selectSample(c.getAttribute('data-sample')); });
    });
    each(tones, function (b) {
      b.addEventListener('click', function () {
        state.tone = b.getAttribute('data-tone') === 'natural' ? 'natural' : 'formal';
        setToneUI();
        if (state.translated && out) out.textContent = DEMO[state.key][state.tone];
      });
    });
    if (runBtn) runBtn.addEventListener('click', translate);
    if (undoBtn) undoBtn.addEventListener('click', undo);
    if (src) {
      src.addEventListener('input', function () {
        if (state.translated) resetResult(tx.hintIdle);
      });
      src.addEventListener('keydown', function (e) {
        if ((e.code === 'Space' || e.key === ' ') && !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) {
          e.preventDefault();
          translate();
        }
      });
    }
    selectSample(state.key);
    setToneUI();
  }

  /* ---------- features page light interactive example ---------- */
  function initFeatureDemo() {
    var root = $('feature-demo');
    if (!root) return;
    var tx = UI[isEn() ? 'en' : 'zh'];
    var sample = DEMO.ship;
    var out = $('fd-out'), src = $('fd-src');
    var tones = root.querySelectorAll('.demo-tone [data-tone]');
    var keepBtn = $('fd-keep'), resetBtn = $('fd-reset'), status = $('fd-status');
    var state = { tone: 'formal', only: false };
    function render() {
      if (out) out.textContent = sample[state.tone];
      root.classList.toggle('only-trans', state.only);
      if (src) src.hidden = state.only;
      each(tones, function (b) {
        var on = b.getAttribute('data-tone') === state.tone;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (keepBtn) {
        keepBtn.textContent = state.only ? tx.restored : tx.onlyKeep;
        keepBtn.setAttribute('aria-pressed', state.only ? 'true' : 'false');
      }
      if (status) status.textContent = state.only ? tx.onlyHint : '';
    }
    each(tones, function (b) {
      b.addEventListener('click', function () { state.tone = b.getAttribute('data-tone') === 'natural' ? 'natural' : 'formal'; render(); });
    });
    if (keepBtn) keepBtn.addEventListener('click', function () { state.only = !state.only; render(); });
    if (resetBtn) resetBtn.addEventListener('click', function () { state.tone = 'formal'; state.only = false; render(); });
    render();
  }

  /* ---------- compare page mobile plan picker ---------- */
  var PLANS = {
    zh: [
      { id: 'free', name: '免费版', price: '¥0', rows: [['语言范围', '英语 ↔ 汉语'], ['额度', '每天 30 次（每日重置）'], ['单次上限', '1,000 字符'], ['设备', '无需授权'], ['语气 / 阿语 RTL / 巴葡 / 韩俄本地化', '—'], ['授权方式', '无需订阅码'], ['适合谁', '偶尔试译']], cta: '安装扩展，免费开始', href: 'how-to-buy.html#install' },
      { id: 'lite', name: '轻量版', price: '¥9.9 / 月', rows: [['语言范围', '八语双向'], ['额度', '30 万字符 / 月（每月 1 号重置）'], ['单次上限', '5,000 字符'], ['设备', '1 台'], ['语气 / 阿语 RTL / 巴葡 / 韩俄本地化', '✓ 支持'], ['额度来源', '我方云端额度，无需 API Key'], ['续费', '月付或年付 · 不自动续费'], ['适合谁', '一天十几条消息']], cta: '查看价格并购买', href: 'pricing.html' },
      { id: 'basic', name: '标准版', price: '¥29 / 月', rows: [['语言范围', '八语双向'], ['额度', '100 万字符 / 月（每月 1 号重置）'], ['单次上限', '20,000 字符'], ['设备', '3 台'], ['语气 / 阿语 RTL / 巴葡 / 韩俄本地化', '✓ 支持'], ['额度来源', '我方云端额度，无需 API Key'], ['续费', '月付或年付 · 不自动续费'], ['适合谁', '每天几十条消息']], cta: '查看价格并购买', href: 'pricing.html' },
      { id: 'pro', name: '专业版', price: '¥69 / 月', rows: [['语言范围', '八语双向'], ['额度', '250 万字符 / 月（每月 1 号重置）'], ['单次上限', '20,000 字符'], ['设备', '5 台'], ['语气 / 阿语 RTL / 巴葡 / 韩俄本地化', '✓ 支持'], ['额度来源', '我方云端额度，无需 API Key'], ['续费', '月付或年付 · 不自动续费'], ['适合谁', '多平台、每天上百条消息'], ['技术支持', '优先支持']], cta: '查看价格并购买', href: 'pricing.html' },
      { id: 'life', name: '买断版', price: '¥299 起', rows: [['语言范围', '八语双向'], ['额度', '不含云端额度'], ['API Key', '需自带自己的 API Key'], ['单次上限', '20,000 字符'], ['设备', '1 台 / 3 台（¥299 / ¥499）'], ['语气 / 阿语 RTL / 巴葡 / 韩俄本地化', '✓ 支持'], ['有效期', '一次买断 · 永久有效'], ['适合谁', '自带 Key、想一次付清']], cta: '查看买断版', href: 'pricing.html' }
    ],
    en: [
      { id: 'free', name: 'Trial', price: 'US$0', rows: [['Languages', 'English ↔ Chinese'], ['Quota', '30 uses/day (resets daily)'], ['Per request', '1,000 characters'], ['Devices', 'No license needed'], ['Tone / Arabic RTL / PT-BR / KO-RU register', '—'], ['License', 'No subscription code'], ['Best for', 'Occasional test translations']], cta: 'Install and start free', href: 'how-to-buy.html#install' },
      { id: 'lite', name: 'Lite', price: 'US$12 / mo', rows: [['Languages', 'Eight languages, two-way'], ['Quota', '300K characters/month (resets on the 1st)'], ['Per request', '5,000 characters'], ['Devices', '1 device'], ['Tone / Arabic RTL / PT-BR / KO-RU register', '✓ Included'], ['Quota source', 'Our cloud quota · no API Key needed'], ['Renewal', 'Monthly · no auto-renewal'], ['Best for', 'A dozen messages a day']], cta: 'View pricing and buy', href: 'pricing.html' },
      { id: 'basic', name: 'Standard', price: 'US$29 / mo', rows: [['Languages', 'Eight languages, two-way'], ['Quota', '1M characters/month (resets on the 1st)'], ['Per request', '20,000 characters'], ['Devices', '3 devices'], ['Tone / Arabic RTL / PT-BR / KO-RU register', '✓ Included'], ['Quota source', 'Our cloud quota · no API Key needed'], ['Renewal', 'Monthly · no auto-renewal'], ['Best for', 'Dozens of messages a day']], cta: 'View pricing and buy', href: 'pricing.html' },
      { id: 'pro', name: 'Pro', price: 'US$59 / mo', rows: [['Languages', 'Eight languages, two-way'], ['Quota', '2.5M characters/month (resets on the 1st)'], ['Per request', '20,000 characters'], ['Devices', '5 devices'], ['Tone / Arabic RTL / PT-BR / KO-RU register', '✓ Included'], ['Quota source', 'Our cloud quota · no API Key needed'], ['Renewal', 'Monthly · no auto-renewal'], ['Best for', 'Multiple platforms, 100+ messages a day'], ['Support', 'Priority support']], cta: 'View pricing and buy', href: 'pricing.html' },
      { id: 'life', name: 'Lifetime', price: 'US$79+', rows: [['Languages', 'Eight languages, two-way'], ['Quota', 'No cloud quota included'], ['API Key', 'Bring your own API Key'], ['Per request', '20,000 characters'], ['Devices', '1 / 3 devices (US$79 / US$120)'], ['Tone / Arabic RTL / PT-BR / KO-RU register', '✓ Included'], ['Validity', 'One-time purchase · perpetual'], ['Best for', 'Bring your own key, pay once']], cta: 'View Lifetime', href: 'pricing.html' }
    ]
  };
  function initComparePicker() {
    var root = $('plan-picker-wrap');
    if (!root) return;
    var btns = root.querySelectorAll('.plan-picker [data-pick]');
    var summary = $('plan-summary');
    if (!btns.length || !summary) return;
    var data = PLANS[isEn() ? 'en' : 'zh'];
    var labels = isEn() ? ['Highlights', 'Choose this plan'] : ['方案摘要', '选择该方案'];
    var current = 'basic';
    function render() {
      var p = data.filter(function (x) { return x.id === current; })[0] || data[0];
      each(btns, function (b) {
        var on = b.getAttribute('data-pick') === p.id;
        b.classList.toggle('on', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      var html = '<h3>' + p.name + ' <b>' + p.price + '</b></h3><dl>';
      p.rows.forEach(function (r) { html += '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>'; });
      html += '</dl><div class="plan-summary-cta"><a class="btn btn-primary btn-sm" href="' + p.href + '">' + p.cta + '</a></div>';
      summary.innerHTML = html;
      summary.setAttribute('aria-label', labels[0]);
    }
    each(btns, function (b) {
      b.addEventListener('click', function () { current = b.getAttribute('data-pick'); render(); });
    });
    render();
  }

  function initAll() { initMenu(); initHeroDemo(); initFeatureDemo(); initComparePicker(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAll);
  else initAll();
})();