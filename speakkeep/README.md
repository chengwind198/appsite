# SpeakKeep Website

SpeakKeep 的中英文产品官网、支持页与隐私政策。

## 页面

- 中文主页：`index.html`
- English home: `en/index.html`
- 支持：`support/index.html`
- 隐私：`privacy/index.html`

## 资源

- 样式：`assets/site.css`
- App 图标与屏幕截图：`assets/`
- 社交分享图：`assets/social-card-zh.png`、`assets/social-card-en.png`
- 最终页面截图：`assets/promo/`

页面不依赖 CDN、外部字体或外链静态资源；唯一的业务外链是 App Store 下载页和 GitHub Issues 反馈入口。

## SEO

- 中英文页面均有独立 canonical 与 hreflang。
- 主页包含 `SoftwareApplication`、`WebSite` 和 `FAQPage` 结构化数据。
- `robots.txt` 与 `sitemap.xml` 位于本目录。

## 本地预览

直接打开 `index.html`，或在仓库根目录运行：

```bash
python3 -m http.server 8000
```

然后访问 `http://localhost:8000/speakkeep/`。
