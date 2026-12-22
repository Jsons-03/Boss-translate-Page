/* Boss Translator website i18n: offline ZH/EN dictionary + auto DOM translator.
   No external requests. Reads ?lang=zh|en, falls back to localStorage then browser language. */
(function () {
  'use strict';
  var STORAGE_KEY = 'siteLang';
  var current = 'zh';
  var ready = false;
  var listeners = [];
  var textMeta = new WeakMap();
  var attrMeta = new WeakMap();
  var ATTRS = ['title', 'placeholder', 'aria-label', 'alt'];
  var observer = null;

  var EXACT = {
    /* ---------- shared / nav ---------- */
    "译": "B",
    "Boss翻译助手": "Boss Translator",
    "Boss翻译助手 价格方案": "Boss Translator Pricing",
    "价格": "Pricing",
    "对比": "Compare",
    "功能": "Features",
    "购买流程": "How to buy",
    "付款": "Payment",
    "客服": "Support",
    "技术支持": "Help",
    "隐私政策": "Privacy Policy",
    "服务条款": "Terms of Service",
    "退款政策": "Refund Policy",
    "购买与激活": "Buy & activate",
    "隐私与数据说明 · 扩展 1.17.0 及以后": "Privacy & data overview · Extension 1.17.0 and later",
    "最后更新：2026 年 12 月 18 日 ｜ 适用版本：Boss翻译助手 Chrome / Edge 扩展 1.17.0 及以后": "Last updated: December 18, 2026 ｜ Applies to: Boss Translator Chrome / Edge extension 1.17.0 and later",
    "© 2026 Boss翻译助手": "© 2026 Boss Translator",
    "联系：": "Contact: ",
    "界面语言 / Interface language": "Interface language",
    "Boss翻译助手 · 价格方案与购买": "Boss Translator · Pricing & Purchase",
    "隐私政策 · Boss翻译助手": "Privacy Policy · Boss Translator",
    "技术支持 · Boss翻译助手": "Help & Support · Boss Translator",
    "Boss翻译助手：网页输入框里按一下空格，中 ↔ 英/西/法/阿/葡 双向翻译。三档订阅与买断版价格、付款与激活说明。": "Boss Translator: press Space in any web input box for two-way translation between Chinese and English, Spanish, French, Arabic or Portuguese. Pricing for the three subscription plans and Lifetime, plus payment and activation guides.",
    "Boss翻译助手浏览器扩展的隐私政策：处理哪些数据、交给谁、保存多久、如何删除。": "Privacy policy for the Boss Translator browser extension: what data is processed, who receives it, how long it is kept, and how to delete it.",
    "Boss翻译助手技术支持页面：联系方式、激活与续费、常见故障排查、退款与发票说明。": "Boss Translator support page: contact details, activation and renewal, troubleshooting, refunds and invoices.",

    "点浏览器工具栏的「译」图标 → 上方状态条进「授权」页 → 粘进「激活码」→ 点「激活」；再去「接口」页把服务商选成「订阅服务」，点「测试连接」显示译文就通了。": "Click the “B” toolbar icon → click the status bar to open “License” → paste the code into “License code” → click “Activate”. Then open “API”, choose “Subscription” as the provider and click “Test connection”; seeing a translation means you are set.",
    "（好友验证填「Boss翻译」），带上订单号": " (friend request: “Boss Translator”), with order number",
    "（好友验证填「Boss翻译」）。": " (friend request: “Boss Translator”).",
    "发付款截图，核对后": "Send a payment screenshot; after verification,",

    "；付款备注请写": "; write in the payment note: ",
    "；付款备注写清": "; write in the payment note: ",
    "（微信收款人：Jason）。": " (WeChat payee: Jason).",
    "（支付宝收款人：杰森小书屋）。": " (Alipay payee: Jason’s Bookstore).",
    "付完后加客服 QQ：": "After paying, contact support QQ: ",
    "发付款截图，核对后 ": "Send a payment screenshot; after verification, ",
    "24 小时内人工发离线码": "the offline code is issued manually within 24 hours",
    "买断版不含云端额度，激活后需在扩展「接口」页填入你自己的 API Key。": "Lifetime does not include cloud quota; after activation, enter your own API Key on the extension’s “API” page.",
    "加客服 QQ：": "Contact support QQ: ",
    "（好友验证填「Boss翻译」）": " (friend request: “Boss Translator”)",
    "，带上订单号 ": ", with order number ",
    "加客服 QQ": "Contact support QQ",
    "加 QQ": "Contact QQ",

    "/ 年": "/ year",
    "买断下单 · ¥299 起 →": "Order Lifetime · from ¥299 →",
    "你": "When you ",
    "你在输入框中触发翻译的那一段原文": "The original text you trigger for translation in an input box",
    "你按空格 / 快捷键 / 后缀 / 点浮层按钮时": "When you press Space / a shortcut / type an end marker / click the overlay button",
    "你填写的 API Key、Secret Key、Base URL、Model 名": "The API Key, Secret Key, Base URL and Model name you enter",
    "你主动填写并保存时": "When you enter and save them",
    "你保存设置时": "When you save settings",
    "你激活或已激活时": "When you activate or when already activated",
    "你购买时提供的姓名 / 公司、邮箱或微信号、订单号": "Name / company, email or WeChat ID, and order number you provide when purchasing",
    "你付款后为核对发码、开发票或售后主动提供时；不填也能正常使用": "When you voluntarily provide them after payment for code verification, invoicing or support; the extension works normally without them",
    "你手动点击": "When you manually click ",
    "「诊断当前输入框」时": "“Diagnose current input”",
    "你自行填写的服务地址（你或你的服务商）": "The endpoint you enter (you or your provider)",
    "你点扩展图标时，才临时获得当前标签页的操作权（诊断用）": "Temporarily grants access to the current tab only when you click the extension icon (for diagnostics)",
    "你选择的翻译接口域名在保存设置时按需申请，可随时在 Chrome 权限页撤销": "Your chosen translation API domain is requested on demand when saving settings; revoke it anytime in Chrome’s site-permission settings",
    "英语 ↔ 汉语": "English ↔ Chinese",
    "一天十几条消息": "A dozen messages a day",
    "每天几十条消息": "Dozens of messages a day",
    "隐私政策目录": "Privacy policy contents",

    /* ---------- index hero ---------- */
    "7 天全功能试用 · 无自动续费": "7-day full-feature trial · No auto-renewal",
    "在网页输入框里按一下空格，就把中文变成客户的语言。三档订阅 +": "Press Space in any web input box to turn Chinese into your customer’s language. Three subscription plans +",
    "一次买断": "one-time lifetime license",
    "，明码标价，装好先试": ", transparent pricing. Install and try for",
    "7 天": "7 days",
    "。": ".",
    "到期自动降为免费版（": "Automatically moves to the Free plan when it ends (",
    "英语 ↔ 汉语，每天 30 次、单次 1000 字符": "English ↔ Chinese, 30 requests/day, 1,000 characters per request",
    "），不付费也能继续用。": "). You can keep using it without paying.",
    "选择计费周期": "Billing period",
    "按月付费": "Monthly",
    "按年付费": "Annual",
    "省 2 个月": "Save 2 months",
    "已有订阅码到期需要延长：": "Already have a subscription code and want to extend it:",
    "自助续费 →": "Self-service renewal →",

    /* ---------- index plans ---------- */
    "体验版": "Trial",
    "先装好，免费试用 7 天全功能": "Install first and try every feature free for 7 days",
    "/ 7 天": "/ 7 days",
    "到期自动降为免费版，不扣费": "Moves to the Free plan automatically; no charge",
    "免费安装 · 看安装步骤": "Free install · See setup steps",
    "了解核心功能": "Explore features",
    "7 天六语双向不限次": "7 days of unlimited six-language translation",
    "单次最高 20,000 字符": "Up to 20,000 characters per request",
    "到期后英语 ↔ 汉语，每天 30 次": "After trial: English ↔ Chinese, 30 requests/day",
    "免费版单次 1,000 字符": "Free plan: 1,000 characters per request",
    "无需注册账号，装扩展即用": "No account needed; install and use",
    "轻量版": "Lite",
    "一天十几条消息，先够用": "A dozen messages a day — enough to get started",
    "/ 月": "/ month",
    "按月付费 · 随时停，不自动续费": "Monthly · Cancel anytime · No auto-renewal",
    "立即购买": "Buy now",
    "年付立省 ¥30.8": "Save ¥30.8 with annual billing",
    "30 万字符 / 月": "300K chars / month",
    "六语双向：英 / 西 / 法 / 阿 / 葡 ↔ 汉": "Six languages: EN / ES / FR / AR / PT ↔ ZH",
    "可绑定 1 台设备": "1 device",
    "单次最多 5,000 字符": "Up to 5,000 chars per request",
    "云端额度，无需 API Key": "Cloud quota, no API Key needed",
    "标准版": "Standard",
    "最受欢迎": "Most popular",
    "每天几十条消息的日常跟进": "Daily follow-ups with dozens of messages",
    "年付立省 ¥60": "Save ¥60 with annual billing",
    "200 万字符 / 月": "2M chars / month",
    "六语双向，含轻量版全部功能": "Six languages, includes all Lite features",
    "可绑定 3 台设备": "3 devices",
    "单次最多 20,000 字符": "Up to 20,000 chars per request",
    "专业版": "Pro",
    "多平台并用、每天上百条": "Multiple platforms, 100+ messages a day",
    "年付立省 ¥140": "Save ¥140 with annual billing",
    "600 万字符 / 月": "6M chars / month",
    "六语双向，含标准版全部功能": "Six languages, includes all Standard features",
    "可绑定 5 台设备": "5 devices",
    "单次最多 20,000 字符，型号 / 代码 / 链接原样保留": "Up to 20,000 chars per request; models / codes / links preserved",
    "优先技术支持": "Priority support",
    "买断版 · 永久授权": "Lifetime · Permanent license",
    "不想按月付费、自带 API Key 的用户。一次付清永久有效，六语不限次、单次 20,000 字符；": "For users who prefer not to pay monthly and bring their own API Key. One payment, valid forever, six languages unlimited, 20,000 chars per request;",
    "不含云端额度": "no cloud quota",
    "，用你自己的 API Key（DeepSeek / OpenAI / DeepL 等），本地离线码激活后无需联网验权。": ", using your own API Key (DeepSeek / OpenAI / DeepL, etc.). The local offline code activates without any online check.",
    "1 台 · ¥299": "1 device · ¥299",
    "3 台 · ¥499": "3 devices · ¥499",
    "合计": "Total",
    "前往下单 →": "Order now →",
    "先试再买": "Try before you buy",
    "：装上扩展就有 7 天全功能试用——六语双向、不限次数、单次 2 万字符。到期自动降为免费版：": ": Installing the extension gives you a 7-day full-feature trial — six languages, unlimited use, up to 20,000 characters per request. After it ends you move to the Free plan:",
    "。订阅任一档后解锁六语不限次，单次上限随档位（轻量 5000 / 标准、专业、买断 20000）。": ". Any subscription unlocks unlimited six-language use, with per-request limits by plan (Lite 5,000 / Standard, Pro and Lifetime 20,000).",
    "买断版买的是一整套功能": "Lifetime buys the full feature set",
    "，不带云端额度，翻译请求直接走你自己的 API Key；三档订阅则可以用我提供的云端额度，不想申请 Key 就选订阅。额度用尽即暂停翻译，下月 1 号自动重置，也可随时点弹层里的「续费」提前续期、到期日顺延；付款 7 天内且用量不足 20% 可全额退款。": ", without cloud quota; translation requests go directly through your own API Key. The three subscription plans include cloud quota from us — choose a subscription if you do not want to apply for a Key. Translation pauses when quota runs out and resets on the 1st of next month; you can also click “Renew” in the payment dialog anytime to extend early. Full refund within 7 days of payment if usage is under 20%.",

    /* ---------- index comparison table ---------- */
    "功能速览，帮助您选择最适合的订阅计划": "Feature overview to help you choose the right plan",
    "额度按「送去翻译的字符数」计量，年付按 10 个月计；三档订阅均无自动续费。": "Quota counts characters sent for translation; annual billing is calculated as 10 months. None of the three subscriptions auto-renew.",
    "功能与额度": "Features & quota",
    "买断版": "Lifetime",
    "翻译能力": "Translation",
    "语言范围": "Languages",
    "六语双向": "Six languages",
    "译文在上 / 原文在下": "Translation above / original below",
    "5 秒撤销 / 还原": "5-second undo / restore",
    "语气切换、阿语 RTL、巴葡用法": "Tone switching, Arabic RTL, Brazilian Portuguese",
    "额度与设备": "Quota & devices",
    "额度": "Quota",
    "每天 30 次": "30 requests/day",
    "单次字符上限": "Max chars per request",
    "可绑定设备": "Devices",
    "无需授权": "No license needed",
    "1 台": "1 device",
    "3 台": "3 devices",
    "5 台": "5 devices",
    "1 台 / 3 台": "1 / 3 devices",
    "额度重置": "Quota reset",
    "每天重置": "Resets daily",
    "每月 1 号": "1st of each month",
    "永久有效": "Never expires",
    "接口与授权": "API & license",
    "无需申请 API Key": "No API Key needed",
    "—（需自带 Key）": "— (bring your own key)",
    "翻译调用额度由谁提供": "Who provides translation quota",
    "我方云端额度": "Our cloud quota",
    "你自己的 API Key": "Your own API Key",
    "授权方式": "License type",
    "无需订阅码": "No code needed",
    "一客一码订阅码": "One code per customer",
    "本地离线码": "Local offline code",
    "续费 / 有效期": "Renewal / validity",
    "月付或年付 · 不自动续费": "Monthly or annual · No auto-renewal",
    "一次买断 · 永久有效": "One-time · Lifetime",
    "服务与适用场景": "Service & use cases",
    "邮件 / QQ": "Email / QQ",
    "适合谁": "Best for",
    "偶尔试译": "Occasional testing",
    "多平台、每天上百条": "Multiple platforms, 100+ messages/day",
    "自带 Key、想一次付清": "Own key, one-time payment",

    /* ---------- index features & steps ---------- */
    "为跨境沟通做的三个细节": "Three details built for cross-border communication",
    "不是把整页网页翻一遍，而是只翻你要发出去的那一段。WhatsApp Web、邮箱、CRM 后台都能用，装 Chrome / Edge 扩展即用，不改变你现有的打字习惯。": "It does not translate whole web pages — only the message you are about to send. Works in WhatsApp Web, email, CRM tools and more. Install the Chrome / Edge extension and keep typing the way you already do.",
    "① 空格即翻译，双向": "① Space to translate, both ways",
    "中文按空格翻成目标语言；客户发来的英语、西语、法语、阿语、葡语，粘进来按空格译成中文。语种自动识别，判不准交给模型，不硬猜。": "Type Chinese and press Space to translate into your target language. Paste an incoming message in English, Spanish, French, Arabic or Portuguese and press Space to translate into Chinese. Languages are detected automatically; uncertain cases go to the model instead of guessing.",
    "② 译文在上，原文在下": "② Translation above, original below",
    "发出去之前能对照检查，确认无误点「只留译文」抹掉原文；5 秒内 Ctrl+Z 或点「还原」都能回到原文。": "Review before sending, then click “Translation only” to remove the original. Press Ctrl+Z or click “Restore” within 5 seconds to bring the original back.",
    "③ 语气可切，阿语 RTL": "③ Switchable tone, Arabic RTL",
    "商务正式 / 自然日常两种语气切换；阿拉伯语自动设 RTL 方向，混排不乱；葡语按巴西用法，汉语只用简体。": "Switch between Business formal and Natural casual. Arabic automatically uses RTL and stays clean when mixed with other scripts. Portuguese follows Brazilian usage, and Chinese uses Simplified only.",
    "你输入：": "You type:",
    "这批货下周能发吗？": "Can this shipment go out next week?",
    "写回输入框（译文在上、原文在下）：": "Written back to the input box (translation above, original below):",
    "购买与激活：四步": "Buy & activate: 4 steps",
    "不注册账号、不绑定手机号，一枚码就是一份授权。订阅三档支持在线自助下单，付款完自动出码。": "No account or phone number needed — one code is one license. All three subscriptions support self-service online ordering with automatic code issuance after payment.",
    "选档位，点「立即购买」": "Choose a plan and click “Buy now”",
    "上方可切换「按月付费 / 按年付费」：轻量版 ¥9.9 / 月、标准版 ¥29 / 月、专业版 ¥69 / 月；年付 ¥88 / ¥288 / ¥688。点按钮会当场弹出收款码，底下自动生成你这单的": "Switch between Monthly / Annual above: Lite ¥9.9/month, Standard ¥29/month, Pro ¥69/month; annual ¥88 / ¥288 / ¥688. Clicking the button opens a payment QR code and automatically generates your",
    "订单号": "order number",
    "，金额已经算好，直接扫就行。买断版 ¥299（1 台）或 ¥499（3 台）走人工，也可以点上方买断横条「前往下单」一键复制付款备注。": ". The amount is calculated automatically — just scan. Lifetime ¥299 (1 device) or ¥499 (3 devices) is handled manually; click “Order now” on the Lifetime banner above to copy the payment note.",
    "扫码付款，点「我已完成付款」": "Scan to pay and click “I have paid”",
    "弹层里就是收款码（微信 / 支付宝都可），按框上金额付款，": "The dialog shows the payment QR code (WeChat / Alipay). Pay the exact amount shown and ",
    "备注写订单号后 4 位": "write the last 4 digits of the order number in the payment note",
    "。付完在同一个框里填一下付款用的昵称，点「我已完成付款」，我核对到账后": ". After paying, enter the WeChat nickname used for payment in the same dialog and click “I have paid”. Once payment is verified, ",
    "弹层里自动变出订阅码": "the subscription code appears automatically in the dialog",
    "。扫不了码、付完一直没动静？直接加 QQ": ". Cannot scan or no response after paying? Contact QQ",
    "粘进扩展激活": "Paste into the extension to activate",
    "点浏览器工具栏的「译」图标 → 点上方状态条进「授权」页 → 把码粘进「激活码」→ 点「激活」。订阅码显示「标准版 · 剩 N 天」，买断码显示「买断版 · 永久」即成功。": "Click the “B” toolbar icon → click the status bar to open “License” → paste the code into “License / subscription code” → click “Activate”. Success shows “Standard · N days left” for a subscription, or “Lifetime · Permanent” for a lifetime code.",
    "接口按类型设置": "Configure the API by license type",
    "订阅：切到「接口」页 → 服务商选「订阅服务」→ 点「测试连接」，显示译文就通了。买断：服务商选 DeepSeek / OpenAI / DeepL 等，填入你自己的 API Key，点「测试连接」。": "Subscription: open “API” → choose “Subscription” as provider → click “Test connection”; seeing a translation means you are set. Lifetime: choose DeepSeek / OpenAI / DeepL, enter your own API Key and click “Test connection”.",
    "想续费怎么办：打开任一档位的购买弹层，点底部「续费 · 延长有效期」，或直接到下方「付款方式」点 ② 自助续费，填原订阅码后按提示付款即可，到期日自动顺延。换电脑：订阅码在新电脑上激活一次即可，占用一个设备名额；名额满了发邮件或加 QQ，我帮你清空旧的设备绑定，码不变。买断码是本地离线码（1 台或 3 台），换机同样联系我人工处理。": "How to renew: open any plan’s purchase dialog and click “Renew · Extend validity” at the bottom, or use ② Self-service renewal under “Payment methods” below. Enter your existing subscription code and follow the payment prompt; the expiry date extends automatically. New computer: activate the same subscription code once on the new device, which uses one device slot. If slots are full, email or QQ me to clear the old bindings; the code stays the same. Lifetime codes are local offline codes (1 or 3 devices); contact me for manual device changes as well.",

    /* ---------- index payment ---------- */
    "付款方式": "Payment methods",
    "订阅与续费都走自助：点按钮当场弹收款码 + 自动生成订单号，付款后自动出码；买断版走人工发码。": "Subscriptions and renewals are self-service: click a button to open a QR code and generate an order number, with automatic code issuance after payment. Lifetime codes are issued manually.",
    "✓ 付款后通常 5 分钟内出码": "✓ Codes usually issued within 5 minutes of payment",
    "✓ 不自动续费 · 不自动扣款": "✓ No auto-renewal · No automatic charges",
    "✓ 一客一码": "✓ One code per customer",
    "✓ 7 天内且用量不足 20% 可全额退": "✓ Full refund within 7 days if usage is under 20%",
    "优先点下面三个入口自助下单": "Use the three self-service options below first",
    "：系统会自动算好金额并生成": ": the system calculates the amount automatically and generates an",
    "，付款时备注": "; when paying, include ",
    "订单号后 4 位": "the last 4 digits of the order number",
    "，不用手动写金额或说明。": " in the payment note — no need to type the amount or description.",
    "直接转账 / 买断版": "Direct transfer / Lifetime",
    "才需要手动备注微信号或邮箱（见右侧说明）。": "is the only case that needs a manual WeChat ID or email note (see the right side).",
    "订阅三档 · 自助下单": "Subscriptions · Self-service",
    "六语双向云端额度，不用自己申请 API Key。点档位当场生成订单号和收款码，付款后自动出码。": "Six languages with cloud quota — no API Key needed. Click a plan to generate an order number and payment QR code instantly, with automatic code issuance after payment.",
    "轻量版 · 30 万字符/月": "Lite · 300K chars/month",
    "¥9.9/月": "¥9.9/month",
    "标准版 · 200 万字符/月": "Standard · 2M chars/month",
    "¥29/月": "¥29/month",
    "专业版 · 600 万字符/月": "Pro · 6M chars/month",
    "¥69/月": "¥69/month",
    "年付更省：¥88 / ¥288 / ¥688（按 10 个月计）· 无自动续费": "Save with annual billing: ¥88 / ¥288 / ¥688 (billed as 10 months) · No auto-renewal",
    "已有订阅码 · 自助续费": "Existing subscription · Self-service renewal",
    "把扩展「授权」页里的订阅码（": "Paste the subscription code from the extension’s “License” tab (starts with ",
    "开头）粘进来，选月数或年数付款，到期日自动顺延，码与设备绑定不变。": ") here, choose months or years and pay. The expiry date extends automatically; your code and device bindings stay the same.",
    "续费 · 延长有效期 →": "Renew · Extend validity →",
    "按原档位计价，月付 / 年付均可 · 付款后到期日自动更新": "Priced at your current plan; monthly or annual · Expiry updates automatically after payment",
    "买断版 · 人工发码": "Lifetime · Manual issuance",
    "一次付清永久有效，六语不限次；": "One payment, valid forever, six languages unlimited; ",
    "，用你自己的 API Key（DeepSeek / OpenAI / DeepL 等）。": ", using your own API Key (DeepSeek / OpenAI / DeepL, etc.).",
    "买断下单 · ¥299 起 →": "Order Lifetime · from ¥299 →",
    "1 台 ¥299 · 3 台 ¥499 · 本地离线码 · 24 小时内人工发码": "1 device ¥299 · 3 devices ¥499 · Local offline code · Manual issuance within 24 hours",
    "微信收款码": "WeChat QR code",
    "支付宝收款码": "Alipay QR code",
    "微信扫码付款 · 收款人：": "Scan with WeChat to pay · Payee: ",
    "手机用户请长按图片识别，或点图片放大": "On mobile, long-press the image; on desktop, click to enlarge",
    "怎么付、付完做什么": "How to pay and what happens next",
    "推荐 · 自助": "Recommended · Self-service",
    "订阅三档 / 续费": "Subscriptions / Renewal",
    "点上方 ① 或 ② 的按钮 → 弹层里会显示金额和": "Click button ① or ② above → the dialog shows the amount and ",
    "，扫这张码付款，": ". Scan this QR code to pay, and ",
    "→ 回到弹层填付款用的微信昵称，点「我已完成付款」→ 核对到账后": " → return to the dialog, enter the WeChat nickname used for payment and click “I have paid” → once payment is verified, ",
    "弹层自动出码": "the code appears in the dialog automatically",
    "（通常 5 分钟内）。": " (usually within 5 minutes).",
    "人工": "Manual",
    "扫左边的码，付款备注写清": "Scan the QR code on the left and write in the payment note: ",
    "「买断 1 台」或「买断 3 台」+ 你的微信号或邮箱": "“Lifetime 1 device” or “Lifetime 3 devices” + your WeChat ID or email",
    "（也可以点上方 ③「买断下单」一键复制备注，微信 / 支付宝都能付），付款后加 QQ 发截图，核对后 24 小时内人工发码。": " (or click ③ “Order Lifetime” above to copy the note; both WeChat and Alipay work). After paying, add us on QQ and send a screenshot; the code is issued manually within 24 hours after verification.",
    "查订单状态": "Check order status",
    "继续未完成的订单": "Continue an unfinished order",
    "防骗提醒：": "Fraud warning: ",
    "只认准本页两张收款码（微信": "Only use the two QR codes on this page (WeChat",
    "杰森小书屋（**永）": "Jason’s Bookstore (**Yong)",
    "）。客服不会发其他链接让你付款，也不会索要你的订阅码或密码。": "). Support will never send other payment links or ask for your subscription code or password.",
    "付款后没收到码？买之前有疑问？": "No code after paying, or have a question before buying?",
    "加客服 QQ": "Add support QQ ",
    "（Jason），备注订单号或你的问题；也可以发邮件到": " (Jason) and include your order number or question; or email ",
    "复制 QQ 号": "Copy QQ number",
    "发起 QQ 会话": "Open QQ chat",
    "复制邮箱": "Copy email",
    "展开 QQ 二维码": "Show QQ QR code",
    "价格：以上方「价格方案」为准（": "Pricing: see “Pricing” above (",
    "点击查看方案": "View plans",
    "）；买断 1 台 ¥299 / 3 台 ¥499。": "); Lifetime ¥299 for 1 device / ¥499 for 3 devices.",
    "发票：单笔满 500 元可开电子普票，提前说明。": "Invoice: electronic VAT invoice available for orders of ¥500 or more; mention it in advance.",
    "退款：付款后 7 天内且字符用量不足 20%，全额退；超出按剩余天数折算。": "Refund: full refund within 7 days of payment if character usage is under 20%; afterwards prorated by remaining days.",
    "到期不续费：翻译降为免费版，订阅码与设置全部保留，续费后立即恢复，不自动扣款。": "If not renewed: translation drops to the Free plan; subscription code and settings are kept; renewing restores access immediately; no automatic charges.",
    "续费：在任意购买弹层底部点「续费 · 延长有效期」，或直接点上方 ② 自助续费，输入原订阅码选月数/年数付款，到期日自动顺延、码和设备绑定不变。": "Renewal: click “Renew · Extend validity” at the bottom of any purchase dialog, or use ② Self-service renewal above: enter your existing subscription code, choose months/years and pay. Expiry extends automatically; code and device bindings stay the same.",
    "售后与客服": "After-sales & support",
    "付款后没收到码、激活不会、额度对不上，随时找我：QQ 最快，邮箱也行。": "No code after payment, trouble activating or quota mismatch? Contact me anytime — QQ is fastest, email works too.",
    "客服 QQ：2845816133": "Support QQ: 2845816133",
    "（Jason）· 邮箱：": " (Jason) · Email: ",
    "· 技术支持页：": " · Help page: ",
    "加好友时请写明": "When adding me, include",
    "：订单号（形如 B261218A1B2C3D4）或你的问题，我按单核，不漏。": ": your order number (e.g. B261218A1B2C3D4) or your question, so I can handle it accurately.",

    /* ---------- index FAQ ---------- */
    "常见问题": "FAQ",
    "付款后一直没收到订阅码怎么办？": "What if I never receive the subscription code after paying?",
    "先在弹层里点一次「我已完成付款」并填上付款用的微信昵称（没填昵称我对不上账）。超过 10 分钟还没出码，直接加": "First click “I have paid” in the dialog and enter the WeChat nickname used for payment (without it I cannot match the payment). If no code appears after 10 minutes, contact",
    "或发邮件到 minyong.business@gmail.com，把": " or email minyong.business@gmail.com with your",
    "和付款截图发我，我核对到账后人工补发，不会让你白付。": " and payment screenshot. Once I verify the payment I will issue the code manually — you will not lose your money.",
    "买之前想先问几个问题（能不能翻阿语 / 能用几台电脑 / 怎么开票）？": "Have questions before buying (Arabic support, number of computers, invoices)?",
    "直接加": "Contact",
    "，备注一句你要问的，我看到就回；打不开 QQ 也可发邮件到 minyong.business@gmail.com。": " and include your question; I will reply as soon as I see it. If QQ is unavailable, email minyong.business@gmail.com.",
    "点「立即购买」之后会发生什么？": "What happens after I click “Buy now”?",
    "当场弹出一张收款码（微信 / 支付宝可切换），并在底下生成一个订单号（形如 B261218A1B2C3D4），金额按你选的档位和计费周期算好，不需要跳转到别的页面。你扫码付款，把": "A payment QR code opens immediately (WeChat / Alipay switchable) and an order number is generated below it (e.g. B261218A1B2C3D4), with the amount calculated for your plan and billing period — no redirect. Scan and pay, then include",
    "写进付款备注；付完在框里填一下付款昵称点「我已完成付款」，我核对到账后": " in the payment note. After paying, enter your payment nickname in the dialog and click “I have paid”. Once I verify the payment, ",
    "弹层里自动显示订阅码": "the subscription code appears in the dialog automatically",
    "，同时这也是一笔可查的流水，不会漏单。": ". It is also a trackable order, so nothing gets missed.",
    "三档订阅和买断版有什么区别？": "What is the difference between subscriptions and Lifetime?",
    "订阅是「买额度」：按月亮字符数，翻译走我提供的云端服务，不用自己申请 Key，额度每月 1 号重置。买断是「买软件」：一次付清永久有效，六语不限次，但": "Subscriptions are “buying quota”: monthly character allowance, translation through our cloud service, no API Key needed, quota resets on the 1st of each month. Lifetime is “buying the software”: one payment, valid forever, six languages unlimited, but ",
    "，需要你自己填 API Key，翻译费用由你的 Key 承担。用量少、只想一次付清，选买断；不想折腾 Key、要稳定的月度额度，选订阅。": ". You enter your own API Key and pay translation costs through it. For light use and a one-time payment, choose Lifetime; if you prefer not to manage a Key and want stable monthly quota, choose a subscription.",
    "激活码会不会被别人看到？": "Can anyone else see my license code?",
    "码只在你本机与我的台账里，扩展不会把它显示在页面上；订阅码可绑定有限台数，泄露了发邮件或加 QQ 给我，我可以吊销重发。": "The code exists only on your device and in my ledger; the extension never displays it on web pages. A subscription code can bind only a limited number of devices. If it leaks, email or QQ me and I can revoke and reissue it.",
    "翻译的文字会被你们保存吗？": "Do you store the text I translate?",
    "不保存正文。只有「字符数」被计数用于额度核算，账号维度只有一个码，不含你的身份信息。详见": "The content is not stored. Only character counts are tallied for quota accounting; the only account identifier is your code, with no personal identity information. See the ",
    "能不能用我自己的 API Key？": "Can I use my own API Key?",
    "可以。设置页「接口」里选 DeepSeek / DeepL / 百度千帆 / OpenAI / 自定义网关，填自己的 Key 即可，Key 只存在你本机的浏览器存储里。需要说明：": "Yes. In “API” settings choose DeepSeek / DeepL / Baidu Qianfan / OpenAI / Custom gateway and enter your own Key. The Key is stored only in your local browser storage. Note: ",
    "免费版即使用自己的 Key，也受免费版限制": "even with your own Key, the Free plan limits still apply",
    "（英语 ↔ 汉语、每天 30 次、单次 1000 字符），这个限制在扩展本地判断；激活订阅码或买断码后才解除。": " (English ↔ Chinese, 30 requests/day, 1,000 characters per request). This is enforced locally in the extension and is lifted only after activating a subscription or Lifetime code.",
    "支持 Edge 吗？手机上能用吗？": "Does it work on Edge? Can I use it on mobile?",
    "Edge 与 Chrome 同内核，装法一样。手机浏览器不支持扩展，所以目前只做桌面端。": "Edge uses the same engine as Chrome and installs the same way. Mobile browsers do not support extensions, so it is desktop-only for now.",
    "额度用完了会怎样？": "What happens when my quota runs out?",
    "订阅当月停止翻译并提示额度不足，下月 1 号自动恢复；也可以随时在弹层里自助续费，到期日顺延、码不变。买断版没有云端额度，不受这条限制，只受你自己 Key 的余额约束。": "Translation pauses for the rest of the month and shows a quota notice, then resumes automatically on the 1st of next month. You can also self-renew anytime in the dialog; expiry extends and the code stays the same. Lifetime has no cloud quota and is not affected — only your own Key balance applies.",
    "客服 QQ 2845816133": "Support QQ 2845816133",
    "订阅三档支持自助下单、自助续费，付款后自动出码；买断版为微信 / 支付宝人工收款。": "All three subscriptions support self-service ordering and renewal with automatic code issuance after payment. Lifetime is paid manually via WeChat / Alipay.",
    "¥9.9/月起 · 7 天全功能试用": "From ¥9.9/month · 7-day full-feature trial",
    "付款后自动出码": "Automatic code issuance after payment",
    "选择买断台数": "Choose number of devices",
    "选择收款方式": "Choose payment method",
    "点击放大": "Click to enlarge",
    "微信收款码 · 收款人 Jason": "WeChat QR code · Payee Jason",
    "支付宝收款码 · 杰森小书屋": "Alipay QR code · Jason’s Bookstore",
    "已有订单号？粘贴查询进度（形如 B261218A1B2C3D4）": "Have an order number? Paste it to check progress (e.g. B261218A1B2C3D4)",
    "收款码放大预览": "QR code enlarged preview",
    "关闭": "Close",
    "收款码放大图": "Enlarged payment QR code",

    /* ---------- privacy page ---------- */
    "本扩展": "This extension ",
    "没有账号体系，不收集浏览历史，不投放广告，不出售任何数据": "has no account system, does not collect browsing history, does not show ads and does not sell any data",
    "。它只做一件事：把你": ". It does one thing: it sends the text ",
    "主动在输入框里触发翻译的那段文字": "you actively trigger for translation in an input box",
    "，发给你自己选定（或订阅）的翻译接口，再把译文写回输入框。API Key、授权码、偏好设置只存在你本机的浏览器存储里。": " to the translation API you choose (or subscribe to), then writes the translation back into the input box. API keys, license codes and preferences are stored only in your local browser storage.",
    "一、我们处理哪些数据": "1. What data we process",
    "二、数据交给谁": "2. Who receives data",
    "三、保存多久": "3. How long we keep it",
    "四、你的控制权": "4. Your controls",
    "五、权限与用途对照": "5. Permissions and purposes",
    "六、安全措施": "6. Security measures",
    "七、儿童": "7. Children",
    "八、政策更新": "8. Policy updates",
    "九、联系我们": "9. Contact us",
    "数据类别": "Data type",
    "具体内容": "Details",
    "何时产生": "When collected",
    "存放位置": "Where stored",
    "用途": "Purpose",
    "待翻译文本": "Text to translate",
    "你在输入框中触发翻译的那一段原文": "The original text you trigger for translation in an input box",
    "你按空格 / 快捷键 / 后缀 / 点浮层按钮时": "When you press Space / a shortcut / type an end marker / click the overlay button",
    "默认不落地；开启「翻译缓存」时存本机": "Not stored by default; stored locally if “Translation cache” is enabled",
    "发送给你选定的翻译接口以生成译文": "Sent to your chosen translation API to generate the translation",
    "接口凭据": "API credentials",
    "你填写的 API Key、Secret Key、Base URL、Model 名": "The API Key, Secret Key, Base URL and Model name you enter",
    "你主动填写并保存时": "When you enter and save them",
    "仅存于": "Stored only in ",
    "调用你选择的翻译接口": "Calling your chosen translation API",
    "偏好设置": "Preferences",
    "源/目标语言、语气、呈现方式、触发方式、快捷键、缓存开关": "Source/target language, tone, display mode, trigger mode, shortcuts, cache switch",
    "你保存设置时": "When you save settings",
    "让扩展按你的习惯工作": "Making the extension work the way you prefer",
    "授权信息": "License information",
    "离线激活码、由码解出的序列号/档位/到期日、本机设备码（随机安装 ID 的哈希，不含硬件指纹）": "Offline license code, serial/plan/expiry decoded from the code, and local device code (hash of a random install ID, no hardware fingerprint)",
    "你激活或已激活时": "When you activate or when already activated",
    "判断是否解锁 Pro 语言": "Determining whether premium languages are unlocked",
    "订阅用量": "Subscription usage",
    "订阅码、本月已用字符数、设备绑定数": "Subscription code, characters used this month, number of bound devices",
    "使用「订阅服务」作为接口时": "When “Subscription” is selected as the API provider",
    "订阅中转服务（Cloudflare Workers + D1）保存，本机只存展示镜像": "Stored by the subscription relay service (Cloudflare Workers + D1); the device keeps only a display copy",
    "计量额度、设备数限制、续费提醒": "Metering quota, enforcing device limits, renewal reminders",
    "售后联系信息": "After-sales contact information",
    "（可选）": "(optional)",
    "你购买时提供的姓名 / 公司、邮箱或微信号、订单号": "Name / company, email or WeChat ID, and order number you provide when purchasing",
    "你付款后为核对发码、开发票或售后主动提供时；不填也能正常使用": "When you voluntarily provide them after payment for code verification, invoicing or support; the extension works normally without them",
    "授权台账：订阅码记录存于订阅中转服务（Cloudflare D1），离线码记录存于发码方本机台账": "License ledger: subscription code records are stored in the subscription relay service (Cloudflare D1); offline code records are stored in the issuer’s local ledger",
    "客户报码或报微信时能对应到人、续费提醒、退款与发票核对；不用于营销推送": "Matching a code or WeChat ID to a customer, renewal reminders, refund and invoice checks; never used for marketing",
    "诊断结果": "Diagnostic results",
    "当前页面输入框的标签名、是否 contenteditable、框架类型等结构信息": "Structural details of the current page’s input box, such as tag name, whether it is contenteditable, and framework type",
    "手动点击": "When you manually click ",
    "「诊断当前输入框」时": "“Diagnose current input”",
    "只在弹窗里显示，不上传": "Shown in the popup only; never uploaded",
    "帮你排查「为什么不触发」": "Helping you troubleshoot “why is it not triggering”",
    "更新检查": "Update check",
    "扩展版本号": "Extension version number",
    "每 6 小时一次 / 你点「立即检查」": "Every 6 hours / when you click “Check now”",
    "只发出版本号，服务器返回最新版本信息": "Sends only the version number; the server returns latest-version information",
    "提示有新版本": "Notifying you of new versions",
    "扩展本身": "The extension itself ",
    "不会": "never ",
    "处理：姓名、手机号、身份证件、精确地理位置、通讯录、浏览历史、剪贴板内容（除非你点「粘贴」读取激活码）、键盘记录、页面截图。仅当你为了售后": "processes: name, phone number, ID documents, precise location, contacts, browsing history, clipboard content (unless you click “Paste” to read a license code), keystrokes or page screenshots. Only when you ",
    "主动": "voluntarily ",
    "把姓名 / 邮箱 / 微信告诉发码方时，才会在授权台账里记录，且可随时要求删除。": "give your name / email / WeChat to the issuer for after-sales service is it recorded in the license ledger, and you can request deletion at any time.",
    "译文生成必须调用第三方翻译 / 大模型接口。": "Generating translations requires calling a third-party translation / LLM API. ",
    "具体发给谁，由你在设置页选择的服务商决定": "Who receives the text is determined by the provider you select in Settings",
    "，本扩展不转售、不代理你的文本。": ". This extension does not resell or proxy your text.",
    "你选择的接口": "Your chosen API",
    "数据接收方": "Data recipient",
    "对方隐私政策": "Their privacy policy",
    "深度求索（DeepSeek 开放平台）": "DeepSeek (DeepSeek Open Platform)",
    "DeepL SE（德国）": "DeepL SE (Germany)",
    "百度千帆 ERNIE": "Baidu Qianfan ERNIE",
    "北京百度网讯科技有限公司": "Beijing Baidu Netcom Science Technology Co., Ltd.",
    "自定义网关": "Custom gateway",
    "你自行填写的服务地址（你或你的服务商）": "The endpoint you enter (you or your provider)",
    "由你填写的服务方决定": "Determined by the provider you configure",
    "订阅服务（本产品自带）": "Subscription (built in)",
    "本产品的订阅中转服务（Cloudflare Workers，节点位于 Cloudflare 全球网络），上游模型为 DeepSeek": "This product’s subscription relay service (Cloudflare Workers on Cloudflare’s global network), with DeepSeek as the upstream model",
    "本政策适用；上游见上一行": "This policy applies; see the upstream row above",
    "发送内容仅包含：": "The data sent contains only: ",
    "待翻译原文 + 语言方向 + 语气要求 + 系统提示词": "the source text + language direction + tone instruction + system prompt",
    "。不发送你的身份信息、页面 URL、Cookie 或账号。": ". No identity information, page URL, cookies or account details are sent.",
    "除上述情形外，我们不会向任何第三方共享、出售、出租你的数据，也不会用于广告投放、信用评估或贷款资格判断。": "Other than the cases above, we do not share, sell or rent your data to any third party, nor use it for advertising, credit scoring or loan eligibility.",
    "待翻译文本": "Text to translate",
    "：默认不保存。开启「翻译缓存」时，原文与译文以哈希键存在本机": ": not stored by default. If “Translation cache” is enabled, the source and translation are stored locally under a hashed key",
    "，可点「清空」随时删除，卸载扩展也会一并删除。": " and can be deleted anytime with “Clear”; uninstalling the extension deletes them as well.",
    "API Key / 偏好 / 授权信息": "API Key / preferences / license information",
    "：存于浏览器本地，直到你手动清除或卸载扩展。": ": stored locally in your browser until you clear them or uninstall the extension.",
    "订阅用量": "Subscription usage",
    "：订阅有效期内保存月度字符计数；到期后最长保留 12 个月用于对账与续费，之后删除或匿名化。": ": monthly character counts are kept while the subscription is active; after expiry they are retained for up to 12 months for reconciliation and renewals, then deleted or anonymized.",
    "客户报码或报微信时能对应到人、续费提醒、退款与发票核对；不用于营销推送": "Matching a code or WeChat ID to a customer, renewal reminders, refund and invoice checks; never used for marketing",
    "：只保存到你不再需要售后为止；你可以随时发邮件要求删除，删除后不影响已激活的码继续使用。": ": kept only until you no longer need after-sales service. You can email us to request deletion at any time; deletion does not affect continued use of an activated code.",
    "随时查看 / 修改": "View / edit anytime",
    "：设置页所有字段可见可改。": ": every field in Settings is visible and editable.",
    "随时删除": "Delete anytime",
    "：「清空缓存」删除翻译记录；「解除本机」解绑激活码；浏览器扩展管理页「移除」清空全部本地数据。": ": “Clear cache” deletes translation records; “Unbind this device” releases the license binding; “Remove” in the browser’s extension manager deletes all local data.",
    "不授权也能用": "Usable without granting permissions",
    "：除": ": except for ",
    "（仅查版本号）外，所有翻译接口域名都是运行时按需申请的可选权限。": " (only checks the version number), all translation API domains are optional permissions requested on demand at runtime.",
    "不想联网就不联网": "Stay offline if you want",
    "：不触发翻译时，扩展不发起任何翻译请求。": ": the extension makes no translation requests unless you trigger a translation.",
    "不想留联系方式就不留": "Keep contact details private if you want",
    "：买码时只给码也能用；只留一个邮箱或微信是为了以后你自己忘了码时能查回来。": ": a code works without sharing contact details; an email or WeChat is optional and only helps recover your code if you lose it.",
    "权限": "Permission",
    "为什么需要": "Why it is needed",
    "保存 API Key、语言与语气偏好、授权与订阅镜像": "Stores your API Key, language and tone preferences, license and subscription display copy",
    "你点扩展图标时，才临时获得当前标签页的操作权（诊断用）": "Temporarily grants access to the current tab only when you click the extension icon (for diagnostics)",
    "诊断按钮需要在当前页读取输入框结构（注入本地函数，不加载远程代码）": "The diagnose button needs to read input-box structure on the current page (injects a local function, no remote code)",
    "每 6 小时检查一次新版本": "Checks for a new version every 6 hours",
    "读取版本清单": "Reads the version manifest",
    "，仅 GET，不含你的任何内容": ", GET only, and contains none of your content",
    "你选择的翻译接口域名在保存设置时按需申请，可随时在 Chrome 权限页撤销": "Your chosen translation API domain is requested on demand when saving settings; revoke it anytime in Chrome’s site-permission settings",
    "内容脚本": "Content script",
    "核心功能：任何网站的输入框（含 WhatsApp Web 等 iframe 内聊天框）都能按空格翻译。脚本本地运行，不读取页面内容，除非你在输入框里触发翻译": "Core feature: works with input boxes on any website (including chat boxes inside iframes such as WhatsApp Web). The script runs locally and does not read page content unless you trigger translation in an input box",
    "全站 HTTPS；扩展不做任何远程代码加载（无": "HTTPS site-wide; the extension loads no remote code (no ",
    "、无远程脚本、无 CDN 依赖）。": ", no remote scripts, no CDN dependencies).",
    "内容安全策略：": "Content Security Policy: ",
    "API Key 仅存本机，弹窗内默认掩码显示；订阅中转服务只校验签名与额度，不记录你的 Key。": "API Keys stay on your device and are masked in the popup by default; the subscription relay only verifies signatures and quota and never records your Key.",
    "离线激活码使用 Ed25519 签名；设备码为本机随机 ID 的哈希，不含硬件序列号。": "Offline license codes use Ed25519 signatures; the device code is a hash of a random local ID with no hardware serial number.",
    "售后联系信息只存在带管理密钥才能访问的台账里，不开公开接口、不对外提供查询页。": "After-sales contact details live in a ledger accessible only with an admin key, with no public API or lookup page.",
    "本扩展面向商务与日常办公场景，不面向 13 岁以下儿童，也不会有意收集儿童数据。": "This extension is intended for business and everyday office use, is not directed to children under 13, and does not knowingly collect children’s data.",
    "政策有实质变更时，会在扩展更新说明与本页面同时标注版本与日期。继续使用即视为接受更新后的政策。": "If this policy changes materially, the version and date will be updated in both the extension release notes and this page. Continued use constitutes acceptance of the updated policy.",
    "与数据相关的请求（查询、删除、投诉）请发送至": "For data-related requests (access, deletion, complaints), please email ",
    "，我们会在 7 个工作日内回复。": ". We will respond within 7 business days.",
    "价格方案": "Pricing",
    "技术支持": "Help",

    /* ---------- support page ---------- */
    "Chrome / Edge 扩展「Boss翻译助手」的帮助页。先看下面的常见问题，多数情况能自己解决；解决不了再发邮件。": "Help page for the Boss Translator Chrome / Edge extension. Check the FAQ below first — most issues can be solved there. If not, email us.",
    "支持邮箱": "Support email",
    "回复时间": "Response time",
    "工作日 24 小时内，周末可能延到周一": "Within 24 hours on business days; weekend messages may be answered on Monday",
    "问题反馈": "Issue tracker",
    "发邮件时请一并提供：扩展版本号（设置页底部）、Chrome 版本、出问题的网站地址、你输入的那段文字。有截图更快。": "When emailing, include: extension version (bottom of Settings), Chrome version, the website address where the issue occurred, and the text you entered. A screenshot helps too.",
    "装了扩展，按空格没反应": "Installed the extension but Space does nothing",
    "依次检查三件事：① 设置页「触发」里「按空格翻译」开关是否打开；② 光标是否真的在网页的": "Check three things: ① Is “Translate with Space” enabled under “Trigger” in Settings? ② Is the cursor really inside a web page ",
    "输入框 / 文本框": "input / text box",
    "里（在网页正文上按空格不会触发，这是故意的）；③ 刷新一次当前网页——扩展是在页面加载时注入的，装完不刷新旧标签页不生效。": " (pressing Space in page body text does not trigger translation by design)? ③ Refresh the current page — the extension is injected on page load, so already-open tabs need a refresh after installation.",
    "提示「翻译失败」": "Shows “Translation failed”",
    "先在设置页「接口」里点「测试连接」。能出译文说明接口正常，问题多半在那段文字本身：超过单次长度上限会被拒——免费版单次 1000 字符，轻量版 5000 字符，标准 / 专业 / 买断版 20000 字符，长文请分段。仍然失败就把设置页「诊断」里的错误信息复制发我。": "First click “Test connection” under “API” in Settings. If you get a translation, the API works and the issue is likely the text itself: content over the per-request limit is rejected — Free 1,000 chars, Lite 5,000 chars, Standard / Pro / Lifetime 20,000 chars. Split long text into smaller parts. If it still fails, copy the error from “Diagnostics” in Settings and send it to me.",
    "翻译很慢或一直转圈": "Translation is slow or keeps spinning",
    "换一个翻译接口试试（接口页可切换 DeepSeek / DeepL / 百度千帆 / 订阅服务）；公司网络若有防火墙，可能拦了对 API 域名的请求，换手机热点验证一下。": "Try another API provider (DeepSeek / DeepL / Baidu Qianfan / Subscription can be switched on the API page). A corporate firewall may block requests to the API domain — test with a phone hotspot.",
    "码怎么激活？提示无效怎么办": "How do I activate a code? What if it says invalid?",
    "点工具栏的「译」图标 → 点上方状态条进「授权」页 → 把码粘进「激活码」→ 点「激活」。": "Click the “B” toolbar icon → click the status bar to open “License” → paste the code into “License / subscription code” → click “Activate”.",
    "开头的是订阅码，激活后自动切到「接口 → 订阅服务」，并按档位额度计数；": " is a subscription code: activation automatically switches to “API → Subscription” and meters quota by plan; ",
    "开头的是离线码 / 买断码，在本机直接解锁六语不限次，不需要连网验权。提示无效多半是少粘了几位或多带了空格；提示「已绑定其它设备」说明设备名额用完了，发邮件给我清空旧绑定，码不变。": " is an offline / Lifetime code: it unlocks unlimited six-language use on this device with no online check. “Invalid” usually means missing digits or extra spaces. “Already bound to another device” means all device slots are used — email me to clear old bindings; the code stays the same.",
    "买断版和订阅版有什么区别": "What is the difference between Lifetime and subscriptions?",
    "三档订阅买的是额度": "The three subscriptions are quota plans",
    "：轻量 30 万 / 标准 200 万 / 专业 600 万字符每月，翻译走我提供的云端服务，不用自己申请 Key，额度每月 1 号重置。": ": Lite 300K / Standard 2M / Pro 6M characters per month, translated through our cloud service — no API Key needed. Quota resets on the 1st of each month.",
    "买断版买的是软件": "Lifetime is a software license",
    "：¥299（1 台）/ ¥499（3 台），一次付清永久有效，六语不限次、单次 20000 字符，但": ": ¥299 (1 device) / ¥499 (3 devices), one payment valid forever, six languages unlimited, 20,000 chars per request, but ",
    "不含云端额度": "no cloud quota",
    "，需要你在「接口」页填自己的 API Key，翻译费用由你的 Key 承担。买断码如果误选「订阅服务」，扩展会提示「这是买断版激活码，不含云端额度」。用量少、想一次付清选买断；不想折腾 Key、要稳定的月度额度选订阅。": ". You enter your own API Key on the “API” page, and translation costs are billed to your Key. If a Lifetime code selects “Subscription” by mistake, the extension shows “This is a Lifetime code and does not include cloud quota”. Choose Lifetime for light use and a one-time payment; choose a subscription for stable monthly quota without managing a Key.",
    "换电脑了，码还能用吗": "I switched computers — can I still use my code?",
    "能。在新电脑用同一枚码激活一次即可，占一个设备名额（轻量版 1 台、标准版 3 台、专业版 5 台、买断版 1 或 3 台）。名额满了发邮件清空旧绑定，码本身不变。": "Yes. Activate the same code once on the new computer; it takes one device slot (Lite 1, Standard 3, Pro 5, Lifetime 1 or 3). If slots are full, email me to clear old bindings; the code itself stays the same.",
    "到期了会怎样？会自动扣钱吗": "What happens when it expires? Will I be charged automatically?",
    "不会。这套订阅": "No. These subscriptions ",
    "没有自动续费，也没有绑定任何支付方式": "have no auto-renewal and no payment method on file",
    "，不可能自动扣款。到期后不会直接停掉，而是降为免费版：": ", so automatic charges are impossible. When it expires it is not cut off — it moves to the Free plan: ",
    "；订阅码与设置全部保留，续费后立即恢复六语不限次、单次 20000 字符。买断版没有到期日，不存在降级。": ". Your subscription code and settings are kept; renewing immediately restores unlimited six-language use and 20,000 chars per request. Lifetime has no expiry date and never downgrades.",
    "能不能用我自己的 API Key": "Can I use my own API Key?",
    "可以。设置页「接口」里选 DeepSeek / DeepL / 百度千帆 / OpenAI / 自定义网关，填入自己的 Key 即可，Key 只存在你本机的浏览器存储里，不会上传到我这。需要说明：": "Yes. In “API” settings choose DeepSeek / DeepL / Baidu Qianfan / OpenAI / Custom gateway and enter your own Key. The Key stays in your local browser storage and is never uploaded to me. Note: ",
    "免费版即使用自己的 Key，也受免费版限制": "even with your own Key, the Free plan limits still apply",
    "（英语 ↔ 汉语、每天 30 次、单次 1000 字符），这个限制在扩展本地判断；激活订阅码或买断码后才解除。": " (English ↔ Chinese, 30 requests/day, 1,000 chars per request). This is enforced locally in the extension and is lifted only after activating a subscription or Lifetime code.",
    "Edge 能用吗？手机能用吗": "Does it work on Edge? Does it work on mobile?",
    "Edge 与 Chrome 同内核，装法一样。手机浏览器不支持扩展，目前只做桌面端。": "Edge uses the same engine as Chrome and installs the same way. Mobile browsers do not support extensions; it is desktop-only for now.",
    "我的文字会被保存吗": "Is my text stored?",
    "不保存正文。只有你主动触发翻译的那段文字会发给所选的翻译接口用于生成译文；服务端只记录「用了多少字符」用于额度核算，不记内容。买断版用自己的 Key，请求直接到你选的服务商。详见": "Content is not stored. Only the text you actively trigger for translation is sent to your chosen API to generate the translation; the server records only how many characters were used for quota accounting, not the content. Lifetime uses your own Key, so requests go directly to your provider. See the ",
    "隐私政策": "Privacy Policy",
    "退款与发票": "Refunds & invoices",
    "价格：轻量版 ¥9.9 / 月、¥88 / 年；标准版 ¥29 / 月、¥288 / 年；专业版 ¥69 / 月、¥688 / 年；买断版 ¥299（1 台）/ ¥499（3 台）。年付按 10 个月计。加购 100 万字符 ¥9.9。": "Pricing: Lite ¥9.9/month or ¥88/year; Standard ¥29/month or ¥288/year; Pro ¥69/month or ¥688/year; Lifetime ¥299 (1 device) / ¥499 (3 devices). Annual billing is calculated as 10 months. 1M character top-up: ¥9.9.",
    "付款后": "After payment: ",
    "7 天内": "within 7 days",
    "且当月字符用量不足 20%，可全额退款；超出按剩余天数折算。": " and with under 20% of the month’s quota used, you get a full refund; afterwards it is prorated by remaining days.",
    "单笔满 500 元可开电子普通发票，付款时说明即可。": "Electronic VAT invoices are available for orders of ¥500 or more; just mention it when paying.",
    "代款走原路（微信转账退回原账户），一般 1–3 个工作日到账。": "Refunds are returned via the original payment method (WeChat transfer back to the original account) and usually arrive in 1–3 business days.",
    "卸载与数据清除": "Uninstall & clear data",
    "卸载扩展：Chrome 地址栏输入": "Uninstall: in Chrome’s address bar, enter ",
    "→ 找到「Boss翻译助手」→ 点「移除」。": " → find “Boss Translator” → click “Remove”.",
    "卸载即清除本机保存的设置、API Key、激活码与翻译缓存，不留残余数据。": "Uninstalling deletes locally stored settings, API Key, license code and translation cache, leaving no residual data.",
    "不想卸载但想清数据：设置页最下方「清除翻译缓存」，或在扩展详情页点「清除数据」。": "To clear data without uninstalling: click “Clear translation cache” at the bottom of Settings, or “Clear data” on the extension details page.",
    "举报与投诉": "Reports & complaints",
    "如果你认为本扩展存在侵权行为、恶意行为或隐私问题，请发邮件到": "If you believe this extension infringes rights, behaves maliciously or has a privacy issue, please email ",
    "，标题写明「投诉」，我会在 3 个工作日内答复；也可以在 Chrome 应用商店的商品页点「举报」提交给 Google 审核团队。": " with “Complaint” in the subject line; I will respond within 3 business days. You can also click “Report” on the Chrome Web Store listing to submit to Google’s review team.",

    /* ---------- dynamic buy.js / pay.js / qq.js ---------- */
    "立即购买": "Buy now",
    "买断版 · 人工下单": "Lifetime · Manual order",
    "微信收款码": "WeChat QR code",
    "支付宝收款码": "Alipay QR code",
    "扫码付款": "Scan to pay",
    "永久有效 · 本地离线码": "Lifetime · Local offline code",
    "你的微信号或邮箱（用于生成付款备注，选填）": "Your WeChat ID or email (for the payment note, optional)",
    "复制付款备注": "Copy payment note",
    "付款已核对，订阅码如下（已尝试复制到剪贴板）": "Payment verified. Your subscription code is below (copied to clipboard).",
    "复制订阅码": "Copy subscription code",
    "这枚码只在这里显示一次，请顺手存到手机/网盘，换电脑再粘。": "This code is shown only once — save it to your phone or cloud drive and paste it on another computer.",
    "没收到码或码不对？": "No code or code incorrect?",
    "续费成功": "Renewal successful",
    "已核对到账，有效期已延长": "Payment verified. Your validity has been extended.",
    "订阅码不变，到期日已延长至": "The subscription code is unchanged. Expiry extended to ",
    "（原到期日": " (previous expiry: ",
    "）。": ").",
    "回到扩展点「刷新」即可看到新的到期日，无需重新激活。": "Click “Refresh” in the extension to see the new expiry date — no need to reactivate.",
    "到期日没变？": "Expiry not updated?",
    "订阅续费": "Subscription renewal",
    "把扩展「授权」页里的订阅码（": "Paste your subscription code (the string starting with ",
    "开头那串）粘进来，按原档位续费，码不变、到期日自动延长。": ") from the extension’s “License” tab. Renew at your current plan; the code stays the same and expiry extends automatically.",
    "续 1 个月": "+1 month",
    "续 1 年（更省）": "+1 year (best value)",
    "月付价：轻量版 ¥9.9 / 标准版 ¥29 / 专业版 ¥69；年付：¥88 / ¥288 / ¥688。": "Monthly: Lite ¥9.9 / Standard ¥29 / Pro ¥69; annual: ¥88 / ¥288 / ¥688.",
    "还没买过？关掉本窗口，点页面上的档位卡片「立即购买」。": "Not a customer yet? Close this window and click “Buy now” on a plan card.",
    "下一步：生成续费订单": "Next: create renewal order",
    "订阅续费 · 扫码付款": "Subscription renewal · Scan to pay",
    "按原档位续费": "Renew at current plan",
    "按月付": "Monthly",
    "续费后到期日预计为": "Estimated expiry after renewal: ",
    "，订阅码不变。": ". The subscription code stays the same.",
    "微信扫码付款，": "Scan with WeChat to pay ",
    "金额按 ¥": "Pay exactly ¥",
    "；": "; ",
    "付款备注请写": "write in the payment note: ",
    "（订单号后 4 位，方便对账）": " (last 4 digits of the order number, for reconciliation)",
    "生成失败": "Generation failed",
    "订单号": "Order number",
    "网络没连上，订单号没生成。可以先点下面的按钮重试；": "No network connection, so the order number was not generated. Click the button below to retry; ",
    "急着付款就扫码付款后备注你的微信号，再加客服 QQ 或发邮件到": "if you need to pay now, scan and pay, note your WeChat ID, then contact QQ or email ",
    "重新生成订单号": "Regenerate order number",
    "生成中…": "Generating…",
    "正在给你分配订单号，一秒就好": "Assigning your order number — just a second",
    "已提交，等待发码…": "Submitted, waiting for code…",
    "已收到你的付款申报。核对到账后这里会自动变出": "Your payment claim has been received. Once payment is verified, this will automatically show the ",
    "续费结果": "renewal result",
    "订阅码": "subscription code",
    "（通常 5 分钟内，别关页面）": " (usually within 5 minutes — keep this page open)",
    "付款用的微信昵称（对账用，必填）": "WeChat nickname used for payment (required for reconciliation)",
    "留言（选填，例如付款时间）": "Message (optional, e.g. payment time)",
    "我已完成付款": "I have paid",
    "付完记得点「我已完成付款」并填微信昵称——核对微信账单后自动发码；": "After paying, click “I have paid” and enter your WeChat nickname — the code is issued automatically after the WeChat bill is verified; ",
    "10 分钟没到账？": "Not received after 10 minutes?",
    "钱付了但 10 分钟没出码？": "Paid but no code after 10 minutes?",
    "下单失败": "Order failed",
    "请先粘贴订阅码（BTK. 开头）": "Please paste your subscription code (starts with BTK.)",
    "订阅码应以 BTK. 开头，可在扩展「授权」页复制": "The subscription code must start with BTK. and can be copied from the extension’s “License” tab",
    "续费下单失败，请核对订阅码": "Renewal order failed. Please check your subscription code.",
    "网络没连上，请再点一次": "No network connection. Please click again.",
    "这笔订单未通过核对（没查到对应付款或金额不符）。可重新下单，或加客服 QQ 咨询": "This order could not be verified (no matching payment found or amount mismatch). Place a new order or contact support on QQ.",
    "订单已过期，请重新下单": "This order has expired. Please place a new order.",
    "已复制 ✓": "Copied ✓",
    "已复制付款备注：": "Payment note copied: ",
    "已复制「买断": "Copied “Lifetime ",
    "台」；建议再填上微信号或邮箱，方便核对后发码": " device(s)”; consider adding your WeChat ID or email so the code can be issued after verification",
    "请填一下付款用的微信昵称": "Please enter the WeChat nickname used for payment",
    "提交中…": "Submitting…",
    "提交失败，请重试": "Submission failed. Please try again.",
    "网络不稳，请再点一次": "Network unstable. Please click again.",
    "订单号格式不对：应以 B 开头，形如 B261218A1B2C3D4": "Invalid order number: it should start with B, e.g. B261218A1B2C3D4",
    "查询失败，请稍后再试": "Lookup failed. Please try again later.",
    "网络没连上，请稍后再试": "No network connection. Please try again later.",
    "微信扫码付款 · 收款人：": "Scan with WeChat · Payee: ",
    "支付宝扫码付款 · 收款人：": "Scan with Alipay · Payee: ",
    "手机用户请长按图片识别，或点图片放大": "On mobile, long-press the image; on desktop, click to enlarge",
    "待付款": "Awaiting payment",
    "订单已生成，还没收到你的付款申报。请扫收款码付款，备注写订单号后 4 位，然后回到下单弹层点「我已完成付款」。": "Order created, payment claim not received yet. Scan the QR code to pay, include the last 4 digits of the order number in the note, then return to the order dialog and click “I have paid”.",
    "已申报付款 · 等待核对": "Payment claimed · Awaiting verification",
    "已收到你的付款申报，正在核对到账（通常 5 分钟内）。核对通过后订阅码会自动出现在下单弹层里，本页也可以过一会儿再查。": "Payment claim received; verifying (usually within 5 minutes). Once verified, the subscription code appears in the order dialog automatically; you can also check this page again shortly.",
    "正在发码": "Issuing code",
    "已核对到账，正在生成订阅码，请稍等片刻再查，或回到原下单弹层查看。": "Payment verified; generating the subscription code. Please check again shortly or return to the original order dialog.",
    "已完成 · 已发码": "Completed · Code issued",
    "订阅码已生成。请回到原下单弹层查看（同一个浏览器标签页会自动显示并复制）；关掉了弹层的话，也可以用原订阅码自助续费入口或联系客服 QQ 凭订单号取回。": "Subscription code generated. Return to the original order dialog to view it (the same browser tab shows and copies it automatically). If you closed the dialog, use the subscription renewal entry or contact support on QQ with your order number.",
    "核对未通过": "Verification failed",
    "没查到对应的付款，或金额 / 备注对不上。请加客服 QQ 2845816133，把订单号和付款截图发给客服人工核对。": "No matching payment was found, or the amount / note does not match. Contact support QQ 2845816133 with your order number and payment screenshot for manual verification.",
    "已过期": "Expired",
    "订单超时未付款已关闭，请重新下单即可。": "The order was closed after timing out unpaid. Please place a new order.",
    "收款码放大图": "Enlarged payment QR code",
    "请手动复制：": "Please copy manually: ",
    "未知状态": "Unknown status",
    "查询失败": "Lookup failed",
    "页面脚本还在加载，请稍等一下再试": "Page scripts are still loading. Please wait a moment and try again.",
    "查询中…": "Checking…",
    "已打开你刚才未完成的订单弹层，核对进度会自动更新。": "Reopened your unfinished order dialog; verification progress updates automatically.",
    "当前浏览器标签页里没有未完成的订单。如果你刚付过款，可把订单号粘到上面的输入框里查进度。": "No unfinished order in this browser tab. If you just paid, paste your order number above to check progress.",
    "年付已省 ¥": "Annual saves ¥",
    " · 按 10 个月计": " · billed as 10 months",
    "年付立省 ¥": "Save ¥",
    "¥88/年起 · 7 天全功能试用": "From ¥88/year · 7-day full-feature trial",
    "¥9.9/月起 · 7 天全功能试用": "From ¥9.9/month · 7-day full-feature trial",
    "加 QQ 咨询 Jason": "Chat with Jason on QQ",
    "买之前想先问一句？付款后没收到码？": "Have a question before buying? No code after paying?",
    "加我 QQ": "Add me on QQ ",
    "（Jason），备注订单号或你的问题，我尽快回；": " (Jason) and include your order number or question; I reply as soon as I can. ",
    "扫左边二维码直接加好友。": "Scan the QR code on the left to add me.",
    "微信、邮箱也都行：": "WeChat and email work too: ",
    "QQ 二维码": "QQ QR code",
    "付了没出码 / 购买前想先问一句？": "Paid but no code / have a question before buying?",
    "（备注订单号），或发邮件到": " (include your order number), or email ",
    "收起 QQ 二维码": "Hide QQ QR code"
  };

  var RULES = [
    [/^付完记得点「我已完成付款」并填微信昵称——核对微信账单后自动发码；(.+)$/, function (_, rest) { return 'After paying, click “I have paid” and enter your WeChat nickname — the code is issued automatically after the WeChat bill is verified; ' + translateText(rest); }],
    [/^年付已省 ¥([\d.]+) · 按 10 个月计$/, function (_, n) { return 'Annual saves ¥' + n + ' · billed as 10 months'; }],
    [/^金额按 ¥([\d.]+) 付$/, function (_, n) { return 'Pay exactly ¥' + n; }],
    [/^(.+?) 加客服 QQ：$/, function (_, s) { return translateText(s) + ' Contact support QQ: '; }],
    [/^(（微信收款人：.+?）)(。?)$/, function (_, a, b) { return ' (WeChat payee: ' + a.replace(/^（微信收款人：|）$/g, '') + ')' + (b ? '.' : ''); }],
    [/^≈ ¥([\d.]+) \/ 月 · 一次付 12 个月$/, function (_, n) { return '≈ ¥' + n + ' / month · billed for 12 months'; }],
    [/^「买断(\d+)台」\+ 你的微信号或邮箱$/, function (_, n) { return '“Lifetime ' + n + ' device(s)” + your WeChat ID or email'; }],
    [/^（微信收款人：(.+?)）$/, function (_, n) { return ' (WeChat payee: ' + n + ')'; }],
    [/^（支付宝收款人：(.+?)）$/, function (_, n) { return ' (Alipay payee: ' + tr(n) + ')'; }],
    [/^最后更新：2026 年 12 月 18 日[\s\u3000]*｜[\s\u3000]*适用版本：Boss翻译助手 Chrome \/ Edge 扩展 1\.17\.0 及以后$/, function () { return 'Last updated: December 18, 2026 ｜ Applies to: Boss Translator Chrome / Edge extension 1.17.0 and later'; }],
    [/^(\d+) 年$/, function (_, n) { return n + (n === '1' ? ' year' : ' years'); }],
    [/^(\d+) 个月$/, function (_, n) { return n + (n === '1' ? ' month' : ' months'); }],
    [/^年付 · 相当于 ¥([\d.]+) \/ 月$/, function (_, n) { return 'Annual · equivalent to ¥' + n + ' / month'; }],
    [/^月付 · 相当于 ¥([\d.]+) \/ 月$/, function (_, n) { return 'Monthly · equivalent to ¥' + n + ' / month'; }],
    [/^续 (\d+) 个月$/, function (_, n) { return '+' + n + ' months'; }],
    [/^续 (\d+) 年$/, function (_, n) { return '+' + n + ' year(s)'; }],
    [/^续费 (\d+) 个月$/, function (_, n) { return 'Renew ' + n + ' months'; }],
    [/^续费 (\d+) 年$/, function (_, n) { return 'Renew ' + n + ' year(s)'; }],
    [/^订单号 (.+)$/, function (_, s) { return 'Order number ' + tr(s); }],
    [/^订单 (.+)$/, function (_, s) { return 'Order ' + s; }],
    [/^· 续费 (.+)$/, function (_, s) { return ' · Renewal ' + s; }],
    [/^· 订阅码$/, function () { return ' · Subscription code'; }],
    [/^请手动复制：(.+)$/, function (_, s) { return 'Please copy manually: ' + s; }],
    [/^已复制「买断(\d+)台」；建议再填上微信号或邮箱，方便核对后发码$/, function (_, n) { return 'Copied “Lifetime ' + n + ' device(s)”; consider adding your WeChat ID or email so the code can be issued after verification'; }],
    [/^已复制付款备注：(.+)$/, function (_, s) { return 'Payment note copied: ' + s; }]
  ];

  var PHRASES = [
    ['Boss翻译助手', 'Boss Translator'],
    ['轻量版', 'Lite'], ['标准版', 'Standard'], ['专业版', 'Pro'], ['体验版', 'Trial'], ['买断版', 'Lifetime'],
    ['杰森小书屋', 'Jason’s Bookstore'],
    ['订阅码', 'subscription code'], ['订阅服务', 'Subscription'], ['激活码', 'license code'], ['订单号', 'order number'],
    ['收款码', 'payment QR code'], ['续费', 'Renewal'], ['月付', 'Monthly'], ['年付', 'Annual'], ['永久有效', 'Lifetime'],
    ['人工发码', 'Manual issuance'], ['自助续费', 'Self-service renewal'], ['立即购买', 'Buy now'], ['我已完成付款', 'I have paid'],
    ['复制订阅码', 'Copy subscription code'], ['复制付款备注', 'Copy payment note'], ['复制 QQ 号', 'Copy QQ number'],
    ['买断', 'Lifetime'], ['续费成功', 'Renewal successful'], ['续费结果', 'renewal result'], ['订单号后 4 位', 'last 4 digits of the order number'],
    ['新购', 'New purchase'], ['待付款', 'Awaiting payment'], ['已过期', 'Expired'], ['已发码', 'Code issued'],
    ['等待发码', 'Waiting for code'], ['网络没连上', 'No network connection'], ['请稍后再试', 'Please try again later'],
    ['请再点一次', 'Please click again'], ['请重试', 'Please try again'], ['关闭', 'Close'], ['备注订单号', 'include your order number'],
    ['个月', ' months'], ['年', ' year'], ['台', ' device(s)'], ['元', ' CNY'], ['字符', ' chars'], ['微信', 'WeChat'], ['支付宝', 'Alipay'], ['邮箱', 'email']
  ];

  function t(key, vars) {
    var s = EXACT[key] != null ? EXACT[key] : key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]); });
    return s;
  }
  function tr(s) { return translateText(s); }
  function hasChinese(s) { return /[\u4e00-\u9fff]/.test(s || ''); }
  function translateText(raw) {
    if (raw == null) return raw;
    if (current === 'zh') return raw;
    var m = String(raw).match(/^(\s*)([\s\S]*?)(\s*)$/);
    var lead = m[1], core = m[2], tail = m[3];
    if (!core) return raw;
    if (Object.prototype.hasOwnProperty.call(EXACT, core)) return lead + EXACT[core] + tail;
    for (var i = 0; i < RULES.length; i++) {
      if (RULES[i][0].test(core)) return lead + core.replace(RULES[i][0], RULES[i][1]) + tail;
    }
    if (!hasChinese(core)) return raw;
    var out = core;
    for (var j = 0; j < PHRASES.length; j++) {
      if (out.indexOf(PHRASES[j][0]) !== -1) out = out.split(PHRASES[j][0]).join(PHRASES[j][1]);
    }
    out = out.replace(/[，。；：！？（）【】「」]/g, function (c) {
      return ({ '，': ', ', '。': '. ', '；': '; ', '：': ': ', '！': '! ', '？': '? ', '（': ' (', '）': ') ', '【': '[', '】': ']', '「': '“', '」': '”' })[c] || c;
    }).replace(/\s{2,}/g, ' ').trim();
    return lead + out + tail;
  }

  function translateNode(node) {
    var raw = node.nodeValue;
    if (!raw || !hasChinese(raw)) {
      if (textMeta.has(node) && current === 'zh') {
        var mm = textMeta.get(node);
        if (mm && node.nodeValue !== mm.orig) node.nodeValue = mm.orig;
        textMeta.delete(node);
      }
      return;
    }
    var meta = textMeta.get(node);
    if (!meta) { meta = { orig: raw }; textMeta.set(node, meta); }
    var next = current === 'en' ? translateText(meta.orig) : meta.orig;
    if (node.nodeValue !== next) node.nodeValue = next;
  }
  function translateAttr(el, attr) {
    var raw = el.getAttribute(attr);
    if (raw == null) return;
    var map = attrMeta.get(el);
    if (!map) { map = {}; attrMeta.set(el, map); }
    if (!hasChinese(raw)) {
      if (map[attr] != null && current === 'zh') { el.setAttribute(attr, map[attr]); delete map[attr]; }
      return;
    }
    if (map[attr] == null) map[attr] = raw;
    var next = current === 'en' ? translateText(map[attr]) : map[attr];
    if (raw !== next) el.setAttribute(attr, next);
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { translateNode(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) {
      if (/^(SCRIPT|STYLE|NOSCRIPT)$/i.test(root.tagName)) return;
      ATTRS.forEach(function (a) { if (root.hasAttribute(a)) translateAttr(root, a); });
    }
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null);
    var n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 1) {
        if (/^(SCRIPT|STYLE|NOSCRIPT)$/i.test(n.tagName)) { continue; }
        ATTRS.forEach(function (a) { if (n.hasAttribute(a)) translateAttr(n, a); });
      } else if (n.nodeType === 3) {
        translateNode(n);
      }
    }
  }
  var origTitle = document.title;
  var descMeta = document.querySelector('meta[name="description"]');
  var origDesc = descMeta ? descMeta.getAttribute('content') : '';
  function applyChrome() {
    document.title = current === 'en' ? translateText(origTitle) : origTitle;
    if (descMeta) descMeta.setAttribute('content', current === 'en' ? translateText(origDesc) : origDesc);
    document.documentElement.lang = current === 'en' ? 'en' : 'zh-CN';
    document.querySelectorAll('[data-ui-lang]').forEach(function (b) {
      var on = b.getAttribute('data-ui-lang') === current;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    walk(document.body);
    listeners.forEach(function (fn) { try { fn(current); } catch (e) {} });
  }
  function setLang(lang, opts) {
    lang = lang === 'en' ? 'en' : 'zh';
    current = lang;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
    if (!opts || opts.updateUrl !== false) {
      try {
        var u = new URL(location.href);
        if (lang === 'en') u.searchParams.set('lang', 'en'); else u.searchParams.delete('lang');
        history.replaceState(null, '', u.toString());
      } catch (e) {}
    }
    applyChrome();
  }
  function init() {
    var qp = null;
    try { qp = new URLSearchParams(location.search).get('lang'); } catch (e) {}
    var saved = null;
    try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) {}
    var lang = (qp === 'en' || qp === 'zh') ? qp : (saved === 'en' || saved === 'zh') ? saved : ((navigator.language || 'zh').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en');
    current = lang;
    var style = document.createElement('style');
    style.textContent = '.site-lang-toggle{display:inline-flex;align-items:center;gap:2px;margin-left:6px;padding:2px;border:1px solid rgba(0,0,0,.12);border-radius:999px;background:rgba(255,255,255,.65);flex:none}' +
      '.site-lang-toggle button{border:0;background:transparent;color:#555;font:inherit;font-size:12px;line-height:1;padding:5px 9px;border-radius:999px;cursor:pointer}' +
      '.site-lang-toggle button.active{background:#123f2e;color:#fff;font-weight:600}' +
      '.site-lang-toggle button:focus-visible{outline:2px solid #0b7a55;outline-offset:2px}' +
      'header .site-lang-toggle{order:9} header .site-lang-toggle button{color:#4F4E4C}' +
      'header .site-lang-toggle button.active{color:#fff;background:#123f2e}';
    document.head.appendChild(style);
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-ui-lang]') : null;
      if (!b) return;
      e.preventDefault();
      setLang(b.getAttribute('data-ui-lang'));
    });
    applyChrome();
    ready = true;
    observer = new MutationObserver(function (muts) {
      if (current !== 'en' && current !== 'zh') return;
      muts.forEach(function (mu) {
        if (mu.type === 'characterData') translateNode(mu.target);
        else if (mu.type === 'attributes') translateAttr(mu.target, mu.attributeName);
        else if (mu.type === 'childList') mu.addedNodes.forEach(function (n) { walk(n); });
      });
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  window.BossSiteI18n = {
    init: init, t: t, translateText: translateText, getLang: function () { return current; },
    setLang: setLang, onChange: function (fn) { listeners.push(fn); }, hasChinese: hasChinese
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();