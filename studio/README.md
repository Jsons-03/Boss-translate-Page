# 云端文章编辑台（SEO Studio）

入口：**https://boss-translator.online/studio/**

在任意电脑上打开该网址即可写作、预览、上传正文图片并发布到 GitHub，无需安装本地工具。

## 登录

1. 打开 GitHub Fine-grained Personal Access Token 创建页：<https://github.com/settings/personal-access-tokens/new>
2. Repository access 只选择 `Jsons-03/Boss-translate-Page`。
3. Repository permissions 中把 **Contents** 设为 **Read and write**，其余保持默认。
4. 生成 Token 后粘贴到编辑台登录框。Token 默认只保存在当前浏览器标签会话（sessionStorage）；勾选「记住」才写入 localStorage，不会写入仓库或发送给第三方。

## 发布

- 文章源为 Markdown（`content/guides/*.md`、`content/updates/*.md`），发布时会同时生成文章 HTML、指南/更新列表页与 `sitemap.xml`，一次提交、一次部署。
- 图片保存在 `images/uploads/`，支持 PNG / JPG / WEBP / GIF，单张 ≤ 5MB。
- `/studio/` 已设置 `noindex,nofollow` 并在 `robots.txt` 中禁止抓取，不参与 SEO 收录。
