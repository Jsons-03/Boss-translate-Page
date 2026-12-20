/* 防套壳（点击劫持 / iframe 嵌入）：
 * GitHub Pages 无法下发 X-Frame-Options 或 CSP frame-ancestors 响应头，
 * 因此页面默认用内联样式隐藏，只有本脚本确认自己位于顶层窗口时才加上
 * .fg-ok 显示页面。攻击者把页面放进 iframe 时脚本不显示内容，并尝试把
 * 顶层窗口跳转到本页；即使用 sandbox 禁止脚本，页面也只会保持空白。
 * 注意：这是客户端尽力而为的防护；如需服务端强制，应改用可自定义响应头的
 * 反向代理 / 自有域名，并设置 CSP: frame-ancestors 'none'。 */
(function () {
  var root = document.documentElement;
  var framed = false;
  try {
    framed = window.top !== window.self;
  } catch (e) {
    framed = true;
  }
  if (framed) {
    root.classList.remove('fg-ok');
    root.style.display = 'none';
    root.style.visibility = 'hidden';
    try { window.top.location = window.self.location.href; } catch (e2) { /* 跨域或 sandbox 禁止跳转时保持隐藏 */ }
    return;
  }
  root.classList.add('fg-ok');
  root.style.visibility = 'visible';
})();