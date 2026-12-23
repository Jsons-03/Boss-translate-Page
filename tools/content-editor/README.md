# 内容编辑台（文章发布）

本地可视化编辑器 + Markdown 内容源 + 静态页生成器。不需要数据库或外部服务。

## 启动编辑器

### Windows 快速启动

双击桌面快捷方式 **「Boss翻译助手-写文章」**，会自动在后台启动编辑台并打开 `http://127.0.0.1:8788`；如果编辑台已经在运行，则直接打开页面。

也可以双击 `site/启动文章编辑台.cmd`。需要关闭后台服务时双击 `site/停止文章编辑台.cmd`。

### 手动启动

在官网仓库根目录（`site/`）执行：

```bash
node tools/content-editor/server.js
```

浏览器打开 `http://127.0.0.1:8788`。

- 左侧列出已有文章；点击「新建文章」开始撰写。
- 右侧实时预览 Markdown 并给出 SEO 检查项（标题/描述长度、Slug、日期、H2、正文长度、语言一致性）。
- 三个发布按钮：
  - **保存并构建**：写入 `content/guides|updates/*.md`，生成文章页、列表页和 `sitemap.xml`，不提交 Git。
  - **保存并提交 Git**：同上，并 `git commit`（`content: publish ...`），不推送。
  - **发布并推送**：保存、构建、提交后 `git push origin main`，GitHub Pages 自动部署。

英文文章会保存为 `<slug>.en.md`，输出到 `/en/guides/<slug>.html`（或 `/en/updates/`）；中英文同 slug 会自动互相生成 `hreflang` 并在 sitemap 中配对。

## 命令行构建 / 校验

```bash
node tools/content-editor/generate.js          # 生成文章页、列表、sitemap
node tools/content-editor/generate.js --check  # 校验已生成结果是否与内容源一致（CI 用）
```

CI 工作流 `.github/workflows/content-check.yml` 会在 push / PR 时运行 `--check`，防止只改了 Markdown 忘记重新生成。

## 内容格式

文件位于：

- `content/guides/*.md` — 使用指南（`guides/<slug>.html`）
- `content/updates/*.md` — 内容更新（`updates/<slug>.html`）

Front Matter 示例：

```markdown
---
title: 文章标题
slug: whatsapp-foreign-trade-replies
description: 用于搜索结果和列表卡片的一两句摘要。
date: 2026-12-22
lang: zh
type: guide
tags: ["WhatsApp", "外贸邮件"]
---

## 小标题

正文支持 **粗体**、`行内代码`、列表、引用、代码块、表格、链接与图片。
```

支持的 Markdown：`##` / `###` 标题、段落、有序/无序列表、引用、围栏代码块、表格、图片、链接、粗体、斜体、行内代码。生成器会转义 HTML，链接只允许 `http(s)`、`mailto`、站内绝对/相对路径，避免注入。

## 说明

- `site.css` 提供 `.prose`、`.article-card` 等样式；文章页使用站点头尾和绝对路径资源（`/site.css`、`/i18n.js`、`/site.js`），可在任意目录深度访问。
- 构建会清理没有对应 Markdown 的旧文章 HTML，并始终重写列表页和 `sitemap.xml`。
- 没有 Markdown 文章时不显示动态文章列表，不生成示例/演示文章。