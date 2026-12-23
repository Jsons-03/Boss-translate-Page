/* Waffo Pancake 官网美元支付：成功回跳页 / 授权码展示
   - 订单号 + 订单密钥保存在下单浏览器的 localStorage（bossWaffoPendingV1），不会出现在 URL 里
   - 回跳后轮询 Worker /order?no=&s=，付款成功展示激活码与激活步骤
   - 未找到本机记录时只查状态，不显示激活码，避免仅凭订单号冒领 */
(function () {
  'use strict';
  var API = 'https://boss-relay.minyong-business.workers.dev';
  var WF_KEY = 'bossWaffoPendingV1';
  var SUPPORT = 'support@boss-translator.online';
  var isEn = /\/en\//i.test(location.pathname) || /[?&]lang=en/i.test(location.search);
  var $ = function (id) { return document.getElementById(id); };
  var pollTimer = 0, polling = false, stopped = false, current = null, lastCode = '';

  function t(zh, en) { return isEn ? en : zh; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function money(n) { var v = Number(n); return isFinite(v) ? '$' + v.toFixed(2) : ''; }
  function planLabel(p, data) {
    var raw = (data && (data.planName || data.plan)) || (p && p.planName) || '';
    if (!isEn) return raw;
    var pk = String((data && data.productKey) || (p && p.productKey) || '');
    var map = {
      'lite-month': 'Lite · monthly', 'lite-year': 'Lite · yearly',
      'basic-month': 'Standard · monthly', 'basic-year': 'Standard · yearly',
      'pro-month': 'Pro · monthly', 'pro-year': 'Pro · yearly',
      'life-1': 'Lifetime · 1 device', 'life-3': 'Lifetime · 3 devices'
    };
    return map[pk] || raw;
  }
  function readPending() {
    try {
      var raw = localStorage.getItem(WF_KEY);
      if (!raw) return null;
      var p = JSON.parse(raw);
      if (!p || !/^B[0-9A-F]{10,30}$/.test(String(p.no || '').toUpperCase()) || !p.secret) return null;
      return p;
    } catch (e) { return null; }
  }
  function clearPending() { try { localStorage.removeItem(WF_KEY); } catch (e) {} }

  function applyChrome() {
    document.documentElement.lang = isEn ? 'en' : 'zh-CN';
    document.title = t('Waffo 支付结果 · Boss翻译助手', 'Waffo payment result · Boss Translator');
    var brand = $('brandLink'); if (brand) { brand.textContent = t('Boss翻译助手', 'Boss Translator'); brand.href = t('/index.html', '/en/index.html'); }
    var np = $('navPricing'); if (np) { np.textContent = t('价格方案', 'Pricing'); np.href = t('/pricing.html', '/en/pricing.html'); }
    var nh = $('navHow'); if (nh) { nh.textContent = t('购买流程', 'How to buy'); nh.href = t('/how-to-buy.html', '/en/how-to-buy.html'); }
    var ns = $('navSupport'); if (ns) { ns.textContent = t('技术支持', 'Support'); ns.href = t('/support.html', '/en/support.html'); }
    var hc = $('headerCta'); if (hc) { hc.textContent = t('查看价格方案', 'See pricing'); hc.href = t('/pricing.html', '/en/pricing.html'); }
    $('wfKicker').textContent = t('Waffo 安全支付', 'Waffo secure payment');
  }

  function setMeta(p, data) {
    var box = $('wfMeta');
    if (!p && !data) { box.hidden = true; return; }
    var no = (data && data.no) || (p && p.no) || '';
    var plan = planLabel(p, data);
    var amt = data && data.amount !== undefined ? money(data.amount) : (p && p.amount !== undefined ? money(p.amount) : '');
    var exp = data && data.exp ? t('　·　到期日 ', ' · expires ') + data.exp : '';
    box.hidden = false;
    box.innerHTML =
      '<div><b>' + t('订单号', 'Order') + '：</b>' + esc(no) + '</div>' +
      (plan ? '<div><b>' + t('方案', 'Plan') + '：</b>' + esc(plan) + (amt ? '　·　' + amt + ' USD' : '') + esc(exp) + '</div>' : '');
  }

  function setStatus(kind, text) {
    var dot = $('wfDot');
    dot.className = 'wf-ret-dot' + (kind === 'wait' ? ' wait' : kind === 'err' ? ' err' : '');
    $('wfStatus').textContent = text;
  }

  function actBtn(label, act, cls) {
    return '<button type="button" class="wf-ret-btn' + (cls ? ' ' + cls : '') + '" data-wf-act="' + act + '">' + esc(label) + '</button>';
  }
  function actLink(label, href, cls) {
    return '<a class="wf-ret-btn' + (cls ? ' ' + cls : '') + '" href="' + esc(href) + '">' + esc(label) + '</a>';
  }

  function renderNoRecord(queryNo) {
    stopped = true;
    $('wfTitle').textContent = t('没有找到本机订单记录', 'No local order found');
    $('wfLead').textContent = t(
      '激活码与订单密钥只保存在下单时使用的浏览器里。如果你在其他浏览器或设备付款，请回到原浏览器打开本页；也可以把订单号和 Waffo 收据发给客服核对。',
      'Your license code and order secret are stored only in the browser used to place the order. If you paid on another browser or device, return to that browser and reopen this page — or send your order number and Waffo receipt to support.'
    );
    $('wfMeta').hidden = true;
    setStatus('wait', t('等待回到下单浏览器查看', 'Waiting for the original browser'));
    var href = t('/pricing.html', '/en/pricing.html');
    $('wfActs').innerHTML = actLink(t('返回价格方案', 'Back to pricing'), href) + actLink(t('联系客服', 'Contact support'), 'mailto:' + SUPPORT + (queryNo ? '?subject=' + encodeURIComponent('Waffo order ' + queryNo) : ''), 'ghost');
    $('wfFoot').innerHTML = t('客服邮箱：', 'Support: ') + '<a href="mailto:' + SUPPORT + '">' + SUPPORT + '</a>';
  }

  function renderPaid(data, p) {
    stopped = true;
    var code = String(data.code || '');
    if (!code) return;
    lastCode = code;
    var isSub = /^BTK\./i.test(code);
    $('wfTitle').textContent = t('付款成功，授权已发放', 'Payment complete — license issued');
    $('wfLead').textContent = t(
      '请复制下方激活码，在 Boss翻译助手扩展的「授权」页粘贴并激活。',
      'Copy the code below and activate it under the License tab of the Boss Translator extension.'
    );
    $('wfMeta').hidden = false;
    setMeta(p, data);
    setStatus('ok', t('已收到 Waffo 付款确认', 'Waffo payment confirmed'));
    $('wfCodeWrap').hidden = false;
    $('wfCodeType').textContent = isSub ? t('订阅码 · 云端额度已包含', 'Subscription code · cloud quota included') : t('买断码 · 永久授权 · 自带 API Key', 'Lifetime code · permanent · bring your own API key');
    $('wfCode').textContent = code;
    $('wfSteps').innerHTML = isSub ? [
      t('打开 Boss翻译助手扩展，进入「授权」页', 'Open the Boss Translator extension and go to the License tab'),
      t('粘贴上方订阅码并点击「激活」', 'Paste the subscription code above and click Activate'),
      t('到「接口」页把服务商选为「订阅服务」，点击「测试连接」看到译文即完成', 'On the API tab, choose Subscription as the provider and click Test connection')
    ].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') : [
      t('打开 Boss翻译助手扩展，进入「授权」页', 'Open the Boss Translator extension and go to the License tab'),
      t('粘贴上方买断码并点击「激活」，本机即刻生效', 'Paste the lifetime code above and click Activate'),
      t('买断版不含云端额度：到「接口」页选择自己的服务商（DeepSeek / OpenAI / DeepL 等）并填入 API Key', 'Lifetime does not include cloud quota: on the API tab choose your own provider (DeepSeek / OpenAI / DeepL, etc.) and enter your API key')
    ].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    var how = t('/how-to-buy.html#install', '/en/how-to-buy.html#install');
    $('wfActs').innerHTML =
      actBtn(t('复制激活码', 'Copy license code'), 'copy') +
      actLink(t('查看安装与激活教程', 'Install & activation guide'), how, 'ghost') +
      actBtn(t('我已保存，清除本机记录', 'Saved — clear this browser'), 'clear', 'ghost');
    $('wfFoot').innerHTML = t('订单号与激活码只保存在本机浏览器。遇到问题请联系 ', 'Your order and code stay in this browser. Need help? ') + '<a href="mailto:' + SUPPORT + '">' + SUPPORT + '</a>';
  }

  function renderError(status, data, p) {
    stopped = true;
    var msg = (data && data.error && data.error.message) || '';
    if (status === 'rejected') {
      $('wfTitle').textContent = t('订单未通过校验', 'Order could not be verified');
      $('wfLead').textContent = t('这笔订单未通过服务端校验，未发放授权。请带上订单号和 Waffo 收据联系客服核对。', 'This order did not pass server verification and no license was issued. Contact support with your order number and Waffo receipt.');
    } else if (status === 'expired') {
      $('wfTitle').textContent = t('订单已过期', 'Order expired');
      $('wfLead').textContent = t('这笔订单已过期，未产生扣款。如已完成付款，请把订单号和 Waffo 收据发给客服核对。', 'This order expired and was not charged. If you were charged, send your order number and Waffo receipt to support.');
    } else {
      $('wfTitle').textContent = t('订单未完成', 'Order not completed');
      $('wfLead').textContent = msg || t('请稍后重试，或联系客服核对订单。', 'Please try again later or contact support with your order number.');
    }
    setMeta(p, null);
    setStatus('err', t('状态：', 'Status: ') + (status || 'unknown'));
    var price = t('/pricing.html', '/en/pricing.html');
    $('wfActs').innerHTML = actLink(t('返回价格方案', 'Back to pricing'), price) + actLink(t('联系客服', 'Contact support'), 'mailto:' + SUPPORT + '?subject=' + encodeURIComponent('Waffo order ' + ((p && p.no) || '')), 'ghost');
    $('wfFoot').innerHTML = t('客服邮箱：', 'Support: ') + '<a href="mailto:' + SUPPORT + '">' + SUPPORT + '</a>';
  }

  function schedule(ms) {
    clearTimeout(pollTimer);
    if (stopped) return;
    pollTimer = setTimeout(function () { pollOnce(false); }, ms || 3000);
  }

  function pollOnce(manual) {
    if (polling || stopped || !current) return;
    polling = true;
    if (manual) setStatus('wait', t('正在检查付款结果…', 'Checking payment status…'));
    var url = API + '/order?no=' + encodeURIComponent(current.no) + (current.secret ? '&s=' + encodeURIComponent(current.secret) : '');
    fetch(url, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
      polling = false;
      if (stopped) return;
      if (!d || !d.ok) {
        if (d && d.error && d.error.code === 'BUY_NOT_FOUND') {
          renderError('invalid', d, current);
          return;
        }
        setStatus('wait', t('网络波动，正在自动重试…', 'Network issue — retrying automatically…'));
        schedule(5000);
        return;
      }
      var status = String(d.status || '');
      if (status === 'paid') {
        if (d.code) { renderPaid(d, current); return; }
        // 没有订单密钥（例如换浏览器）：只显示已付款，不泄露激活码
        stopped = true;
        $('wfTitle').textContent = t('付款已确认，授权已发放', 'Payment confirmed — license issued');
        $('wfLead').textContent = t(
          '这笔订单的激活码只保存在下单时的浏览器里。请回到下单浏览器打开本页复制激活码，或带上订单号和 Waffo 收据联系客服协助。',
          'The license code for this order is only available in the browser used to purchase. Return to that browser and reopen this page, or contact support with your order number and Waffo receipt.'
        );
        setMeta(current, d);
        setStatus('ok', t('Waffo 付款已确认', 'Waffo payment confirmed'));
        $('wfActs').innerHTML = actLink(t('返回价格方案', 'Back to pricing'), t('/pricing.html', '/en/pricing.html')) + actLink(t('联系客服', 'Contact support'), 'mailto:' + SUPPORT + '?subject=' + encodeURIComponent('Waffo order ' + current.no), 'ghost');
        $('wfFoot').innerHTML = t('客服邮箱：', 'Support: ') + '<a href="mailto:' + SUPPORT + '">' + SUPPORT + '</a>';
        return;
      }
      if (status === 'rejected' || status === 'expired') { renderError(status, d, current); return; }
      if (status === 'mor_failed' || status === 'processing') {
        setMeta(current, d);
        $('wfTitle').textContent = t('付款已收到，正在发放授权', 'Payment received — issuing your license');
        $('wfLead').textContent = t('Waffo 已确认付款，授权码正在生成，系统会自动重试，请保持本页打开。', 'Waffo confirmed your payment. Your license code is being generated and will retry automatically — keep this page open.');
        setStatus('wait', t('正在发码，通常数秒到 1 分钟…', 'Issuing your code — usually seconds to one minute…'));
        $('wfActs').innerHTML = actBtn(t('立即检查', 'Check now'), 'check', 'ghost');
        schedule(2500);
        return;
      }
      setMeta(current, d);
      $('wfTitle').textContent = t('正在确认付款…', 'Confirming your payment…');
      $('wfLead').textContent = t('如果你尚未在 Waffo 收银台完成付款，请完成付款；已付款请稍候，本页会自动刷新。', 'If you have not finished paying on the Waffo checkout, complete it there. If you have paid, wait here — this page refreshes automatically.');
      setStatus('wait', t('等待 Waffo 付款确认…', 'Waiting for Waffo payment confirmation…'));
      $('wfActs').innerHTML = actBtn(t('我已完成付款，立即检查', 'I have paid — check now'), 'check', 'ghost') + actLink(t('返回价格方案', 'Back to pricing'), t('/pricing.html', '/en/pricing.html'), 'ghost');
      schedule(3000);
    }).catch(function () {
      polling = false;
      if (stopped) return;
      setStatus('wait', t('网络波动，正在自动重试…', 'Network issue — retrying automatically…'));
      schedule(5000);
    });
  }

  function copyCode(btn) {
    if (!lastCode) return;
    var done = function () {
      btn.textContent = t('已复制 ✓', 'Copied ✓');
      setTimeout(function () { if (btn) btn.textContent = t('复制激活码', 'Copy license code'); }, 1800);
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lastCode).then(done).catch(function () { fallbackCopy(done); });
        return;
      }
    } catch (e) {}
    fallbackCopy(done);
  }
  function fallbackCopy(done) {
    try {
      var ta = document.createElement('textarea');
      ta.value = lastCode; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); done();
    } catch (e) {}
  }

  function bindActs() {
    $('wfActs').addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('[data-wf-act]') : null;
      if (!btn) return;
      var act = btn.getAttribute('data-wf-act');
      if (act === 'copy') copyCode(btn);
      else if (act === 'check') { btn.disabled = true; pollOnce(true); }
      else if (act === 'clear') { clearPending(); current = null; stopped = true; renderNoRecord(''); applyChrome(); }
    });
  }

  function init() {
    applyChrome();
    bindActs();
    var qNo = String(new URLSearchParams(location.search).get('no') || '').trim().toUpperCase();
    var pending = readPending();
    if (pending && (!qNo || pending.no === qNo)) {
      current = { no: pending.no, secret: pending.secret, planName: pending.planName, amount: pending.amount };
      $('wfTitle').textContent = t('正在确认付款…', 'Confirming your payment…');
      $('wfLead').textContent = t('请稍候，正在向 Waffo 查询订单状态。付款成功后授权码会自动显示在本页。', 'Please wait while we check your order with Waffo. Your license code will appear here automatically after payment.');
      setMeta(pending, null);
      $('wfActs').innerHTML = actBtn(t('我已完成付款，立即检查', 'I have paid — check now'), 'check', 'ghost') + actLink(t('返回价格方案', 'Back to pricing'), t('/pricing.html', '/en/pricing.html'), 'ghost');
      $('wfFoot').innerHTML = t('客服邮箱：', 'Support: ') + '<a href="mailto:' + SUPPORT + '">' + SUPPORT + '</a>';
      pollOnce(false);
      return;
    }
    if (qNo && /^B[0-9A-F]{10,30}$/.test(qNo)) {
      current = { no: qNo, secret: '', planName: '', amount: undefined };
      $('wfTitle').textContent = t('正在确认付款…', 'Confirming your payment…');
      $('wfLead').textContent = t('未在本机找到下单记录，正在只读查询订单状态。', 'No local order record was found in this browser — checking status read-only.');
      pollOnce(false);
      return;
    }
    renderNoRecord('');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();