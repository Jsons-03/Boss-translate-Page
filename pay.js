/* Boss翻译助手 · 价格与付款页交互：计费周期 / 双币展示 / 收款码 / 复制 / 订单查询 / 二维码放大 */
(function () {
  'use strict';

  var CAP = {
    wx: function () { return tr('微信扫码付款 · 收款人：<b>Jason</b><br>手机用户请长按图片识别，或点图片放大', 'WeChat Pay · Payee: <b>Jason</b><br>On mobile, long-press the image or tap to enlarge'); },
    ali: function () { return tr('支付宝扫码付款 · 收款人：<b>杰森小书屋（**永）</b><br>手机用户请长按图片识别，或点图片放大', 'Alipay · Payee: <b>Jason’s Bookstore (**Yong)</b><br>On mobile, long-press the image or tap to enlarge'); }
  };
  var STATUS = {
    pending: { ok: true, label: '待付款', tip: '订单已生成，还没收到你的付款申报。请扫收款码付款，备注写订单号后 4 位，然后回到下单弹层点「我已完成付款」。' },
    claimed: { ok: true, label: '已申报付款 · 等待核对', tip: '已收到你的付款申报，正在核对到账（通常 5 分钟内）。核对通过后订阅码会自动出现在下单弹层里，本页也可以过一会儿再查。' },
    processing: { ok: true, label: '正在发码', tip: '已核对到账，正在生成订阅码，请稍等片刻再查，或回到原下单弹层查看。' },
    paid: { ok: true, label: '已完成 · 已发码', tip: '订阅码已生成。请回到原下单弹层查看（同一个浏览器标签页会自动显示并复制）；关掉了弹层的话，也可以用原订阅码自助续费入口或联系客服 QQ 凭订单号取回。' },
    rejected: { ok: false, label: '核对未通过', tip: '没查到对应的付款，或金额 / 备注对不上。请先加客服 QQ 2845816133，把订单号和付款截图发给客服人工核对，不需要重复付款。' },
    expired: { ok: false, label: '已过期', tip: '订单超时未付款已关闭，请重新下单即可。' }
  };
  var QQ = '2845816133';

  function $(id) { return document.getElementById(id); }
  function getLang() {
    var i = window.BossSiteI18n;
    if (i && i.getLang) return i.getLang();
    return (document.documentElement.getAttribute('lang') || '').toLowerCase().indexOf('en') === 0 ? 'en' : 'zh';
  }
  function tr(zh, en) { return getLang() === 'en' ? en : zh; }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  function bindQrTabs() {
    var tabs = document.querySelectorAll('.qr-tab');
    if (!tabs.length) return;
    var wx = $('qr-wx'), ali = $('qr-ali'), cap = $('qr-cap');
    each(tabs, function (tab) {
      tab.addEventListener('click', function () {
        var which = tab.getAttribute('data-qr') === 'ali' ? 'ali' : 'wx';
        each(tabs, function (t) {
          var on = t === tab;
          t.classList.toggle('on', on);
          t.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        if (wx) wx.hidden = which !== 'wx';
        if (ali) ali.hidden = which !== 'ali';
        if (cap) cap.innerHTML = CAP[which]();
      });
    });
  }

  function bindZoom() {
    var modal = $('qr-modal'), big = $('qr-big'), bigCap = $('qr-big-cap'), closeBtn = $('qr-close');
    if (!modal || !big) return;
    var lastFocus = null;
    function focusables() {
      return Array.prototype.filter.call(modal.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])'), function (el) {
        return !el.disabled && el.offsetParent !== null;
      });
    }
    function open(src, capText, alt) {
      lastFocus = document.activeElement;
      big.src = src;
      big.alt = alt || tr('收款码放大图', 'Enlarged payment QR code');
      if (bigCap) bigCap.textContent = capText || '';
      modal.classList.add('on');
      document.body.classList.add('modal-open');
      document.body.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
    }
    function close() {
      modal.classList.remove('on');
      document.body.classList.remove('modal-open');
      document.body.style.overflow = '';
      big.removeAttribute('src');
      if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
    }
    function openFrom(el) {
      var cap = (el.getAttribute('data-zoom-cap') || '').replace(/ · /g, ' ');
      open(el.getAttribute('data-zoom'), cap, el.getAttribute('alt') || '');
    }
    each(document.querySelectorAll('[data-zoom]'), function (el) {
      el.addEventListener('click', function () { openFrom(el); });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFrom(el); }
      });
    });
    if (closeBtn) closeBtn.addEventListener('click', close);
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    modal.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') return;
      var f = focusables();
      if (!f.length) { e.preventDefault(); return; }
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta); resolve();
      } catch (e) { reject(e); }
    });
  }

  function bindCopy() {
    each(document.querySelectorAll('[data-copy]'), function (btn) {
      btn.addEventListener('click', function () {
        var text = btn.getAttribute('data-copy') || '';
        if (!text) return;
        if (!btn.getAttribute('data-label')) btn.setAttribute('data-label', btn.textContent);
        var old = btn.getAttribute('data-label');
        copyText(text).then(function () {
          btn.textContent = tr('已复制 ✓', 'Copied ✓');
          setTimeout(function () { btn.textContent = old; }, 1600);
        }, function () {
          btn.textContent = tr('请手动复制：', 'Please copy manually: ') + text;
        });
      });
    });
  }

  function describe(d) {
    var s = STATUS[d.status] || { ok: true, label: d.status || '未知状态', tip: '' };
    var name = d.planName || d.plan || '';
    var kind = d.kind === 'renew' ? '续费' : '新购';
    var head = '订单 ' + d.no + ' · ' + kind + ' ' + name + (d.months ? ' ' + d.months + ' 个月' : '') + ' · ¥' + d.amount + ' · 【' + s.label + '】';
    var body = s.tip ? ' ' + s.tip : '';
    if (d.status === 'rejected' || d.status === 'claimed' || d.status === 'processing') {
      body += ' 客服 QQ：' + QQ + '（备注订单号）。';
    }
    return { text: head + body, ok: s.ok };
  }

  function bindOrderActions() {
    var input = $('pay-no'), btn = $('pay-query'), res = $('pay-result'), resumeBtn = $('pay-resume');
    if (!res) return;
    function show(text, cls) {
      res.textContent = text;
      res.className = 'pay-result' + (cls ? ' ' + cls : '');
    }
    function runQuery() {
      if (!window.BossBuy || !window.BossBuy.queryOrder) { show('页面脚本还在加载，请稍等一下再试', 'err'); return; }
      var no = input ? input.value : '';
      show('查询中…', '');
      if (btn) btn.disabled = true;
      window.BossBuy.queryOrder(no).then(function (r) {
        if (btn) btn.disabled = false;
        if (!r || !r.ok) { show((r && r.error) || '查询失败', 'err'); return; }
        var out = describe(r.data || {});
        show(out.text, out.ok ? 'ok' : 'err');
      });
    }
    if (btn) btn.addEventListener('click', runQuery);
    if (input) input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); runQuery(); } });
    if (resumeBtn) resumeBtn.addEventListener('click', function () {
      if (!window.BossBuy || !window.BossBuy.resume) { show('页面脚本还在加载，请稍等一下再试', 'err'); return; }
      var ok = window.BossBuy.resume();
      if (ok) { show('已打开你刚才未完成的订单弹层，核对进度会自动更新。', 'ok'); }
      else { show('当前浏览器标签页里没有未完成的订单。如果你刚付过款，可把订单号粘到上面的输入框里查进度。', ''); }
    });
  }

  var billingMode = 'm';

  function money(v) { return String(v == null ? '' : v); }
  function pct(n) { return Number(n).toFixed(n >= 10 ? 0 : 1).replace(/\.0$/, ''); }

  function setBilling(mode) {
    billingMode = mode === 'y' ? 'y' : 'm';
    var isY = billingMode === 'y';
    var isEn = getLang() === 'en';
    var seg = $('billing-seg');
    if (seg) {
      each(seg.querySelectorAll('[data-billing]'), function (btn) {
        var on = (btn.getAttribute('data-billing') === 'y') === isY;
        btn.classList.toggle('on', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    var root = $('pricing');
    if (root) {
      each(root.querySelectorAll('.plan[data-plan]'), function (plan) {
        var planNameEl = plan.querySelector('.plan-head h3');
        var planName = planNameEl ? planNameEl.textContent.trim() : (plan.getAttribute('data-plan') || '');
        var cnyM = money(plan.getAttribute('data-cny-m')), cnyY = money(plan.getAttribute('data-cny-y'));
        var usdM = money(plan.getAttribute('data-usd-m')), usdY = money(plan.getAttribute('data-usd-y'));
        var usdYearly = isY && !!usdY;
        var cny = isY ? cnyY : cnyM, usd = usdYearly ? usdY : usdM;
        var cnySave = plan.getAttribute('data-cny-save') || '';
        var mainCur = plan.querySelector('.p-cur'), mainAmt = plan.querySelector('.p-amt'), mainPer = plan.querySelector('.p-per');
        var altCur = plan.querySelector('.p-alt-cur'), altAmt = plan.querySelector('.p-alt-amt'), altPer = plan.querySelector('.p-alt-per'), altSrc = plan.querySelector('.p-alt-src');
        var note = plan.querySelector('.p-note');
        if (mainCur) mainCur.textContent = isEn ? 'US$' : '¥';
        if (mainAmt) mainAmt.textContent = isEn ? usdM : cny;
        if (mainPer) mainPer.textContent = isEn ? '/ mo' : (isY ? '/ 年' : '/ 月');
        if (altCur) altCur.textContent = isEn ? 'CN¥' : 'US$';
        if (altAmt) altAmt.textContent = isEn ? cnyM : usd;
        if (altPer) altPer.textContent = isEn ? '/ mo' : (usdYearly ? '/ 年' : '/ 月');
        if (altSrc) altSrc.textContent = isEn ? 'WeChat / Alipay' : 'Waffo 美元';
        if (note) {
          if (isY && !isEn) {
            note.textContent = '年付一次结清 · 约 ¥' + pct(Number(cnyY) / 12) + ' / 月，比月付省 ¥' + cnySave;
          } else {
            note.textContent = isEn
              ? 'Billed monthly · no auto-renewal'
              : '按月付 · 随时停，不自动续费';
          }
        }
        var alt = plan.querySelector('.p-alt');
        if (alt) {
          var hideAlt = !isEn && isY && !usdYearly;
          alt.hidden = hideAlt;
          alt.style.display = hideAlt ? 'none' : '';
          if (!hideAlt) {
            alt.setAttribute('aria-label', isEn
              ? (planName + ': CNY ' + cnyM + ' per month via WeChat / Alipay')
              : (planName + '：改用美元 US$' + usd + (usdYearly ? ' / 年' : ' / 月') + '，通过 Waffo 安全收银台付款'));
          }
        }
        var buy = plan.querySelector('[data-buy]');
        if (buy) {
          buy.setAttribute('data-months', (isEn || !isY) ? '1' : '12');
          buy.textContent = isEn ? 'Buy in USD — Waffo' : '立即购买';
          buy.setAttribute('aria-label', isEn
            ? ('Buy ' + planName + ' with USD via Waffo, monthly')
            : ('立即购买' + planName + '，' + (isY ? '年付' : '月付')));
        }
        // legacy pricing cards (if any page still uses the old markup)
        var amt = plan.querySelector('.amt'), per = plan.querySelector('.per'), sub = plan.querySelector('.price-sub');
        if (amt && amt.getAttribute('data-m')) amt.textContent = amt.getAttribute(isY ? 'data-y' : 'data-m');
        if (per && per.getAttribute('data-m')) per.textContent = per.getAttribute(isY ? 'data-y' : 'data-m');
        if (sub && sub.getAttribute('data-m')) sub.textContent = sub.getAttribute(isY ? 'data-y' : 'data-m');
      });
    }
    var mBtn = document.querySelector('.m-cta [data-buy]');
    if (mBtn) {
      mBtn.setAttribute('data-months', (isEn || !isY) ? '1' : '12');
      mBtn.textContent = isEn ? 'Buy in USD' : '立即购买';
    }
    var mTitle = $('m-cta-title');
    if (mTitle) {
      mTitle.textContent = isEn
        ? 'From US$12 / CN¥9.9 · 7-day full trial'
        : (isY ? '¥88 起 · 7 天全功能试用' : '¥9.9 / $12 起 · 7 天全功能试用');
    }
  }

  function bindBilling() {
    var seg = $('billing-seg');
    if (seg) {
      each(seg.querySelectorAll('[data-billing]'), function (btn) {
        btn.addEventListener('click', function () { setBilling(btn.getAttribute('data-billing')); });
      });
    }
    each(document.querySelectorAll('[data-switch-year]'), function (btn) {
      btn.addEventListener('click', function () {
        if (btn.classList.contains('is-static')) return;
        setBilling('y');
      });
    });
  }

  function bindBuyoutSeats() {
    var seg = $('bo-seg'), total = $('bo-total'), usdTotal = $('bo-total-usd'), go = $('bo-go');
    if (!seg || !total || !go) return;
    each(seg.querySelectorAll('[data-bo-seats]'), function (btn) {
      btn.addEventListener('click', function () {
        var seats = Number(btn.getAttribute('data-bo-seats')) === 3 ? 3 : 1;
        each(seg.querySelectorAll('[data-bo-seats]'), function (b) {
          var on = b === btn;
          b.classList.toggle('on', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        total.textContent = seats === 3 ? '¥499' : '¥299';
        if (usdTotal) usdTotal.textContent = seats === 3 ? 'US$120' : 'US$79';
        go.setAttribute('data-buyout', String(seats));
      });
    });
  }

  function init() {
    bindQrTabs(); bindZoom(); bindCopy(); bindOrderActions(); bindBilling(); bindBuyoutSeats();
    if ($('pricing')) {
      var active = document.querySelector('#billing-seg [data-billing].on');
      setBilling(active ? active.getAttribute('data-billing') : billingMode);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();