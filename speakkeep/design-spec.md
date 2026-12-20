# SpeakKeep 官网 · 最终设计 Spec

## 项目

SpeakKeep 产品介绍与推广网站，目标是促成 App Store 下载，同时建立品牌词和高意图功能词的可索引内容。

## 已选方向

方向一 **Transcript Paper**：

- 白底、非对称四栏、真实产品截图拼贴。
- 用细线、时间戳和页边节奏暗示“声音正在变成一页可编辑的笔记”。
- 产品界面始终是主角，文案负责解释录音之后的工作流。
- 选择依据记录在 `direction-approved.md`。

## 页面架构

- `index.html`：简体中文主页。
- `en/index.html`：英文主页。
- `support/index.html`：中英双语支持页面。
- `privacy/index.html`：中英双语隐私政策。
- `robots.txt` 与 `sitemap.xml`：搜索引擎入口。

## 核心信息

1. 说出口的内容会变成可搜索、可编辑、可翻译的文字。
2. 七种录音模式适配不同现场。
3. 续录、替换、修剪、合并让录音继续可整理。
4. 设备端处理、无账号、无广告、无开发者服务器。
5. iPhone、iPad、Mac 原生支持，可选私有 iCloud 同步。
6. 免费下载，可选一次性买断。

## SEO

- 中英文独立 URL。
- canonical、hreflang 与 x-default。
- 独立 title、description、Open Graph、Twitter Card。
- `WebSite`、`SoftwareApplication`、`FAQPage` JSON-LD。
- 描述性图片 alt、明确 H1/H2 层级、FAQ 内容与结构化数据一致。
- `sitemap.xml` 包含主页、英文主页、支持和隐私页。

## 视觉约束

- 正文不小于 14px，移动端正文 16px。
- 可点击元素不小于 44×44px。
- 全站不加载外部字体、样式、脚本或图片。
- 所有图片保持原始宽高比，不允许通过固定高度拉宽或压扁。
- 所有页面资源位于 `speakkeep/` 内。

## 事实来源

- 产品文案与功能：`product-facts.md`
- 品牌资产：`brand-spec.md`
- 当前 App Store 版本与链接：iTunes Lookup API，Bundle ID `com.speakkeep.app`

