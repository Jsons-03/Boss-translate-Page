/* 自助购买弹层 v2：点「立即购买」→ 直接弹固定收款码 + 自动生成订单号 → 我已完成付款 → 轮询出码
   不再跳付款页（付款页在 worker 域名上，国内手机打不开；固定收款码走本站图片，稳） */
(function () {
  var API = 'https://boss-relay.minyong-business.workers.dev';
  var WX_QR = 'images/qr-wechat.png';
  var PLANS = {
    lite: { name: '轻量版', m: 9.9, y: 88 },
    basic: { name: '标准版', m: 29, y: 288 },
    pro: { name: '专业版', m: 69, y: 688 }
  };

  var st = { plan: 'basic', months: 1, no: '', claimed: false, code: '', err: '', busy: false, timer: 0 };
  var mask = null, body = null;

  function money(n) { return (Math.round(n * 100) / 100).toFixed(n % 1 === 0 ? 0 : 2); }
  function price(plan, months) {
    var p = PLANS[plan];
    return months % 12 === 0 ? p.y * (months / 12) : p.m * months;
  }
  function tail(no) { return no ? no.slice(-4) : ''; }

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
      if (e.target.classList && e.target.classList.contains('bb-x')) close();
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

    /* 已出码：只显示码 + 复制 */
    if (st.code) {
      body.innerHTML =
        '<div class="bb-state">付款已核对，订阅码如下</div>' +
        '<div class="bb-code" id="bb-code">' + st.code + '</div>' +
        '<button class="bb-btn" type="button" data-act="copy">复制订阅码</button>' +
        '<div class="bb-tip">点浏览器工具栏的「译」图标 → 上方状态条进「授权」页 → 粘进「激活码」→ 点「激活」；' +
        '再去「接口」页把服务商选成「订阅服务」，点「测试连接」显示译文就通了。<br>' +
        '这台电脑没装扩展？把这枚码存到手机/网盘，换机器再粘。</div>';
      return;
    }

    var html =
      '<div class="bb-seg">' +
        '<button type="button" data-months="1" class="' + (months === 1 ? 'on' : '') + '">月付 ¥' + money(p.m) + '</button>' +
        '<button type="button" data-months="12" class="' + (months === 12 ? 'on' : '') + '">年付 ¥' + money(p.y) + '</button>' +
      '</div>' +
      '<div class="bb-money">¥' + money(tot) + '<small>' + per + '</small></div>' +
      '<img class="bb-qr" id="bb-qr" alt="微信收款码" src="' + WX_QR + '" ' +
        'style="object-fit:contain;background:#fff;padding:6px;box-sizing:border-box">';

    if (st.no) {
      html +=
        '<div class="bb-no">订单号 <code id="bb-no">' + st.no + '</code></div>' +
        '<div class="bb-hint">微信扫码付款，<b>金额按 ¥' + money(tot) + ' 付</b>；' +
        '付款备注请写 <b>' + tail(st.no) + '</b>（订单号后 4 位，方便对账）</div>';
    } else if (st.err) {
      html +=
        '<div class="bb-no">订单号 <code>生成失败</code></div>' +
        '<div class="bb-hint">网络没连上，订单号没生成。可以先点下面的按钮重试；' +
        '急着付款就扫码付款后备注你的微信号，再发邮件到 ' +
        '<a href="mailto:minyong.business@gmail.com">minyong.business@gmail.com</a>。</div>' +
        '<button class="bb-btn ghost" type="button" data-act="retry">重新生成订单号</button>';
    } else {
      html +=
        '<div class="bb-no">订单号 <code>生成中…</code></div>' +
        '<div class="bb-hint">正在给你分配订单号，一秒就好</div>';
    }

    if (st.claimed) {
      html +=
        '<button class="bb-btn" type="button" disabled>已提交，等待发码…</button>' +
        '<div class="bb-state">已收到你的付款申报。核对到账后这里会自动变出订阅码（通常 5 分钟内，别关页面）</div>';
    } else {
      html +=
        '<input class="bb-in" id="bb-payer" maxlength="40" placeholder="付款用的微信昵称（对账用，必填）">' +
        '<input class="bb-in" id="bb-note" maxlength="80" placeholder="留言（选填，例如付款时间）">' +
        '<button class="bb-btn" type="button" data-act="claim"' + (st.no ? '' : ' disabled') + '>我已完成付款</button>' +
        '<div class="bb-state" id="bb-state"></div>';
    }

    html +=
      '<div class="bb-tip">付完记得点「我已完成付款」并填微信昵称——我核对到微信账单后发码。' +
      '钱付了但 10 分钟没出码？带订单号 <b>' + (st.no || '（见上方）') + '</b> 发邮件到 ' +
      '<a href="mailto:minyong.business@gmail.com">minyong.business@gmail.com</a>，我人工补发。</div>';

    body.innerHTML = html;
  }

  function state(msg, isErr) {
    var el = body.querySelector('#bb-state');
    if (!el) return;
    el.textContent = msg || '';
    el.className = 'bb-state' + (isErr ? ' err' : '');
  }

  function create() {
    st.no = ''; st.claimed = false; st.code = ''; st.err = ''; st.busy = false;
    stopPoll();
    render();
    fetch(API + '/buy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan: st.plan, months: st.months })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok) throw new Error('down');
      st.no = d.no;
      render();
      startPoll();
    }).catch(function () {
      st.err = 'down';
      render();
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
      if (m === st.months || st.busy) return;
      st.months = m; create(); return;
    }
    var act = t.dataset && t.dataset.act;
    if (act === 'copy') { copy(st.code, t); return; }
    if (act === 'retry') { create(); return; }
    if (act === 'claim') {
      if (!st.no) { return; }
      var payer = (body.querySelector('#bb-payer') || {}).value || '';
      var note = (body.querySelector('#bb-note') || {}).value || '';
      payer = payer.replace(/^\s+|\s+$/g, '');
      if (!payer) { state('请填一下付款用的微信昵称', true); return; }
      t.disabled = true; t.textContent = '提交中…';
      fetch(API + '/buy/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ no: st.no, payer: payer, note: note.replace(/^\s+|\s+$/g, '') })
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
    st.plan = plan; st.months = 1; st.code = ''; st.claimed = false; st.no = '';
    st.err = ''; st.busy = false;
    body.innerHTML = '';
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
