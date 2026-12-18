/* Boss翻译助手 · 商品页「付款方式」交互：收款码切换 / 放大预览 / 复制 / 订单查询 / 继续未完成订单 */
(function () {
  'use strict';

  var CAP = {
    wx: '微信扫码付款 · 收款人：<b>Jason</b><br>手机用户请长按图片识别，或点图片放大',
    ali: '支付宝扫码付款 · 收款人：<b>杰森小书屋（**永）</b><br>手机用户请长按图片识别，或点图片放大'
  };
  var STATUS = {
    pending: { ok: true, label: '待付款', tip: '订单已生成，还没收到你的付款申报。请扫收款码付款，备注写订单号后 4 位，然后回到下单弹层点「我已完成付款」。' },
    claimed: { ok: true, label: '已申报付款 · 等待核对', tip: '已收到你的付款申报，正在核对到账（通常 5 分钟内）。核对通过后订阅码会自动出现在下单弹层里，本页也可以过一会儿再查。' },
    processing: { ok: true, label: '正在发码', tip: '已核对到账，正在生成订阅码，请稍等片刻再查，或回到原下单弹层查看。' },
    paid: { ok: true, label: '已完成 · 已发码', tip: '订阅码已生成。请回到原下单弹层查看（同一个浏览器标签页会自动显示并复制）；关掉了弹层的话，也可以用原订阅码自助续费入口或联系客服 QQ 凭订单号取回。' },
    rejected: { ok: false, label: '核对未通过', tip: '没查到对应的付款，或金额 / 备注对不上。请加客服 QQ 2845816133，把订单号和付款截图发给客服人工核对。' },
    expired: { ok: false, label: '已过期', tip: '订单超时未付款已关闭，请重新下单即可。' }
  };
  var QQ = '2845816133';

  function $(id) { return document.getElementById(id); }

  function bindQrTabs() {
    var tabs = document.querySelectorAll('.qr-tab');
    if (!tabs.length) return;
    var wx = $('qr-wx'), ali = $('qr-ali'), cap = $('qr-cap');
    Array.prototype.forEach.call(tabs, function (tab) {
      tab.addEventListener('click', function () {
        var which = tab.getAttribute('data-qr') === 'ali' ? 'ali' : 'wx';
        Array.prototype.forEach.call(tabs, function (t) {
          var on = t === tab;
          t.classList.toggle('on', on);
          t.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        if (wx) wx.hidden = which !== 'wx';
        if (ali) ali.hidden = which !== 'ali';
        if (cap) cap.innerHTML = CAP[which];
      });
    });
  }

  function bindZoom() {
    var modal = $('qr-modal'), big = $('qr-big'), bigCap = $('qr-big-cap'), closeBtn = $('qr-close');
    if (!modal || !big) return;
    function open(src, capText, alt) {
      big.src = src;
      big.alt = alt || '收款码放大图';
      if (bigCap) bigCap.textContent = capText || '';
      modal.classList.add('on');
      document.body.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
    }
    function close() {
      modal.classList.remove('on');
      document.body.style.overflow = '';
      big.removeAttribute('src');
    }
    Array.prototype.forEach.call(document.querySelectorAll('[data-zoom]'), function (el) {
      el.addEventListener('click', function () {
        var cap = (el.getAttribute('data-zoom-cap') || '').replace(/ · /g, ' ');
        open(el.getAttribute('data-zoom'), cap, el.getAttribute('alt') || '');
      });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          var cap = (el.getAttribute('data-zoom-cap') || '').replace(/ · /g, ' ');
          open(el.getAttribute('data-zoom'), cap, el.getAttribute('alt') || '');
        }
      });
    });
    if (closeBtn) closeBtn.addEventListener('click', close);
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('on')) close(); });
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
    Array.prototype.forEach.call(document.querySelectorAll('[data-copy]'), function (btn) {
      btn.addEventListener('click', function () {
        var text = btn.getAttribute('data-copy') || '';
        if (!text) return;
        var old = btn.getAttribute('data-label') || btn.textContent;
        btn.setAttribute('data-label', old);
        copyText(text).then(function () {
          btn.textContent = '已复制 ✓';
          setTimeout(function () { btn.textContent = old; }, 1600);
        }, function () {
          btn.textContent = '请手动复制：' + text;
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

  function init() { bindQrTabs(); bindZoom(); bindCopy(); bindOrderActions(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();