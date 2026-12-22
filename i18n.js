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
    "已有订阅码到期需要延长：": "Already have a subscription code and want to extend it: ",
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
    "不想按月付费、自带 API Key 的用户。一次付清永久有效，六语不限次、单次 20,000 字符；": "For users who prefer not to pay monthly and bring their own API Key. One payment, valid forever, six languages unlimited, 20,000 chars per request; ",
    "不含云端额度": "no cloud quota",
    "，用你自己的 API Key（DeepSeek / OpenAI / DeepL 等），本地离线码激活后无需联网验权。": ", using your own API Key (DeepSeek / OpenAI / DeepL, etc.). The local offline code activates without any online check.",
    "1 台 · ¥299": "1 device · ¥299",
    "3 台 · ¥499": "3 devices · ¥499",
    "合计": "Total",
    "前往下单 →": "Order now →",
    "先试再买": "Try before you buy",
    "：装上扩展就有 7 天全功能试用——六语双向、不限次数、单次 2 万字符。到期自动降为免费版：": ": Installing the extension gives you a 7-day full-feature trial — six languages, unlimited use, up to 20,000 characters per request. After it ends you move to the Free plan: ",
    "。订阅任一档后解锁六语不限次，单次上限随档位（轻量 5000 / 标准、专业、买断 20000）。": ". Any subscription unlocks unlimited six-language use, with per-request limits by plan (Lite 5,000 / Standard, Pro and Lifetime 20,000). ",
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
    "收起 QQ 二维码": "Hide QQ QR code",

    /* ---------- index landing v1.20 ---------- */
    "Boss翻译助手 · 网页输入框里的跨境翻译助手": "Boss Translator · Cross-border translation assistant inside your web input boxes",
    "产品介绍": "Product",
    "核心功能": "Core features",
    "客服支持": "Support",
    "适用对象": "Who it's for",
    "方案对比": "Compare",
    "付款说明": "Payment",
    "条款与政策": "Terms & policies",
    "主导航": "Main navigation",
    "打开导航菜单": "Open navigation menu",
    "续费 / 有效期": "Renewal / validity",
    "订阅三档 / 续费": "Subscriptions / Renewal",

    /* hero */
    "Chrome / Edge 扩展 · 7 天全功能试用 · 无需注册": "Chrome / Edge extension · 7-day full-feature trial · No sign-up",
    "按一下空格，把中文写成客户的语言": "Press Space. Write to your customer in their language.",
    "Boss翻译助手是一款面向外贸、跨境电商与海外项目团队的浏览器扩展。中 ↔ 英 / 西 / 法 / 阿 / 葡 六语双向，译文直接写回 WhatsApp Web、邮箱、CRM 和后台输入框，不打断你的回复节奏。": "Boss Translator is a browser extension built for foreign-trade, cross-border e-commerce and overseas project teams. Two-way translation between Chinese and English, Spanish, French, Arabic or Portuguese — written straight back into WhatsApp Web, email, CRM and admin input boxes without breaking your reply flow.",
    "免费试用 7 天": "Start 7-day free trial",
    "查看安装与激活 →": "Install & activate →",
    "无需注册账号": "No account needed",
    "订阅不自动续费": "No auto-renewal",
    "支持 Chrome 与 Edge": "Chrome & Edge",
    "可自带 API Key": "Bring your own API key",
    "6 语双向": "6 languages, both ways",
    "英 / 西 / 法 / 阿 / 葡 ↔ 汉": "EN / ES / FR / AR / PT ↔ ZH",
    "2 万字 / 次": "20,000 chars / request",
    "标准版及以上单次上限": "Per-request limit on Standard and above",
    "7 天试用": "7-day trial",
    "到期自动降为免费版": "Moves to the free plan automatically",
    "商务正式": "Business formal",
    "语气": " tone",
    "5 秒内": "Within 5 seconds",
    "可撤销还原": " undo or restore",
    "输入框 · 双向翻译": "Input box · Two-way translation",
    "译文在上 · 原文在下": "Translation above · Original below",

    /* product overview */
    "01 · 产品介绍": "01 · Product overview",
    "把翻译放回输入框，而不是打断你的工作流": "Translation inside the input box — not another detour in your workflow",
    "外贸沟通的难点不是看不懂，而是来不及回。客户在 WhatsApp、邮件或 CRM 里发来一句询盘，你需要马上用对方的语言回复，还要保证语气得体、型号和数字不出错。": "The hard part of foreign-trade communication is rarely understanding the message — it is replying in time. When a customer sends an inquiry on WhatsApp, email or in your CRM, you need to answer in their language right away, with the right tone and without getting model numbers or figures wrong.",
    "Boss翻译助手不改变你正在使用的网站。你在任意输入框里输入中文，按一下空格，译文就会回写到同一个输入框；客户发来的外文，也可以粘贴进来按空格翻成中文。": "Boss Translator does not change the website you are using. Type Chinese in any input box and press Space — the translation is written back into the same box. You can also paste an incoming message in another language and press Space to turn it into Chinese.",
    "少切换": "Fewer switches",
    "不跳转翻译网页，不复制粘贴两次，在原来的对话框里直接完成回复。": "No jumping to a translation site and no double copy-paste — reply right inside the conversation you are already in.",
    "更可控": "More control",
    "译文在上、原文在下，发出前对照检查；5 秒内可撤销或还原。": "The translation sits above the original so you can compare before sending. Undo or restore within 5 seconds.",
    "算得清": "Clear costs",
    "订阅按字符额度明码标价，买断一次付清；没有自动续费，也没有隐藏扣款。": "Subscriptions are priced transparently by character quota; Lifetime is a one-time payment. No auto-renewal and no hidden charges.",
    "6 语": "6 languages",
    "中文与英、西、法、阿、葡双向互译，语种自动识别。": "Two-way translation between Chinese and English, Spanish, French, Arabic and Portuguese, with automatic language detection.",
    "20,000": "20,000",
    "标准版及以上单次最多 20,000 字符，长邮件也能一次处理。": "Up to 20,000 characters per request on Standard and above — long emails in one go.",
    "0 元": "¥0",
    "免费版长期可用：英语 ↔ 汉语，每天 30 次。": "Free plan stays available: English ↔ Chinese, 30 requests per day.",
    "安装即享全功能试用，到期自动降为免费版，不扣费。": "Full-feature trial from the moment you install; moves to the Free plan automatically with no charge.",
    "一枚授权码就是一份授权，装好扩展即可开始使用。": "One license code is one license — install the extension and start using it.",
    "无需注册账号，装好扩展即可开始使用。": "No account needed — install the extension and start using it.",

    /* audience */
    "02 · 适用对象": "02 · Who it's for",
    "为每天用外语谈生意的人设计": "Built for people who do business in another language every day",
    "如果你每天要在网页端回复海外客户，它比再开一个翻译网页更顺手。": "If you reply to overseas customers in the browser every day, it is far smoother than opening yet another translation tab.",
    "外贸业务员 / 跟单": "Foreign-trade sales & merchandisers",
    "回复询盘、报价、交期与单据说明，中文输入、目标语言发出，减少复制粘贴。": "Answer inquiries, share quotations, lead times and document notes: type in Chinese and send in your customer’s language with less copy-paste.",
    "跨境电商客服": "Cross-border e-commerce support",
    "在 WhatsApp Web、独立站后台和邮件里快速回复物流、退换货与产品问题。": "Reply quickly to logistics, returns and product questions on WhatsApp Web, your store admin and email.",
    "海外项目 / 售后工程师": "Overseas project & service engineers",
    "发送安装步骤、调试说明与故障排查，专业术语和型号保持原样，沟通更准确。": "Send installation steps, commissioning notes and troubleshooting guidance while keeping technical terms and model numbers intact.",
    "出海团队 / 个人用户": "Going-global teams & individuals",
    "写开发信、给海外供应商发消息、准备英文邮件，无需注册账号，装好就能用。": "Write outreach emails, message overseas suppliers and prepare English emails. No account needed — install and use.",
    "不适合谁：": "Not the right fit: ",
    "如果你主要需要整页网页翻译、手机端输入法或合同级人工审校，浏览器自带翻译、手机翻译 App 或专业人工翻译会更合适。Boss翻译助手专注桌面端的输入框商务沟通。": "If you mainly need whole-page translation, a mobile keyboard or human review for contracts, built-in browser translation, a mobile translation app or a professional translator will serve you better. Boss Translator focuses on desktop business communication inside input boxes.",

    /* features */
    "03 · 核心功能": "03 · Core features",
    "为跨境沟通打磨的六个细节": "Six details refined for cross-border communication",
    "不是把整页网页翻一遍，只翻译你准备发出去的那一段。WhatsApp Web、邮箱、CRM 后台都能用，装 Chrome / Edge 扩展即用，不改变你现有的打字习惯。": "It does not translate whole web pages — only the message you are about to send. Works in WhatsApp Web, email, CRM and more. Install the Chrome / Edge extension and keep typing the way you already do.",
    "空格即译，六语双向": "Space to translate, six languages both ways",
    "中文按空格翻成目标语言；客户发来的英语、西语、法语、阿语、葡语，粘贴后按空格译成中文，语种自动识别。": "Type Chinese and press Space to translate into your target language. Paste an incoming message in English, Spanish, French, Arabic or Portuguese and press Space for Chinese. Languages are detected automatically.",
    "译文在上，原文在下": "Translation above, original below",
    "发送前逐句对照；确认无误可点「只留译文」，5 秒内按 Ctrl+Z 或点「还原」就能恢复原文。": "Compare before sending; when it reads right, click “Translation only” to remove the original. Press Ctrl+Z or click “Restore” within 5 seconds to bring it back.",
    "商务 / 自然两种语气": "Business and natural tones",
    "正式报价、开发信切换到商务正式；熟悉客户聊天用自然日常，译文更像真人表达。": "Switch to Business formal for quotations and outreach; use Natural casual with familiar customers for a more human reply.",
    "阿语 RTL 与巴葡用法": "Arabic RTL and Brazilian Portuguese",
    "阿拉伯语自动 RTL 排版，混排不乱；葡语按巴西用法，中文仅用简体，减少二次修改。": "Arabic is laid out RTL automatically, even in mixed text. Portuguese follows Brazilian usage and Chinese is Simplified only — fewer manual fixes.",
    "任意网页输入框可用": "Works in any web input box",
    "WhatsApp Web（含 iframe 聊天框）、Gmail、Outlook、CRM、独立站后台都能工作，不改变原网站操作。": "Works in WhatsApp Web (including iframe chat boxes), Gmail, Outlook, CRM and store admin pages without changing how the site operates.",
    "额度透明，两种付费方式": "Transparent quota, two ways to pay",
    "订阅提供云端额度，不用申请 API Key；买断版一次付清，使用你自己的 DeepSeek / OpenAI / DeepL 等 Key。": "Subscriptions include cloud quota with no API key to manage; Lifetime is a one-time payment and uses your own DeepSeek / OpenAI / DeepL key.",
    "输入框内原地翻译": "In-place input translation",

    /* pricing */
    "04 · 价格方案": "04 · Pricing",
    "明码标价，先试 7 天再决定": "Transparent pricing. Try free for 7 days.",
    "三档订阅提供云端额度，买断版永久授权；所有订阅均不自动续费。人民币付款在本页自助完成，美元付款可在扩展内使用 Creem。": "Three subscription plans include cloud quota, and Lifetime is a permanent license. None of the subscriptions auto-renew. Pay in CNY on this page, or pay in USD with Creem inside the extension.",
    "美元参考价（扩展内 Creem 收款）": "USD reference prices (Creem checkout in the extension)",
    "：轻量 $1.99/月 或 $14.99/年；标准 $4.99/月 或 $39.99/年；专业 $9.99/月 或 $69.99/年；买断 1 台 $39.99、3 台 $69.99。最终美元价格与适用税费以 Creem 收银台为准。": ": Lite $1.99/month or $14.99/year; Standard $4.99/month or $39.99/year; Pro $9.99/month or $69.99/year; Lifetime $39.99 for 1 device or $69.99 for 3 devices. Final USD prices and applicable taxes are shown at Creem checkout.",

    /* comparison */
    "05 · 方案对比": "05 · Compare",
    "和其他翻译方式比，差在哪？": "How is it different from other translation options?",
    "我们不替代整页翻译或人工翻译，而是把「输入框里的商务回复」这件事做得更顺手。": "We are not replacing whole-page translation or human translators — we make business replies inside input boxes far smoother.",
    "左右滑动查看完整对比 →": "Swipe sideways to see the full comparison →",
    "能力 / 场景": "Capability / Scenario",
    "浏览器翻译 / 翻译网页": "Browser / web translation",
    "通用 AI 聊天工具": "General AI chat tools",
    "人工翻译": "Human translation",
    "核心场景": "Core use case",
    "网页输入框里的商务消息回复": "Business replies inside web input boxes",
    "整页网页、独立文本翻译": "Whole-page and standalone text translation",
    "长文写作、问答与润色": "Long-form writing, Q&A and polishing",
    "合同、标书、重要文案": "Contracts, bids and high-stakes copy",
    "使用方式": "How you use it",
    "在输入框按空格，译文原地回写": "Press Space in the input box; translation is written back in place",
    "复制到网页，或开启整页翻译": "Copy to a translation site or enable whole-page translation",
    "打开对话窗口，输入提示词": "Open a chat window and write a prompt",
    "发需求、等译员交付": "Send a brief and wait for delivery",
    "双向与语种": "Directions & languages",
    "中 ↔ 英 / 西 / 法 / 阿 / 葡，自动识别": "ZH ↔ EN / ES / FR / AR / PT, auto-detected",
    "支持语种多，通常需手动选语言": "Many languages, usually selected manually",
    "取决于模型与提示词": "Depends on model and prompt",
    "取决于译员能力": "Depends on the translator",
    "语气与本地化": "Tone & localization",
    "商务正式 / 自然日常；阿语 RTL、巴葡用法": "Business formal / Natural casual; Arabic RTL, Brazilian Portuguese",
    "以通用直译为主": "Mostly general-purpose literal translation",
    "可定制，但每次要说明要求": "Customizable, but you must specify every time",
    "质量高，需要沟通术语表": "High quality; requires sharing a glossary",
    "原文对照与撤销": "Original comparison & undo",
    "译文在上、原文在下；5 秒撤销": "Translation above, original below; 5-second undo",
    "需重新复制原文": "Original must be copied again",
    "在对话里保留，需手动复制": "Kept in the chat; manual copy needed",
    "双语对照交付": "Delivered with bilingual comparison",
    "隐私与数据": "Privacy & data",
    "不保存正文；可用订阅额度或自带 Key": "Text not stored; use subscription quota or your own key",
    "取决于各服务隐私政策": "Depends on each service’s privacy policy",
    "取决于账号与模型设置": "Depends on account and model settings",
    "通常需签署保密协议": "NDA usually required",
    "成本": "Cost",
    "免费版长期可用；订阅 ¥9.9/月起；买断 ¥299 起": "Free plan stays available; subscriptions from ¥9.9/month; Lifetime from ¥299",
    "多数免费或按月订阅": "Mostly free or monthly subscription",
    "按月订阅或按量计费": "Monthly subscription or usage-based billing",
    "按字数计费，通常最高": "Priced per word; usually the highest",
    "更适合": "Best for",
    "高频、短句、需要马上回复的商务沟通": "Frequent, short business messages that need an immediate reply",
    "阅读外文网页与资料": "Reading foreign-language pages and materials",
    "长文创作与多轮推敲": "Long-form writing and iterative refinement",
    "合同、投标、品牌文案": "Contracts, bids and brand copy",
    "四档方案能力对比": "Compare the four plans",

    /* purchase flow */
    "06 · 购买流程": "06 · How to buy",
    "两条付款路径，按你的币种选择": "Two payment paths — choose your currency",
    "人民币支持微信 / 支付宝，本页自助下单；美元通过扩展内 Creem 安全收银台付款，自动发码并激活。": "CNY payments use WeChat Pay or Alipay with self-service ordering on this page. USD payments run through Creem secure checkout inside the extension, with automatic code delivery and activation.",
    "人民币付款 · 微信 / 支付宝": "CNY payment · WeChat / Alipay",
    "国内用户推荐": "Recommended in China",
    "在本页即可完成：订阅自助下单、付款后自动出码；买断版人工核对后 24 小时内发码。": "Complete everything on this page: subscriptions are self-service with automatic code delivery after payment; Lifetime codes are issued manually within 24 hours after verification.",
    "在价格方案里选好档位，点「立即购买」，系统生成订单号与应付金额。": "Choose a plan under Pricing, click “Buy now”, and the system generates your order number and amount.",
    "扫微信或支付宝收款码付款，备注写订单号后 4 位；买断版备注「买断 1 台」或「买断 3 台」+ 微信号或邮箱。": "Scan the WeChat or Alipay QR code and put the last 4 digits of the order number in the payment note. For Lifetime, write “Lifetime 1 device” or “Lifetime 3 devices” plus your WeChat ID or email.",
    "回到弹层点「我已完成付款」并填写付款昵称；订阅核对后自动出码，买断版 24 小时内人工发码。": "Return to the dialog, click “I have paid” and enter your payment nickname. Subscription codes appear automatically after verification; Lifetime codes are issued manually within 24 hours.",
    "打开扩展「授权」页粘贴激活码；订阅选「订阅服务」，买断版在「接口」页填自己的 API Key。": "Open the extension’s License tab and paste your code. For subscriptions choose “Subscription”; for Lifetime enter your own API key under API.",
    "查看价格并购买": "View pricing & buy",
    "查看收款码": "View payment QR codes",
    "美元付款 · Creem": "USD payment · Creem",
    "海外用户推荐": "Recommended outside China",
    "在扩展内打开本地购买页，跳转 Creem 安全收银台；付款成功后 Webhook 自动发码，扩展自动检测并激活。": "Open the local purchase page in the extension and continue to Creem secure checkout. After payment, the webhook issues your code automatically and the extension detects and activates it.",
    "在 Chrome 应用商店或 Edge 安装 Boss Translator 扩展。": "Install the Boss Translator extension from the Chrome Web Store or in Edge.",
    "点击浏览器工具栏的「译」图标，进入购买页，选择月付 / 年付或买断档位。": "Click the “B” toolbar icon, open the purchase page and choose monthly, yearly or Lifetime.",
    "点「使用 Creem 支付」，在新标签页用银行卡等 Creem 支持的方式完成付款。": "Click “Pay with Creem” and complete payment in the new tab by card or another method Creem supports.",
    "回到购买页等待自动检测；订阅自动写入「订阅服务」，买断版在「接口」页填自己的 API Key。": "Return to the purchase page and wait for automatic detection. Subscriptions are saved under “Subscription”; for Lifetime enter your own API key under API.",
    "前往 Chrome 应用商店": "Open Chrome Web Store",
    "查看美元说明": "View USD payment details",
    "安装入口：": "Installation: ",
    "Chrome 应用商店搜索「Boss翻译助手」；Edge 用户用 Edge 打开同一商店页面即可安装。也可以在 GitHub Releases 下载解压版，解压后在扩展管理页开启「开发者模式」并加载已解压的扩展程序。": "Search for “Boss Translator” in the Chrome Web Store; Edge users can install from the same store page. You can also download the ZIP from GitHub Releases, unzip it, enable Developer mode on the extensions page and load it as an unpacked extension.",
    "Chrome 应用商店": "Chrome Web Store",

    /* payment */
    "07 · 付款说明": "07 · Payment",
    "人民币扫码，美元走 Creem": "Scan to pay in CNY, or pay in USD with Creem",
    "所有价格以本页和扩展收银台显示为准；订阅均不自动续费，付款后按路径发码。": "Prices shown on this page and at extension checkout prevail. Subscriptions never auto-renew, and codes are issued according to your payment path.",
    "✓ 支持微信 / 支付宝 / Creem": "✓ WeChat Pay / Alipay / Creem",
    "美元付款 · 扩展内完成": "USD payment · Completed in the extension",
    "用 Creem 安全收银台付款，自动发码并激活": "Pay through Creem secure checkout for automatic code delivery and activation",
    "海外用户或持有外币卡的用户，请在扩展内打开购买页，选择美元方案后跳转 Creem 安全收银台。Creem 作为 Merchant of Record 处理付款；Webhook 验签成功后自动发码，扩展自动检测并激活。": "If you are outside China or hold a foreign-currency card, open the purchase page inside the extension, choose a USD plan and continue to Creem secure checkout. Creem acts as Merchant of Record; once the webhook signature is verified, your code is issued automatically and the extension detects and activates it.",
    "本页不直接收取美元，也不展示美元收银台按钮；请点击浏览器工具栏的「译」图标，在扩展购买页选择「美元支付 · Creem」。": "This page does not collect USD or show a USD checkout button. Click the “B” toolbar icon in your browser and choose “USD payment · Creem” on the extension purchase page.",
    "查看美元购买步骤": "See USD purchase steps",
    "安装扩展": "Install the extension",
    "$1.99/月 · $14.99/年": "$1.99/month · $14.99/year",
    "$4.99/月 · $39.99/年": "$4.99/month · $39.99/year",
    "$9.99/月 · $69.99/年": "$9.99/month · $69.99/year",
    "买断版 1 台": "Lifetime · 1 device",
    "买断版 3 台": "Lifetime · 3 devices",
    "发票：单笔满 500 元可开电子普票，提前说明；Creem 订单由 Creem 按其规则提供收据。": "Invoice: electronic VAT invoices are available for single payments of ¥500 or more if requested in advance; Creem orders receive receipts under Creem’s rules.",
    "续费：在任意购买弹层底部点「续费 · 延长有效期」，或直接点上方 ② 自助续费，输入原订阅码选月数/年数付款，到期日自动顺延、码和设备绑定不变。": "Renewal: click “Renew · Extend validity” at the bottom of any purchase dialog, or use ② Self-service renewal above. Enter your existing subscription code, choose months or years and pay; the expiry date extends automatically and your code and device bindings stay the same.",

    /* support */
    "08 · 客服与技术支持": "08 · Support & help",
    "遇到问题，找得到人": "Real people when you need help",
    "付款、发码、激活、额度或使用问题，优先加 QQ；也可以发邮件，工作日 24 小时内回复。": "For payment, code delivery, activation, quota or usage questions, reach us on QQ first, or email us — we reply within 24 hours on business days.",
    "客服入口": "Customer support",
    "买之前想问，付款后没出码，直接找我": "Questions before buying or no code after payment? Talk to me directly.",
    "加好友时请写明订单号（形如 B261218A1B2C3D4）或你的问题，我按单核对，不漏单。": "When adding me, include your order number (e.g. B261218A1B2C3D4) or your question so I can match every order accurately.",
    "工作日 24 小时内回复；周末可能延到周一。": "Replies within 24 hours on business days; weekend messages may be answered on Monday.",
    "先自助排查，大多数问题能自己解决": "Try self-service first — most issues are easy to solve",
    "技术支持中心提供安装、激活、续费、故障排查、退款与发票说明；也可以直接发邮件并附上诊断信息。": "The help center covers installation, activation, renewal, troubleshooting, refunds and invoices. You can also email us with diagnostic details.",
    "激活与续费：订阅码、买断码、换电脑解绑。": "Activation & renewal: subscription codes, Lifetime codes and moving to a new computer.",
    "翻译不触发：空格触发、快捷键、输入框兼容性诊断。": "Translation not triggering: Space trigger, shortcuts and input-box diagnostics.",
    "额度与接口：字符额度、订阅服务连接、自备 API Key。": "Quota & API: character quota, Subscription connection and your own API key.",
    "退款与发票：申请材料、到账时间、电子普通发票。": "Refunds & invoices: what to send, timing and electronic invoices.",
    "打开技术支持中心 →": "Open help center →",
    "发送邮件": "Email us",

    /* legal */
    "09 · 条款与政策": "09 · Terms & policies",
    "规则写在前面，买得放心": "The rules up front, so you can buy with confidence",
    "以下是购买与使用前需要了解的三份文件，全部提供中英文版本。": "These are the three documents to review before buying or using the product. All are available in Chinese and English.",
    "授权范围、设备数量、使用规范、第三方支付与责任限制，以及适用法律与争议解决方式。": "License scope, device limits, acceptable use, third-party payments, liability limits, governing law and dispute resolution.",
    "查看服务条款 →": "Read Terms of Service →",
    "订阅 7 天内且当月用量不足 20% 可全额退；买断未激活 7 天内可退；同时说明申请材料与到账路径。": "Full refund within 7 days if monthly usage is under 20%; unactivated Lifetime licenses are refundable within 7 days. Also covers what to send and how refunds are paid out.",
    "查看退款政策 →": "Read Refund Policy →",
    "只处理你主动触发翻译的文本；不保存正文，不收集浏览历史，不出售数据；API Key 与授权只存本机。": "Only text you actively trigger for translation is processed. Message content is not stored, browsing history is not collected, data is never sold, and API keys and licenses stay on your device.",
    "查看隐私政策 →": "Read Privacy Policy →",

    /* FAQ */
    "10 · 常见问题": "10 · FAQ",
    "购买前，你可能还想问": "A few questions before you buy",
    "人民币和美元付款有什么区别？": "What is the difference between CNY and USD payment?",
    "人民币付款在本页用微信或支付宝扫码，订阅自助出码、买断人工发码；美元付款在扩展内通过 Creem 安全收银台支付，Webhook 验签后自动发码，扩展会自动检测并激活。两种路径对应同一套授权权益，按你方便的币种选择即可。": "CNY payments are made on this page by scanning with WeChat or Alipay; subscription codes are issued automatically and Lifetime codes manually. USD payments run through Creem secure checkout inside the extension; once the webhook signature is verified, the code is issued automatically and the extension detects and activates it. Both paths grant the same license benefits — choose whichever currency is easier for you.",
    "用 Creem 付完款，扩展多久能自动激活？": "After paying with Creem, how soon does the extension activate?",
    "付款成功后通常在数秒到几分钟内自动激活；购买页会每 4 秒检测一次，关闭后再打开也会恢复等待状态，最长等待 30 分钟。若超时仍未激活，请把 Creem 收据和订单号发给客服核对。": "Activation usually happens within seconds to a few minutes after payment. The purchase page checks every 4 seconds, and reopening it restores the pending state; it waits for up to 30 minutes. If activation still does not happen, send your Creem receipt and order number to support for verification.",
    "买断版为什么还要填 API Key？": "Why do I still need an API key with Lifetime?",
    "买断版买的是一整套功能授权，不含云端翻译额度。激活离线码后，在扩展「接口」页选择 DeepSeek / OpenAI / DeepL 等服务商并填入你自己的 API Key，翻译费用由你的 Key 承担。": "Lifetime is a permanent license for the full feature set and does not include cloud translation quota. After activating the offline code, open the API tab in the extension, choose DeepSeek / OpenAI / DeepL or another provider and enter your own API key; translation costs are billed by your key.",

    /* final CTA & footer */
    "先装好，试 7 天再决定": "Install it first. Try free for 7 days.",
    "7 天全功能试用，六语双向不限次；到期自动降为免费版，不扣费、不自动续费。需要建议时，直接加 QQ 或发邮件。": "7 days of full-feature access with unlimited six-language translation. After that you move to the Free plan automatically — no charge and no auto-renewal. Need advice? Reach us on QQ or by email.",
    "查看价格方案": "View pricing",
    "联系客服": "Contact support",
    "网页输入框里的跨境翻译助手。中 ↔ 英 / 西 / 法 / 阿 / 葡 六语双向，为外贸、跨境电商与海外项目团队设计。": "The cross-border translation assistant inside your web input boxes. Two-way translation between Chinese and English, Spanish, French, Arabic and Portuguese, designed for foreign-trade, e-commerce and overseas project teams.",
    "产品": "Product",
    "购买与支持": "Buy & support",
    "条款摘要": "Policy summary",
    "订阅三档支持自助下单、自助续费，人民币付款后自动出码；买断版为人工发码；美元付款在扩展内通过 Creem 自动发码。": "All three subscriptions support self-service ordering and renewal with automatic code delivery after CNY payment. Lifetime codes are issued manually. USD payments are issued automatically through Creem inside the extension.",

    /* v1.21 multi-page additions */
    "这个页面没有找到": "Page not found",
    "The page you requested does not exist or has moved. 页面可能已迁移或链接有误，可以从下面的入口继续。": "The page you requested does not exist or has moved. It may have been relocated or the link is incorrect — use the links below to continue.",
    "返回中文首页": "Back to Chinese home",
    "常用页面 · Popular pages": "Popular pages",
    "需要帮助 · Need help?": "Need help?",
    "直接联系客服": "Contact support",
    "隐私条款": "Privacy Policy",
    "使用指南": "Guides",
    "内容更新": "Updates",
    "首页": "Home",
    "查看核心功能 →": "View features →",
    "页脚入口": "Footer links",
    "面包屑": "Breadcrumb",
    "查看方案对比 →": "Compare options →",
    "查看付款说明 →": "Payment guide →",
    "查看购买流程 →": "How to buy →",
    "查看产品介绍 →": "Explore the product →",
    "查看价格方案 →": "View pricing →",
    "扫码加 QQ": "Scan to add on QQ",
    "添加时请备注订单号或问题，方便快速定位。": "Add your order number or question in the request so we can locate your order faster.",
    "邮件支持": "Email support",
    "发邮件，也请写清订单号": "Email us — include your order number",
    "适合发送付款截图、Chrome 版本、出错网站地址和诊断信息。工作日 24 小时内回复；周末可能延到周一。": "Best for payment screenshots, Chrome version, the site URL where the issue happened and diagnostic details. Replies within 24 hours on business days; weekends may roll over to Monday.",
    "付款与订单": "Payment & orders",
    "付款后没收到码、想查订单进度": "Paid but no code yet, or want to check order status?",
    "先在购买弹层里点一次「我已完成付款」，并填写付款用的微信昵称。": "First click “I have paid” in the purchase dialog and enter the WeChat nickname used to pay.",
    "已有订单号可直接到付款说明页查询进度或继续未完成订单。": "If you already have an order number, check its progress or resume it on the Payment page.",
    "超过 10 分钟仍未出码，请把订单号、付款截图和付款昵称发给客服。": "If no code appears after 10 minutes, send your order number, payment screenshot and payment nickname to support.",
    "去查订单状态 →": "Check order status →",
    "查看购买流程": "How to buy",
    "安装、激活与故障排查": "Installation, activation and troubleshooting",
    "空格不触发、提示翻译失败、激活码无效、换电脑解绑、API Key 配置等问题，先看技术支持页的常见问题。": "Space not triggering, translation failed, invalid license code, moving to a new computer, API Key setup — start with the FAQ on the Help page.",
    "只认准官网付款说明页的两张收款码（微信 Jason / 支付宝 杰森小书屋（**永））。客服不会发其他链接让你付款，也不会索要你的订阅码或密码。": "Only trust the two payment QR codes on the official Payment page (WeChat: Jason / Alipay: Jason’s Bookstore). Support will never send other payment links or ask for your subscription code or password.",
    "关于功能，你可能还想问": "More questions about features",
    "空格翻译会不会打断正常打字？": "Will Space translation interrupt normal typing?",
    "只有光标位于网页输入框 / 文本框、且输入框中已有文字时，按空格才会触发翻译；在网页正文上按空格不会触发。翻译完成后可撤销或还原原文。": "Translation only triggers when the cursor is inside a web input / text area that already contains text; pressing Space on normal page content does nothing. After translation you can undo or restore the original.",
    "支持哪些网站和输入框？": "Which sites and input boxes are supported?",
    "WhatsApp Web（含 iframe 聊天框）、Gmail、Outlook、CRM、独立站后台等网页输入框都可使用。不同网站结构可能影响兼容性，遇到问题可通过技术支持页反馈。": "Works in web input boxes on WhatsApp Web (including iframe chat boxes), Gmail, Outlook, CRMs and store admin panels. Site structure can affect compatibility; report any issue via the Help page.",
    "一次能翻译多长的内容？": "How much text can I translate at once?",
    "免费版单次 1,000 字符，轻量版 5,000 字符，标准版、专业版和买断版最高 20,000 字符。长文建议分段翻译。": "Free allows 1,000 characters per translation, Lite 5,000, and Standard, Pro and Lifetime up to 20,000. Split long text into sections.",
    "外贸沟通与网页翻译使用指南": "Guides for foreign-trade communication and web translation",
    "围绕 WhatsApp 回复、外贸邮件、阿语与巴葡本地化、插件安装激活的实用教程。每篇文章都会链接到对应的产品与购买页面。": "Practical guides on WhatsApp replies, foreign-trade emails, Arabic and Brazilian Portuguese localization, and installing and activating the extension. Each article links to the matching product and pricing pages.",
    "指南内容正在整理中。已发布的文章会自动出现在这里，并同步更新到 sitemap。重点主题包括：WhatsApp 外贸回复模板、报价与交期邮件表达、阿拉伯语 RTL 排版、巴西葡萄牙语用法、安装与激活教程。": "Guides are being prepared. Published articles will appear here automatically and be added to the sitemap. Planned topics include WhatsApp reply templates, quotation and lead-time emails, Arabic RTL formatting, Brazilian Portuguese usage, and installation and activation walkthroughs.",
    "独立页面导航": "Site pages",
    "按你的问题，直接进入对应页面": "Go straight to the page for your question",
    "7 个核心页面平铺在顶栏；客服入口、使用指南与政策条款放在网页下方和页脚。": "Seven core pages are laid out in the top bar; support, guides and policies live below the page and in the footer.",
    "01 · 了解产品": "01 · Product",
    "外贸沟通的难点不是看不懂，而是来不及回。译文直接写回 WhatsApp、邮件和 CRM 输入框。": "The hard part of foreign-trade chat is not understanding — it is replying in time. Translations are written straight back into WhatsApp, email and CRM inputs.",
    "02 · 核心能力": "02 · Features",
    "空格即译、译文在上原文在下、5 秒撤销、商务/自然语气、阿语 RTL、任意网页输入框可用。": "Space to translate, translation above the original, 5-second undo, formal or natural tone, Arabic RTL, and works in any web input box.",
    "03 · 价格方案": "03 · Pricing",
    "三档订阅提供云端额度，买断一次付清永久授权；所有订阅均不自动续费。": "Three subscription tiers include cloud quota; Lifetime is a one-time permanent license. No subscription renews automatically.",
    "04 · 方案对比": "04 · Compare",
    "对比浏览器翻译、通用 AI 聊天工具与人工翻译，按场景说明各自适用边界。": "Compares browser translation, general AI chat tools and human translators, explaining where each fits.",
    "05 · 购买流程": "05 · How to buy",
    "人民币微信/支付宝扫码，本页自助下单；美元在扩展内通过 Creem 安全收银台付款。": "Pay in CNY by WeChat or Alipay QR on this site, or in USD through Creem secure checkout inside the extension.",
    "06 · 付款说明": "06 · Payment",
    "微信 / 支付宝收款码、订单查询、防骗提醒，以及 Creem 自动发码与激活说明。": "WeChat / Alipay QR codes, order lookup, fraud warnings, plus Creem automatic code delivery and activation.",
    "07 · 技术支持": "07 · Help",
    "安装、激活、续费、空格不触发、输入框兼容、API Key 与退款发票说明。": "Installation, activation, renewal, Space not triggering, input compatibility, API Key, refunds and invoices.",
    "7 天全功能试用": "7-day full-feature trial",
    "Chrome / Edge 扩展「Boss翻译助手」的帮助页。先看下面的常见问题，多数情况能自己解决；解决不了再发邮件或联系客服。": "Help page for the Boss Translator Chrome / Edge extension. Check the FAQ below first — most issues can be solved on your own. If not, email us or contact support.",
    "查看安装与购买 →": "Installation & purchase →",
    "发邮件时请一并提供": "Please include when emailing",
    "扩展版本号（设置页底部）、Chrome 版本、出问题的网站地址、你输入的那段文字。有截图更快。支持邮箱：": "Extension version (bottom of Settings), Chrome version, the site URL where it happened and the text you entered. A screenshot helps. Support email:",
    "；工作日 24 小时内回复，周末可能延到周一。": "; replies within 24 hours on business days, weekends may roll over to Monday.",
    "打开客服入口": "Open support page",
    "价格：轻量版 ¥9.9 / 月、¥88 / 年；标准版 ¥29 / 月、¥288 / 年；专业版 ¥69 / 月、¥688 / 年；买断版 ¥299（1 台）/ ¥499（3 台）。年付按 10 个月计。": "Pricing: Lite ¥9.9/month or ¥88/year; Standard ¥29/month or ¥288/year; Pro ¥69/month or ¥688/year; Lifetime ¥299 (1 device) / ¥499 (3 devices). Annual billing is charged as 10 months.",
    "且当月字符用量不足 20%，可全额退款；超出按剩余天数折算，详见": "and monthly usage is under 20%, you can get a full refund; above that, refunds are prorated by remaining days — see",
    "单笔满 500 元可开电子普通发票，付款时说明即可；Creem 订单由 Creem 按其规则提供收据。": "Electronic invoices are available for single payments of ¥500 or more — just ask when paying. Creem provides receipts for Creem orders under its own rules.",
    "产品更新与内容日志": "Product updates and changelog",
    "记录 Boss翻译助手的版本更新、功能说明与重要修复，方便现有用户了解变化。": "Release notes, feature explanations and important fixes for Boss Translator, so existing users can follow what changed.",
    "当前版本：v1.20.0。已上线双路径购买（人民币扫码 + Creem 美元付款）、扩展内本地购买页与自动检测授权。后续更新日志会发布在这里。": "Current version: v1.20.0 — dual-path purchase (CNY QR + Creem USD), a local purchase page inside the extension and automatic license detection are live. Future release notes will be posted here.",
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

  function translatePunct(raw) {
    return raw.replace(/，/g, ', ').replace(/。/g, '.').replace(/；/g, '; ').replace(/：/g, ': ')
      .replace(/！/g, '! ').replace(/？/g, '? ').replace(/（/g, ' (').replace(/）/g, ') ')
      .replace(/、/g, ', ');
  }

  function translateNode(node) {
    if (node.parentElement && node.parentElement.closest && node.parentElement.closest('[data-no-i18n]')) return;
    var raw = node.nodeValue;
    if (!raw) return;
    /* 无汉字但含中文全角标点（如「（Jason）」或邮箱后单独的「。」），英文界面转成英文标点 */
    if (!hasChinese(raw)) {
      if (/[，。；：、！？（）]/.test(raw)) {
        var pmeta = textMeta.get(node);
        if (!pmeta) { pmeta = { orig: raw }; textMeta.set(node, pmeta); }
        var pnext = current === 'en' ? translatePunct(pmeta.orig) : pmeta.orig;
        if (node.nodeValue !== pnext) node.nodeValue = pnext;
        return;
      }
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
    if (el.closest && el.closest('[data-no-i18n]')) return;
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
    if (root.nodeType === 1 && root.closest && root.closest('[data-no-i18n]')) return;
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
    var isEnPath = /\/en(\/|$)/.test(location.pathname);
    var lang = isEnPath ? 'en' : ((qp === 'en' || qp === 'zh') ? qp : (saved === 'en' || saved === 'zh') ? saved : ((navigator.language || 'zh').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en'));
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