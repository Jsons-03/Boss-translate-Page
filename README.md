# Boss-translate-Page

「Boss翻译助手」浏览器扩展的产品说明页与隐私政策页，纯静态、无依赖、无外链资源，可直接用 GitHub Pages 托管。

## 云端 SEO 文章编辑台（任意电脑）

- 入口：**https://boss-translator.online/studio/**
- 登录：GitHub Fine-grained Token（仅需 Jsons-03/Boss-translate-Page 的 Contents 读写权限），Token 只保存在当前浏览器，不写入仓库。
- 功能：新建/编辑文章、实时预览、SEO 检查、上传正文图片、发布后自动生成文章页、列表页和 sitemap.xml。
- 本电脑也可双击桌面「Boss翻译助手-写文章」或项目目录里的 SEO文章发布入口.url。

## 页面

| 文件 | 用途 | 上线后地址 |
| --- | --- | --- |
| `index.html` | 购买与激活说明（档位、流程、付款、常见问题） | `https://boss-translator.online/` |
| `privacy.html` | 隐私政策（Chrome 应用商店「隐私政策」字段要求） | `https://boss-translator.online/privacy.html` |
| `support.html` | 技术支持、激活续费、故障排查与联系方式 | `https://boss-translator.online/support.html` |
| `terms.html` | 服务条款（中英文） | `https://boss-translator.online/terms.html` |
| `refund.html` | 退款政策（中英文） | `https://boss-translator.online/refund.html` |

## 需要你替换的三处占位

1. **微信二维码**：把收款码图片命名为 `qr-wechat.png` 放进 `images/` 目录，再把 `index.html` 里
   `<div class="qr">…</div>` 整块换成 `<img src="images/qr-wechat.png" alt="微信二维码" style="width:220px;height:220px;border-radius:12px">`。
2. **联系邮箱**：两页里的 `support@boss-translator.online` 全部换成你的真实邮箱。
3. **价格**：`index.html` 的「档位与额度」表下方有一句「价格按档位与时长单独报价」，如果要公开明码标价，直接在那张表里加一列「价格」填数字。

## 本地预览

双击 `index.html` 即可，或在该目录执行：

```powershell
python -m http.server 8080      # 然后浏览器打开 http://localhost:8080
```

## 部署

仓库 Settings → Pages → Source 选 `Deploy from a branch` → 分支 `main`、目录 `/ (root)` → Save。1–2 分钟后生效。

## 注意

- 本仓库必须**公开**（私有仓库开 Pages 需付费）。
- 页面内不要放 API Key、私钥、签发台账等任何机密。
- 本站不含在线支付，付款与发码均为人工完成，符合 Chrome 应用商店对站外付费的披露要求。
- 页面已加 CSP（`<meta http-equiv="Content-Security-Policy">`）与防 iframe 套壳脚本 `frame-guard.js`；新增外部脚本、样式或接口域名时需同步更新 CSP，否则会被浏览器拦截。