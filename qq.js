/* 客服 QQ：商品页卡片 + 购买弹层底部（数据自包含，不依赖额外图片文件） */
(function () {
  var NUM = '2845816133';
  var QR = 'data:image/png;base64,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';
  var INS = false;

  var CSS = '' +
    '.qq-card{display:flex;gap:18px;align-items:center;background:#fff;border:1px solid #DDDDDD;' +
      'border-radius:20px;padding:22px;margin-top:16px}' +
    '.qq-card img{width:132px;height:132px;flex:none;border:1px solid #ECECEA;border-radius:12px;background:#fff;padding:4px}' +
    '.qq-txt{font-size:13.5px;line-height:1.75;color:#5F5D5A}' +
    '.qq-txt b{color:#141414;font-weight:500}' +
    '.qq-txt .q{font-size:19px;font-weight:600;color:#255A41;letter-spacing:.4px}' +
    '.bb-qq{display:flex;gap:12px;align-items:center;border-top:1px solid #ECECEA;padding:14px 22px 18px;' +
      'background:#fff;font-size:12.5px;line-height:1.65;color:#5F5D5A;border-radius:0 0 20px 20px}' +
    '.bb-qq img{width:62px;height:62px;flex:none;border:1px solid #ECECEA;border-radius:10px}' +
    '.bb-qq b{color:#141414;font-weight:500}' +
    '@media (max-width:520px){.qq-card{flex-direction:column;align-items:flex-start}}';

  function style() {
    if (INS) return; INS = true;
    var s = document.createElement('style'); s.textContent = CSS;
    document.head.appendChild(s);
  }

  function pageCard() {
    return '<img src="' + QR + '" alt="加 QQ 咨询 Jason">' +
      '<div class="qq-txt">' +
        '<b>买之前想先问一句？付款后没收到码？</b><br>' +
        '加我 QQ <span class="q">' + NUM + '</span>（Jason），备注订单号或你的问题，我尽快回；' +
        '扫左边二维码直接加好友。<br>' +
        '微信、邮箱也都行：<a href="mailto:support@boss-translator.online">support@boss-translator.online</a>' +
      '</div>';
  }

  function modalFoot() {
    var d = document.createElement('div');
    d.className = 'bb-qq';
    d.innerHTML = '<img src="' + QR + '" alt="QQ 二维码">' +
      '<div>付了没出码 / 购买前想先问一句？<br>加 QQ <b>' + NUM + '</b>（备注订单号），或发邮件到 ' +
      '<a href="mailto:support@boss-translator.online">support@boss-translator.online</a></div>';
    return d;
  }

  function fillPage() {
    var list = document.querySelectorAll('[data-qq-card]');
    for (var i = 0; i < list.length; i++) {
      if (list[i].getAttribute('data-qq-done')) continue;
      list[i].className = 'qq-card';
      list[i].innerHTML = pageCard();
      list[i].setAttribute('data-qq-done', '1');
    }
  }

  function mountModal() {
    var box = document.querySelector('.bb-box');
    if (!box || box.querySelector('.bb-qq')) return;
    box.appendChild(modalFoot());
  }

  function init() {
    style();
    fillPage();
    mountModal();
    if (window.MutationObserver) {
      new MutationObserver(function () { fillPage(); mountModal(); })
        .observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
