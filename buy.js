/* 自助购买弹层：点「立即购买」→ 服务端建单 → 付款二维码 → 我已付款 → 轮询出码 */
(function () {
  var API = 'https://boss-relay.minyong-business.workers.dev';
  var PLANS = {
    lite: { name: '轻量版', m: 9.9, y: 88 },
    basic: { name: '标准版', m: 29, y: 288 },
    pro: { name: '专业版', m: 69, y: 688 }
  };

  var st = { plan: 'basic', months: 1, no: '', payUrl: '', claimed: false, code: '', timer: 0 };
  var mask = null, body = null;

  function money(n) { return (Math.round(n * 100) / 100).toFixed(n % 1 === 0 ? 0 : 2); }
  function price(plan, months) {
    var p = PLANS[plan];
    return months % 12 === 0 ? p.y * (months / 12) : p.m * months;
  }

  function build() {
    if (mask) return;
    mask = document.createElement('div');
    mask.className = 'bb-mask';
    mask.innerHTML =
      '<div class="bb-box" role="dialog" aria-modal="true">' +
        '<div class="bb-head"><b id="bb-title">立即购买</b><button class="bb-x" type="button" aria-label="关闭">×</button></div>' +
        '<div class="bb-body" id="bb-body"></div>' +
      '</div>';
    document.body.appendChild(mask);
    body = mask.querySelector('#bb-body');
    mask.addEventListener('click', function (e) {
      if (e.target === mask) close();
      if (e.target.classList.contains('bb-x')) close();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    body.addEventListener('click', onClick);
  }

  function close() {
    if (mask) mask.classList.remove('on');
    stopPoll();
  }

  function stopPoll() { if (st.timer) { clearInterval(st.timer); st.timer = 0; } }

  function render() {
    var p = PLANS[st.plan], months = st.months;
    var tot = price(st.plan, months);
    var per = months % 12 === 0 ? '年付 · 相当于 ¥' + money(tot / (months / 12) / 12) + ' / 月' : '按月付';
    mask.querySelector('#bb-title').textContent = p.name + ' · 立即购买';

    var html =
      '<div class="bb-seg">' +
        '<button type="button" data-months="1" class="' + (months === 1 ? 'on' : '') + '">月付 ¥' + money(p.m) + '</button>' +
        '<button type="button" data-months="12" class="' + (months === 12 ? 'on' : '') + '">年付 ¥' + money(p.y) + '</button>' +
      '</div>';

    if (!st.no) {
      html += '<div class="bb-state">正在生成订单…</div>';
    } else {
      html +=
        '<div class="bb-money">¥' + money(tot) + '<small>' + per + '</small></div>' +
        '<img class="bb-qr" id="bb-qr" alt="付款二维码" src="' + API + '/qr?d=' + encodeURIComponent(st.payUrl) + '&s=260">' +
        '<div class="bb-no">订单号 <code id="bb-no">' + st.no + '</code></div>' +
        '<div class="bb-hint">手机微信扫上面的码打开付款页，<b>金额按 ¥' + money(tot) + ' 付</b><br>电脑上也能直接点这个 <a href="' + st.payUrl + '" target="_blank" rel="noopener">付款页链接</a></div>';
    }

    if (st.code) {
      html =
        '<div class="bb-code" id="bb-code">' + st.code + '</div>' +
        '<button class="bb-btn" type="button" data-act="copy">复制订阅码</button>' +
        '<div class="bb-tip">粘到扩展「接口」页的「订阅码」框里，点保存即生效。<br>' +
        '这台电脑没装扩展？手机扫下面的码，把同一枚码复制过去。</div>' +
        '<img class="bb-qr" alt="领取页二维码" src="' + API + '/qr?d=' + encodeURIComponent(st.payUrl) + '&s=260">';
    } else if (st.claimed) {
      html +=
        '<button class="bb-btn" type="button" disabled>已提交，等待发码…</button>' +
        '<div class="bb-state">已收到你的付款申报，核对到账后这个框会自动变出订阅码（通常 5 分钟内，别关页面）</div>';
    } else if (st.no) {
      html +=
        '<input class="bb-in" id="bb-payer" maxlength="40" placeholder="付款用的微信昵称（对账用）">' +
        '<input class="bb-in" id="bb-note" maxlength="80" placeholder="留言（选填，例如付款时间）">' +
        '<button class="bb-btn" type="button" data-act="claim">我已完成付款</button>' +
        '<div class="bb-state" id="bb-state"></div>' +
        '<div class="bb-tip">钱付了但 10 分钟没出码？带着订单号 <b>' + st.no + '</b> 发邮件到 ' +
        '<a href="mailto:minyong.business@gmail.com">minyong.business@gmail.com</a>，我人工补发。</div>';
    }

    body.innerHTML = html;
  }

  function state(msg, isErr) {
    var el = body.querySelector('#bb-state');
    if (!el) return;
    el.textContent = msg || '';
    el.className = 'bb-state' + (isErr ? ' err' : '');
  }

  function create() {
    st.no = ''; st.payUrl = ''; st.claimed = false; st.code = '';
    stopPoll();
    render();
    fetch(API + '/buy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan: st.plan, months: st.months })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok) throw new Error((d && d.error && d.error.message) || '下单失败');
      st.no = d.no; st.payUrl = d.payUrl;
      render();
      startPoll();
    }).catch(function (e) {
      st.no = '';
      render();
      state('下单失败：' + (e.message || '网络不稳，请刷新重试'), true);
    });
  }

  function startPoll() {
    stopPoll();
    st.timer = setInterval(function () {
      if (!st.no) return;
      fetch(API + '/order?no=' + encodeURIComponent(st.no)).then(function (r) { return r.json(); })
        .then(function (d) {
          if (d && d.status === 'paid' && d.code) { st.code = d.code; stopPoll(); render(); }
        }).catch(function () { });
    }, 3500);
  }

  function copy(text, btn) {
    var done = function () {
      if (!btn) return;
      var t = btn.textContent;
      btn.textContent = '已复制 ✓';
      setTimeout(function () { btn.textContent = t; }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, done); return;
    }
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) { }
    document.body.removeChild(ta); done();
  }

  function onClick(e) {
    var t = e.target;
    if (t.dataset && t.dataset.months) {
      var m = Number(t.dataset.months);
      if (m === st.months) return;
      st.months = m; create(); return;
    }
    var act = t.dataset && t.dataset.act;
    if (act === 'copy') { copy(st.code, t); return; }
    if (act === 'claim') {
      var payer = (body.querySelector('#bb-payer') || {}).value || '';
      var note = (body.querySelector('#bb-note') || {}).value || '';
      payer = payer.trim();
      if (!payer) { state('请填一下付款用的微信昵称', true); return; }
      t.disabled = true; t.textContent = '提交中…';
      fetch(API + '/buy/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ no: st.no, payer: payer, note: note.trim() })
      }).then(function (r) { return r.json(); }).then(function (d) {
        if (d && d.ok) { st.claimed = true; render(); return; }
        if (d && d.status === 'paid') { st.code = d.code; render(); return; }
        t.disabled = false; t.textContent = '我已完成付款';
        state((d && d.error && d.error.message) || '提交失败，请重试', true);
      }).catch(function () {
        t.disabled = false; t.textContent = '我已完成付款';
        state('网络不稳，请再点一次', true);
      });
    }
  }

  function open(plan) {
    if (!PLANS[plan]) return;
    build();
    st.plan = plan; st.months = 1; st.code = '';
    mask.classList.add('on');
    create();
  }

  function bind() {
    var list = document.querySelectorAll('[data-buy]');
    for (var i = 0; i < list.length; i++) {
      list[i].addEventListener('click', function (e) {
        e.preventDefault();
        open(this.getAttribute('data-buy'));
      });
    }
  }

  window.BossBuy = { open: open, close: close };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();
})();
