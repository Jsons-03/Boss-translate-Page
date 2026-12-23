/* 自助购买 / 自助续费 弹层 v3
   - 购买：点「立即购买」→ 弹固定收款码 + 自动生成订单号（64 位随机）→ 我已完成付款 → 轮询出码
   - 续费：点「续费 / 我要续费」→ 填订阅码（BTK.…）→ 选月付/年付 → 按原档位报价 → 扫码付款 → 到期日自动延长
   - 订单密钥 secret 只存在本页 sessionStorage（防别人拿订单号冒领订阅码）
   - 金额一律以 Worker 返回为准；付款页（/pay）不再吐出订阅码 */
(function () {
  var API = 'https://boss-relay.minyong-business.workers.dev';
  var WX_QR = 'images/qr-wechat.png';
  var ALI_QR = 'images/qr-alipay.png';
  var QQ = '2845816133';
  var BUYOUT_PRICE = { 1: 299, 3: 499 };
  var PLANS = {
    lite: { name: '轻量版', m: 9.9, y: 88 },
    basic: { name: '标准版', m: 29, y: 288 },
    pro: { name: '专业版', m: 69, y: 688 }
  };
  var SS_KEY = 'bossBuyOrderV3';
  var WF_KEY = 'bossWaffoPendingV1';

  var st = {
    mode: 'new', plan: 'basic', months: 1,
    target: '', no: '', secret: '', claimed: false,
    licCode: '', err: '', errMsg: '', busy: false, timer: 0,
    amount: 0, planName: '', monthsText: '', expectedExp: '', curExp: '', done: '',
    seats: 1, pay: 'wx', contact: ''
  };
  var mask = null, body = null, lastFocus = null;

  function getLang() {
    var i = window.BossSiteI18n;
    if (i && i.getLang) return i.getLang();
    return (document.documentElement.getAttribute('lang') || '').toLowerCase().indexOf('en') === 0 ? 'en' : 'zh';
  }
  function tr(zh, en) { return getLang() === 'en' ? en : zh; }
  function focusables() {
    if (!mask) return [];
    return Array.prototype.filter.call(mask.querySelectorAll('a[href],button,input,textarea,select,[tabindex]:not([tabindex="-1"])'), function (el) {
      return !el.disabled && el.offsetParent !== null;
    });
  }
  function focusBox() {
    if (!mask) return;
    var box = mask.querySelector('.bb-box');
    if (box) { try { box.focus({ preventScroll: true }); } catch (e) { box.focus(); } }
  }
  function showMask() {
    lastFocus = document.activeElement;
    mask.classList.add('on');
    document.body.classList.add('modal-open');
    document.body.style.overflow = 'hidden';
    focusBox();
  }

  function money(n) { return (Math.round(Number(n) * 100) / 100).toFixed(Number(n) % 1 === 0 ? 0 : 2); }
  function price(plan, months) {
    var p = PLANS[plan];
    return months % 12 === 0 ? p.y * (months / 12) : p.m * months;
  }
  function tail(no) { return no ? no.slice(-4) : ''; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function saveOrder() {
    try {
      sessionStorage.setItem(SS_KEY, JSON.stringify({
        mode: st.mode, plan: st.plan, months: st.months, no: st.no, secret: st.secret,
        target: st.target, amount: st.amount, planName: st.planName, expectedExp: st.expectedExp
      }));
    } catch (e) { /* 隐私模式忽略 */ }
  }
  function clearOrder() { try { sessionStorage.removeItem(SS_KEY); } catch (e) { } }

  function saveWaffoPending(p) {
    try { localStorage.setItem(WF_KEY, JSON.stringify(p)); } catch (e) { /* 隐私模式忽略 */ }
  }

  function build() {
    if (mask) return;
    mask = document.createElement('div');
    mask.className = 'bb-mask';
    mask.innerHTML =
      '<div class="bb-box" role="dialog" aria-modal="true" aria-labelledby="bb-title" tabindex="-1">' +
        '<div class="bb-head"><b id="bb-title">立即购买</b><button class="bb-x" type="button" aria-label="关闭">×</button></div>' +
        '<div class="bb-body" id="bb-body"></div>' +
      '</div>';
    document.body.appendChild(mask);
    body = mask.querySelector('#bb-body');
    mask.addEventListener('click', function (e) {
      if (e.target === mask) close();
      if (e.target.classList && e.target.classList.contains('bb-x')) close();
    });
    document.addEventListener('keydown', function (e) {
      if (!mask || !mask.classList.contains('on')) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') return;
      var f = focusables();
      if (!f.length) { e.preventDefault(); focusBox(); return; }
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === mask.querySelector('.bb-box'))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (!mask.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    });
    body.addEventListener('click', onClick);
  }

  function close() {
    if (!mask) return;
    var wasOpen = mask.classList.contains('on');
    mask.classList.remove('on');
    document.body.classList.remove('modal-open');
    document.body.style.overflow = '';
    stopPoll();
    if (wasOpen && lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }
  function stopPoll() { if (st.timer) { clearInterval(st.timer); st.timer = 0; } }

  function qqLine(extra) {
    return '<div class="bb-tip">' + extra + ' 加客服 QQ：' +
      '<a href="https://wpa.qq.com/msgrd?v=3&uin=' + QQ + '&site=qq&menu=yes" target="_blank" rel="noopener"><b>' + QQ + '</b></a>' +
      '（好友验证填「Boss翻译」）' + (st.no ? '，带上订单号 <b>' + esc(st.no) + '</b>' : '') + '。</div>';
  }

  /* ---------- 买断版 · 人工下单向导 ---------- */
  function renderBuyout() {
    var seats = st.seats === 3 ? 3 : 1;
    var amt = BUYOUT_PRICE[seats];
    var pay = st.pay === 'ali' ? 'ali' : 'wx';
    mask.querySelector('#bb-title').textContent = '买断版 · 人工下单';
    body.innerHTML =
      '<div class="bb-seg" style="margin-bottom:12px">' +
        '<button type="button" data-seats="1" class="' + (seats === 1 ? 'on' : '') + '">1 台 · ¥299</button>' +
        '<button type="button" data-seats="3" class="' + (seats === 3 ? 'on' : '') + '">3 台 · ¥499</button>' +
      '</div>' +
      '<div class="bb-money">¥' + amt + '<small>永久有效 · 本地离线码</small></div>' +
      '<div class="bb-seg" style="margin:10px 0 0">' +
        '<button type="button" data-pay="wx" class="' + (pay === 'wx' ? 'on' : '') + '">微信收款码</button>' +
        '<button type="button" data-pay="ali" class="' + (pay === 'ali' ? 'on' : '') + '">支付宝收款码</button>' +
      '</div>' +
      '<img class="bb-qr" id="bo-qr" alt="' + (pay === 'ali' ? '支付宝收款码' : '微信收款码') + '" src="' + (pay === 'ali' ? ALI_QR : WX_QR) + '">' +
      '<div class="bb-hint">扫码付款 <b>¥' + amt + '</b>；付款备注写清 <b>「买断' + seats + '台」+ 你的微信号或邮箱</b>' +
        (pay === 'ali' ? '（支付宝收款人：杰森小书屋）' : '（微信收款人：Jason）') + '。</div>' +
      '<input class="bb-in" id="bo-contact" maxlength="60" placeholder="你的微信号或邮箱（用于生成付款备注，选填）" value="' + esc(st.contact) + '" autocomplete="off">' +
      '<button class="bb-btn" type="button" data-act="buyo-copy">复制付款备注</button>' +
      '<div class="bb-state" id="bb-state"></div>' +
      '<div class="bb-tip" style="text-align:center">付完后加客服 QQ：' +
        '<a href="https://wpa.qq.com/msgrd?v=3&uin=' + QQ + '&site=qq&menu=yes" target="_blank" rel="noopener"><b>' + QQ + '</b></a>' +
        ' 发付款截图，核对后 <b>24 小时内人工发离线码</b>。<br>' +
        '买断版不含云端额度，激活后需在扩展「接口」页填入你自己的 API Key。</div>';
  }

  function render() {
    if (st.mode === 'buyout') { renderBuyout(); return; }
    var p = PLANS[st.plan] || PLANS.basic, months = st.months;

    /* ---------- 已完成：新购出码 / 续费成功 ---------- */
    if (st.done === 'new' && st.licCode) {
      mask.querySelector('#bb-title').textContent = (st.planName || p.name) + ' · 订阅码';
      body.innerHTML =
        '<div class="bb-state">付款已核对，订阅码如下（已尝试复制到剪贴板）</div>' +
        '<div class="bb-code" id="bb-code">' + esc(st.licCode) + '</div>' +
        '<button class="bb-btn" type="button" data-act="copy">复制订阅码</button>' +
        '<div class="bb-tip">点浏览器工具栏的「译」图标 → 上方状态条进「授权」页 → 粘进「激活码」→ 点「激活」；' +
        '再去「接口」页把服务商选成「订阅服务」，点「测试连接」显示译文就通了。<br>' +
        '这枚码只在这里显示一次，请顺手存到手机/网盘，换电脑再粘。</div>' +
        qqLine('没收到码或码不对？');
      return;
    }
    if (st.done === 'renew') {
      mask.querySelector('#bb-title').textContent = '续费成功';
      body.innerHTML =
        '<div class="bb-state">已核对到账，有效期已延长</div>' +
        '<div class="bb-code" id="bb-code">' + esc(st.licCode) + '</div>' +
        '<button class="bb-btn" type="button" data-act="copy">复制订阅码</button>' +
        '<div class="bb-tip">订阅码不变，到期日已延长至 <b>' + esc(st.expectedExp || '—') + '</b>' +
        (st.curExp ? '（原到期日 ' + esc(st.curExp) + '）' : '') + '。<br>' +
        '回到扩展点「刷新」即可看到新的到期日，无需重新激活。</div>' +
        qqLine('到期日没变？');
      return;
    }

    var html = '';

    /* ---------- 续费第 1 步：填码 + 选时长 ---------- */
    if (st.mode === 'renew' && !st.no) {
      mask.querySelector('#bb-title').textContent = '订阅续费';
      html =
        '<div class="bb-hint">把扩展「授权」页里的订阅码（<b>BTK.</b> 开头那串）粘进来，按原档位续费，码不变、到期日自动延长。</div>' +
        '<input class="bb-in" id="bb-target" maxlength="64" placeholder="BTK.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" ' +
          'value="' + esc(st.target) + '" autocomplete="off" spellcheck="false">' +
        '<div class="bb-seg">' +
          '<button type="button" data-months="1" class="' + (months === 1 ? 'on' : '') + '">续 1 个月</button>' +
          '<button type="button" data-months="12" class="' + (months === 12 ? 'on' : '') + '">续 1 年（更省）</button>' +
        '</div>' +
        '<div class="bb-tip">月付价：轻量版 ¥9.9 / 标准版 ¥29 / 专业版 ¥69；年付：¥88 / ¥288 / ¥688。<br>' +
        '还没买过？关掉本窗口，点页面上的档位卡片「立即购买」。</div>' +
        '<button class="bb-btn" type="button" data-act="quote"' + (st.busy ? ' disabled' : '') + '>下一步：生成续费订单</button>' +
        '<div class="bb-state' + (st.err ? ' err' : '') + '" id="bb-state">' + esc(st.err || '') + '</div>';
      body.innerHTML = html;
      return;
    }

    /* ---------- 购买 / 续费第 2 步：金额 + 收款码 + 订单号 ---------- */
    var title = st.mode === 'renew' ? '订阅续费 · 扫码付款' : (p.name + ' · 立即购买');
    mask.querySelector('#bb-title').textContent = title;

    var tot = st.no && st.amount ? Number(st.amount) : (st.mode === 'renew' ? 0 : price(st.plan, months));
    var per = st.mode === 'renew'
      ? (st.planName ? st.planName + (st.monthsText ? ' · ' + st.monthsText : '') : '按原档位续费')
      : (months % 12 === 0 ? '年付 · 相当于 ¥' + money(tot / (months / 12) / 12) + ' / 月' : '按月付');

    if (st.mode === 'new' && !st.no) {
      html +=
        '<div class="bb-seg">' +
          '<button type="button" data-months="1" class="' + (months === 1 ? 'on' : '') + '">月付 ¥' + money(p.m) + '</button>' +
          '<button type="button" data-months="12" class="' + (months === 12 ? 'on' : '') + '">年付 ¥' + money(p.y) + '</button>' +
        '</div>';
    }
    if (tot > 0) {
      html += '<div class="bb-money">¥' + money(tot) + '<small>' + esc(per) + '</small></div>';
      if (st.mode === 'renew' && st.expectedExp) {
        html += '<div class="bb-hint">续费后到期日预计为 <b>' + esc(st.expectedExp) + '</b>，订阅码不变。</div>';
      }
    }
    html +=
      '<img class="bb-qr" id="bb-qr" alt="微信收款码" src="' + WX_QR + '" ' +
        'style="object-fit:contain;background:#fff;padding:6px;box-sizing:border-box">';

    if (st.no) {
      html +=
        '<div class="bb-no">订单号 <code id="bb-no">' + esc(st.no) + '</code>' +
          (st.mode === 'renew' ? '<small> · 续费 <code>' + esc(st.target.slice(-8)) + '…</code></small>' : '') + '</div>' +
        '<div class="bb-hint">微信扫码付款，<b>金额按 ¥' + money(tot) + ' 付</b>；' +
        '付款备注请写 <b>' + tail(st.no) + '</b>（订单号后 4 位，方便对账）</div>';
    } else if (st.err) {
      html +=
        '<div class="bb-no">订单号 <code>' + tr('生成失败', 'Generation failed') + '</code></div>';
      if (st.errMsg) {
        html +=
          '<div class="bb-hint">' + esc(st.errMsg) + '</div>' +
          '<div class="bb-hint">' +
          tr('可以先点下面的按钮重试；急着付款就扫码付款后备注你的微信号，再加客服 QQ 或发邮件到 ',
            'You can retry with the button below. If you need to pay now, scan and pay, note your WeChat ID, then contact QQ or email ') +
          '<a href="mailto:support@boss-translator.online">support@boss-translator.online</a>。</div>';
      } else {
        html +=
          '<div class="bb-hint">' +
          tr('网络没连上，订单号没生成。可以先点下面的按钮重试；急着付款就扫码付款后备注你的微信号，再加客服 QQ 或发邮件到 ',
            'No network connection, so the order number was not generated. Click the button below to retry; if you need to pay now, scan and pay, note your WeChat ID, then contact QQ or email ') +
          '<a href="mailto:support@boss-translator.online">support@boss-translator.online</a>。</div>';
      }
      html += '<button class="bb-btn ghost" type="button" data-act="retry">重新生成订单号</button>';
    } else {
      html +=
        '<div class="bb-no">订单号 <code>生成中…</code></div>' +
        '<div class="bb-hint">正在给你分配订单号，一秒就好</div>';
    }

    if (st.claimed) {
      html +=
        '<button class="bb-btn" type="button" disabled>已提交，等待发码…</button>' +
        '<div class="bb-state">已收到你的付款申报。核对到账后这里会自动变出' +
        (st.mode === 'renew' ? '续费结果' : '订阅码') + '（通常 5 分钟内，别关页面）</div>';
    } else {
      html +=
        '<input class="bb-in" id="bb-payer" maxlength="40" placeholder="付款用的微信昵称（对账用，必填）">' +
        '<input class="bb-in" id="bb-note" maxlength="80" placeholder="留言（选填，例如付款时间）">' +
        '<button class="bb-btn" type="button" data-act="claim"' + (st.no ? '' : ' disabled') + '>我已完成付款</button>' +
        '<div class="bb-state" id="bb-state"></div>';
    }
    html += qqLine('付完记得点「我已完成付款」并填微信昵称——核对微信账单后自动发码；' +
      (st.mode === 'renew' ? '10 分钟没到账？' : '钱付了但 10 分钟没出码？'));
    body.innerHTML = html;
  }

  function state(msg, isErr) {
    var el = body.querySelector('#bb-state');
    if (!el) return;
    el.textContent = msg || '';
    el.className = 'bb-state' + (isErr ? ' err' : '');
  }

  /* 新购下单 */
  function create() {
    st.no = ''; st.secret = ''; st.claimed = false; st.done = ''; st.err = ''; st.errMsg = ''; st.busy = false;
    st.licCode = ''; st.amount = 0; st.planName = ''; st.monthsText = ''; st.expectedExp = ''; st.curExp = '';
    stopPoll(); clearOrder();
    render();
    fetch(API + '/buy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan: st.plan, months: st.months })
    }).then(function (r) {
      return r.json().then(function (d) {
        return { ok: r.ok, status: r.status, d: d };
      }, function () {
        return { ok: false, status: r.status, d: null };
      });
    }).then(function (res) {
      var d = res.d;
      if (!d || !d.ok) {
        var code = d && d.error && d.error.code;
        var msg = (d && d.error && d.error.message) || '下单失败，请稍后再试';
        if (getLang() === 'en') {
          if (code === 'BUY_TOO_MANY') msg = 'Too many unpaid orders. Please finish an existing order or wait for it to expire.';
          else if (code === 'RATE_LIMIT') msg = 'Too many requests. Please try again later.';
          else msg = 'Order creation failed. Please try again later.';
        }
        st.err = 'down';
        st.errMsg = msg;
        render(); return;
      }
      st.no = d.no; st.secret = d.secret || ''; st.amount = Number(d.amount) || 0;
      st.planName = d.planName || ''; st.monthsText = monthsLabel(d.months);
      st.errMsg = '';
      saveOrder(); render(); startPoll();
    }).catch(function () {
      st.err = 'down'; st.errMsg = ''; render();
    });
  }

  function monthsLabel(m) {
    m = Number(m) || 1;
    return m % 12 === 0 ? (m / 12) + ' 年' : m + ' 个月';
  }

  /* 续费：先报价建单 */
  function quote() {
    var elIn = body.querySelector('#bb-target');
    var code = (elIn ? elIn.value : st.target || '').trim().replace(/\s+/g, '');
    if (!code) { state('请先粘贴订阅码（BTK. 开头）', true); return; }
    if (!/^BTK\./i.test(code)) { state('订阅码应以 BTK. 开头，可在扩展「授权」页复制', true); return; }
    st.target = code; st.busy = true; st.err = ''; render();
    fetch(API + '/renew/quote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: code, months: st.months })
    }).then(function (r) { return r.json(); }).then(function (d) {
      st.busy = false;
      if (!d || !d.ok) { st.err = (d && d.error && d.error.message) || '续费下单失败，请核对订阅码'; render(); return; }
      st.no = d.no; st.secret = d.secret || ''; st.amount = Number(d.amount) || 0;
      st.planName = d.planName || ''; st.monthsText = monthsLabel(d.months);
      st.expectedExp = d.expectedExp || ''; st.curExp = d.currentExp || '';
      saveOrder(); render(); startPoll();
    }).catch(function () { st.busy = false; st.err = '网络没连上，请再点一次'; render(); });
  }

  function handleOrderData(d) {
    if (!d || !d.ok) return;
    if (d.status === 'paid') {
      stopPoll();
      if (d.kind === 'renew') {
        st.licCode = d.code || st.target; st.expectedExp = d.exp || st.expectedExp; st.done = 'renew';
      } else {
        st.licCode = d.code || ''; st.done = 'new';
        if (d.code) { try { navigator.clipboard && navigator.clipboard.writeText(d.code); } catch (e) { } }
      }
      render(); return;
    }
    if (d.status === 'claimed') {
      if (!st.claimed && !st.done) { st.claimed = true; render(); }
      return;
    }
    if (d.status === 'rejected') {
      stopPoll(); st.err = 'rej'; st.errMsg = ''; st.no = ''; st.secret = ''; st.claimed = false; clearOrder();
      render(); state('这笔订单未通过核对（没查到对应付款或金额不符）。可重新下单，或加客服 QQ 咨询', true); return;
    }
    if (d.status === 'expired') {
      stopPoll(); st.err = 'exp'; st.errMsg = ''; st.no = ''; st.secret = ''; st.claimed = false; clearOrder();
      render(); state('订单已过期，请重新下单', true);
    }
  }

  function fetchOrderOnce() {
    if (!st.no) return;
    fetch(API + '/order?no=' + encodeURIComponent(st.no) + '&s=' + encodeURIComponent(st.secret))
      .then(function (r) { return r.json(); })
      .then(handleOrderData).catch(function () { });
  }

  function startPoll() {
    stopPoll();
    st.timer = setInterval(function () {
      if (!st.no) return;
      fetch(API + '/order?no=' + encodeURIComponent(st.no) + '&s=' + encodeURIComponent(st.secret))
        .then(function (r) { return r.json(); })
        .then(handleOrderData).catch(function () { });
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
    var t = (e.target && e.target.closest) ? (e.target.closest('[data-months],[data-seats],[data-pay],[data-act]') || e.target) : e.target;
    if (t.dataset && t.dataset.seats && st.mode === 'buyout') {
      var cEl0 = body.querySelector('#bo-contact'); if (cEl0) st.contact = cEl0.value;
      st.seats = Number(t.dataset.seats) === 3 ? 3 : 1; render(); return;
    }
    if (t.dataset && t.dataset.pay && st.mode === 'buyout') {
      var cEl1 = body.querySelector('#bo-contact'); if (cEl1) st.contact = cEl1.value;
      st.pay = t.dataset.pay === 'ali' ? 'ali' : 'wx'; render(); return;
    }
    if (t.dataset && t.dataset.months) {
      var m = Number(t.dataset.months);
      if (m === st.months || st.busy) return;
      st.months = m;
      if (st.mode === 'renew') { var elIn = body.querySelector('#bb-target'); if (elIn) st.target = elIn.value; st.err = ''; st.no = ''; st.busy = false; render(); }
      else create();
      return;
    }
    var act = t.dataset && t.dataset.act;
    if (act === 'copy') { copy(st.licCode, t); return; }
    if (act === 'buyo-copy') {
      var cEl = body.querySelector('#bo-contact');
      var contact = cEl ? cEl.value.replace(/^\s+|\s+$/g, '') : '';
      st.contact = contact;
      var seats = st.seats === 3 ? 3 : 1;
      var remark = '买断' + seats + '台' + (contact ? '，联系方式：' + contact : '');
      copy(remark, t);
      state(contact ? '已复制付款备注：' + remark : '已复制「买断' + seats + '台」；建议再填上微信号或邮箱，方便核对后发码', !contact);
      return;
    }
    if (act === 'retry') { if (st.mode === 'renew') { st.no = ''; st.err = ''; render(); } else create(); return; }
    if (act === 'quote') { quote(); return; }
    if (act === 'close-guide') { close(); return; }
    if (act === 'waffo-pay') { startWaffoCheckout(t); return; }
    if (act === 'claim') {
      if (!st.no) return;
      var payer = (body.querySelector('#bb-payer') || {}).value || '';
      var note = (body.querySelector('#bb-note') || {}).value || '';
      payer = payer.replace(/^\s+|\s+$/g, '');
      if (!payer) { state('请填一下付款用的微信昵称', true); return; }
      t.disabled = true; t.textContent = '提交中…';
      fetch(API + '/buy/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ no: st.no, s: st.secret, payer: payer, note: note.replace(/^\s+|\s+$/g, '') })
      }).then(function (r) { return r.json(); }).then(function (d) {
        if (d && d.ok && d.status === 'claimed') { st.claimed = true; render(); return; }
        if (d && d.ok && d.status === 'paid') {
          stopPoll();
          if (d.kind === 'renew') { st.licCode = d.code || st.target; st.expectedExp = d.exp || st.expectedExp; st.done = 'renew'; }
          else { st.licCode = d.code || ''; st.done = 'new'; }
          render(); return;
        }
        t.disabled = false; t.textContent = '我已完成付款';
        state((d && d.error && d.error.message) || '提交失败，请重试', true);
      }).catch(function () {
        t.disabled = false; t.textContent = '我已完成付款';
        state('网络不稳，请再点一次', true);
      });
    }
  }

  /* 恢复刷新前没走完的订单（同一个标签页内） */
  function resumeIfAny() {
    try {
      var raw = sessionStorage.getItem(SS_KEY);
      if (!raw) return false;
      var s = JSON.parse(raw);
      if (!s || !s.no || !s.secret) return false;
      st.mode = s.mode === 'renew' ? 'renew' : 'new';
      st.plan = PLANS[s.plan] ? s.plan : 'basic';
      st.months = Number(s.months) || 1;
      st.no = s.no; st.secret = s.secret; st.target = s.target || '';
      st.amount = Number(s.amount) || 0; st.planName = s.planName || '';
      st.expectedExp = s.expectedExp || ''; st.monthsText = monthsLabel(st.months);
      st.claimed = false; st.done = ''; st.err = ''; st.errMsg = '';
      return true;
    } catch (e) { return false; }
  }

  function open(plan, months) {
    if (!PLANS[plan]) return;
    build();
    stopPoll(); clearOrder();
    st.mode = 'new'; st.plan = plan; st.months = Number(months) === 12 ? 12 : 1; st.claimed = false; st.no = ''; st.secret = '';
    st.licCode = ''; st.done = ''; st.err = ''; st.errMsg = ''; st.busy = false;
    st.amount = 0; st.planName = ''; st.monthsText = ''; st.expectedExp = ''; st.curExp = ''; st.target = '';
    st.seats = 1; st.pay = 'wx'; st.contact = '';
    body.innerHTML = '';
    showMask();
    render();
    create();
  }

  /* 买断版人工下单向导 */
  function openBuyout(seats) {
    build();
    stopPoll(); clearOrder();
    st.mode = 'buyout';
    st.seats = Number(seats) === 3 ? 3 : 1;
    st.pay = 'wx'; st.contact = ''; st.err = ''; st.done = ''; st.no = ''; st.secret = '';
    body.innerHTML = '';
    showMask();
    render();
  }

  /* 继续本标签页里未完成的订单（sessionStorage 里存着订单号 + 订单密钥） */
  function resume() {
    build();
    stopPoll();
    if (!resumeIfAny()) {
      if (mask) mask.classList.remove('on');
      return false;
    }
    body.innerHTML = '';
    showMask();
    render();
    fetchOrderOnce();
    startPoll();
    return true;
  }

  /* 按订单号查进度（不带订单密钥，Worker 只回状态不回码） */
  function queryOrder(no) {
    no = String(no || '').replace(/\s+/g, '').toUpperCase();
    if (!/^B[0-9A-F]{10,30}$/.test(no)) {
      return Promise.resolve({ ok: false, error: '订单号格式不对：应以 B 开头，形如 B261218A1B2C3D4' });
    }
    return fetch(API + '/order?no=' + encodeURIComponent(no))
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok) return { ok: false, error: (d && d.error && d.error.message) || '查询失败，请稍后再试' };
        return { ok: true, data: d };
      })
      .catch(function () { return { ok: false, error: '网络没连上，请稍后再试' }; });
  }

  function openRenew(code) {
    build();
    stopPoll(); clearOrder();
    if (!resumeIfAny()) {
      st.mode = 'renew'; st.months = 1; st.no = ''; st.secret = ''; st.claimed = false;
      st.licCode = ''; st.done = ''; st.err = ''; st.errMsg = ''; st.busy = false;
      st.amount = 0; st.planName = ''; st.monthsText = ''; st.expectedExp = ''; st.curExp = '';
      st.target = String(code || '').trim();
    }
    body.innerHTML = '';
    showMask();
    render();
    if (st.no) startPoll();
  }

  /* 美元付款（Waffo Pancake）：点击后由 Worker 创建收银台会话并整页跳转，付款后回官网展示授权码 */
  var wfSt = { info: null, busy: false };

  function openWaffoCheckout(plan, monthsOrSeats) {
    build(); stopPoll();
    var isEn = getLang() === 'en';
    var namesZh = { lite: '轻量版', basic: '标准版', pro: '专业版', life: '买断版' };
    var namesEn = { lite: 'Lite', basic: 'Standard', pro: 'Pro', life: 'Lifetime' };
    var key = PLANS[plan] ? plan : (plan === 'life' ? 'life' : 'basic');
    var productKey, priceLine, priceSub;
    if (key === 'life') {
      var seats = Number(monthsOrSeats) === 3 ? 3 : 1;
      productKey = 'life-' + seats;
      priceLine = seats === 3 ? 'US$69.99' : 'US$39.99';
      priceSub = isEn ? ('Lifetime · ' + seats + ' device' + (seats > 1 ? 's' : '') + ' · one-time payment') : ('买断版 · ' + seats + ' 台设备 · 一次付清，永久有效');
    } else {
      var months = Number(monthsOrSeats) === 12 ? 12 : 1;
      var isY = months === 12;
      productKey = key + (isY ? '-year' : '-month');
      var usd = { lite: { m: '1.99', y: '14.99' }, basic: { m: '4.99', y: '39.99' }, pro: { m: '9.99', y: '69.99' } };
      priceLine = 'US$' + (isY ? usd[key].y : usd[key].m);
      priceSub = (isEn ? namesEn[key] : namesZh[key]) + (isY ? (isEn ? ' · yearly' : ' · 年付') : (isEn ? ' · monthly' : ' · 月付')) + (isY ? (isEn ? ' · no auto-renewal' : ' · 不自动续费') : '');
    }
    wfSt.info = { productKey: productKey, plan: key, planName: priceSub, priceLine: priceLine };
    wfSt.busy = false;
    mask.querySelector('#bb-title').textContent = isEn ? 'Pay in USD — Waffo secure checkout' : '美元付款 · Waffo 安全收银台';
    var lead = isEn
      ? 'You will be redirected to Waffo Pancake, our merchant of record, to pay by card or another supported method. Once payment succeeds, you come back here and your license code appears automatically.'
      : '点击下方按钮跳转到 Waffo Pancake 安全收银台，可用银行卡等方式付款。付款成功后会自动回到本页并显示授权码，无需联系客服。';
    var note = isEn
      ? 'Waffo Pancake is the merchant of record for USD orders and provides the receipt. The final amount and any applicable tax are shown on the Waffo checkout page. No auto-renewal — plans are one-time purchases for the selected term.'
      : 'Waffo Pancake 是美元订单的记录商户（Merchant of Record），收据由 Waffo 提供；最终金额与适用税费以收银台显示为准。订阅为单期一次性购买，不自动续费。';
    body.innerHTML =
      '<div class="bb-usd-price"><b>' + priceLine + '</b><small>' + priceSub + '</small></div>' +
      '<p class="bb-wf-lead">' + lead + '</p>' +
      '<label class="bb-wf-label" for="bb-wf-email">' + (isEn ? 'Receipt email (optional)' : '收据邮箱（可选，收银台也可填写）') + '</label>' +
      '<input class="bb-wf-email" id="bb-wf-email" type="email" inputmode="email" autocomplete="email" maxlength="120" placeholder="you@example.com">' +
      '<div class="bb-tip">' + note + '</div>' +
      '<div class="bb-wf-err" id="bb-wf-err" role="alert" hidden></div>' +
      '<div class="bb-guide-acts">' +
        '<button class="bb-btn" type="button" data-act="waffo-pay">' + (isEn ? 'Continue to Waffo secure checkout →' : '前往 Waffo 安全收银台支付 →') + '</button>' +
        '<a class="bb-btn ghost" href="payment.html#usd">' + (isEn ? 'See USD payment details' : '查看美元付款说明') + '</a>' +
        '<button class="bb-btn ghost" type="button" data-act="close-guide">' + (isEn ? 'Cancel' : '取消') + '</button>' +
      '</div>';
    showMask();
  }

  function startWaffoCheckout(btn) {
    var info = wfSt.info;
    if (!info || wfSt.busy) return;
    var isEn = getLang() === 'en';
    var errEl = body.querySelector('#bb-wf-err');
    var emailEl = body.querySelector('#bb-wf-email');
    var email = emailEl ? emailEl.value.replace(/^\s+|\s+$/g, '') : '';
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (errEl) { errEl.hidden = false; errEl.textContent = isEn ? 'Please check the email address, or leave it blank.' : '邮箱格式不对，请检查或留空。'; }
      if (emailEl) emailEl.focus();
      return;
    }
    wfSt.busy = true;
    if (errEl) { errEl.hidden = true; errEl.textContent = ''; }
    btn.disabled = true;
    btn.textContent = isEn ? 'Creating secure checkout…' : '正在创建 Waffo 收银台…';
    fetch(API + '/waffo/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productKey: info.productKey, source: 'website', lang: isEn ? 'en' : 'zh', buyerEmail: email })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok || !d.checkoutUrl || !d.no || !d.secret) {
        throw new Error((d && d.error && d.error.message) || (isEn ? 'Could not create checkout. Please try again.' : '暂时无法创建 Waffo 收银台，请稍后再试'));
      }
      var expiresMs = Date.parse(d.expiresAt);
      saveWaffoPending({
        no: d.no, secret: d.secret, productKey: info.productKey, plan: info.plan, planName: info.planName,
        amount: d.amount, currency: d.currency || 'USD', createdAt: Date.now(),
        expiresAt: isFinite(expiresMs) ? expiresMs : Date.now() + 7200e3
      });
      window.location.href = d.checkoutUrl;
    }).catch(function (err) {
      wfSt.busy = false;
      btn.disabled = false;
      btn.textContent = isEn ? 'Continue to Waffo secure checkout →' : '前往 Waffo 安全收银台支付 →';
      if (errEl) { errEl.hidden = false; errEl.textContent = (err && err.message) || (isEn ? 'Network error. Please try again.' : '网络连接失败，请重试'); }
    });
  }

  function bind() {
    var list = document.querySelectorAll('[data-buy]');
    for (var i = 0; i < list.length; i++) {
      list[i].addEventListener('click', function (e) {
        e.preventDefault();
        if (getLang() === 'en') openWaffoCheckout(this.getAttribute('data-buy'), this.getAttribute('data-months'));
        else open(this.getAttribute('data-buy'), this.getAttribute('data-months'));
      });
    }
    var ren = document.querySelectorAll('[data-renew]');
    for (var j = 0; j < ren.length; j++) {
      ren[j].addEventListener('click', function (e) {
        e.preventDefault();
        openRenew(this.getAttribute('data-renew') || '');
      });
    }
    var bo = document.querySelectorAll('[data-buyout]');
    for (var k = 0; k < bo.length; k++) {
      bo[k].addEventListener('click', function (e) {
        e.preventDefault();
        if (getLang() === 'en') openWaffoCheckout('life', this.getAttribute('data-buyout'));
        else openBuyout(this.getAttribute('data-buyout'));
      });
    }
    /* 中文价格卡上的美元参考价：直接进入 Waffo 收银台（英文站该位置是人民币参考价，保留普通链接） */
    var alts = document.querySelectorAll('.p-alt[data-usd-buy]');
    for (var n = 0; n < alts.length; n++) {
      alts[n].addEventListener('click', function (e) {
        if (getLang() === 'en') return;
        e.preventDefault();
        var card = this.closest ? this.closest('.plan') : null;
        var buy = card ? card.querySelector('[data-buy]') : null;
        openWaffoCheckout(this.getAttribute('data-usd-buy'), buy ? buy.getAttribute('data-months') : '1');
      });
    }
    var altBo = document.querySelectorAll('.alt-pay-link[data-usd-buyout]');
    for (var p = 0; p < altBo.length; p++) {
      altBo[p].addEventListener('click', function (e) {
        if (getLang() === 'en') return;
        e.preventDefault();
        var on = document.querySelector('#bo-seg .on');
        var seats = on && on.getAttribute('data-bo-seats') === '3' ? 3 : 1;
        openWaffoCheckout('life', seats);
      });
    }
    /* 付款说明页的美元按钮：任何语言都直接创建 Waffo 收银台 */
    var wfBuys = document.querySelectorAll('[data-wf-buy]');
    for (var w = 0; w < wfBuys.length; w++) {
      wfBuys[w].addEventListener('click', function (e) {
        e.preventDefault();
        openWaffoCheckout(this.getAttribute('data-wf-buy'), this.getAttribute('data-months') || '1');
      });
    }
    var wfBos = document.querySelectorAll('[data-wf-buyout]');
    for (var x = 0; x < wfBos.length; x++) {
      wfBos[x].addEventListener('click', function (e) {
        e.preventDefault();
        openWaffoCheckout('life', this.getAttribute('data-wf-buyout'));
      });
    }
    /* 从扩展「去续费」跳过来：/#renew 直接打开续费弹层 */
    if (/^#renew/i.test(location.hash || '')) openRenew('');
  }

  window.BossBuy = { open: open, openRenew: openRenew, openBuyout: openBuyout, openWaffoCheckout: openWaffoCheckout, openUsdGuide: openWaffoCheckout, resume: resume, queryOrder: queryOrder, close: close };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();
})();