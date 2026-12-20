# SpeakKeep · Brand Spec

> 采集日期：2026-12-06
> 资产来源：SpeakKeep 本机仓库中的正式 App Icon 与 1.5.8 商店截图
> 资产完整度：完整

## 核心资产

### App Icon

- 主版本：`assets/app-icon.png`，1024×1024，PNG，无透明。
- 来源：`App/Resources/Assets.xcassets/AppIcon.appiconset/AppIcon-1024.png`
- 使用：页首品牌标识、页尾品牌标识、下载区域。
- 禁止：拉伸、改色、加描边、裁掉主体、叠加效果。

### UI 截图

- 中文 iPhone 笔记首页：`assets/images/zh-iphone-notes.png`
- 中文 iPhone 录音模式：`assets/images/zh-iphone-modes.png`
- 中文 iPhone 音频详情：`assets/images/zh-iphone-detail.png`
- 中文 iPhone 双语翻译：`assets/images/zh-iphone-translation.png`
- 英文 iPhone 对应页面：`assets/images/en-iphone-*.png`
- 中文 iPad：`assets/images/zh-ipad-notes.png`
- 英文 iPad：`assets/images/en-ipad-notes.png`
- 中文 Mac：`assets/images/zh-mac-notes.png`
- 英文 Mac：`assets/images/en-mac-notes.png`

截图均来自产品团队提供的 `Screenshots/`，已复制到本项目目录，页面不得引用项目外路径。

## 色彩

- `--brand-blue`: `#377df1`
  - 来源：App Icon 主色。
  - 使用：主按钮、链接、关键状态。
- `--system-blue`: `#0a84ff`
  - 来源：App UI 系统强调色。
  - 使用：需要贴近产品界面时的强调。
- `--ink`: `#101114`
  - 来源：深色产品界面的近黑与正文高对比需求。
- `--paper`: `#f7f8fb`
  - 来源：截图中的留白、浅灰层级和网页阅读背景。
- `--mist`: `#e8ebf2`
  - 来源：截图面板、控件底色与轻分隔。

允许为三个方向分别推导辅助色，但品牌蓝必须作为下载动作或核心信号色持续出现。

## 字体

- Display：`Avenir Next`, `PingFang SC`, `Hiragino Sans GB`
- Body：`PingFang SC`, `Hiragino Sans GB`, `Microsoft YaHei`
- Latin fallback：`SF Pro Display`, `Helvetica Neue`, `Arial`
- 不加载外部字体文件，确保站点离线可打开，并符合“项目目录自包含”要求。

## 气质关键词

- 清晰
- 私密
- 可靠
- 轻快
- 原生 Apple 生态

## 视觉禁区

- 不编造用户评价、评分或使用数据。
- 不使用 emoji 作为功能图标。
- 不把隐私讲成抽象口号；必须落到设备端处理、无账号、无广告、无开发者服务器。
- 不使用与产品截图真实色系冲突的紫粉渐变。
- 不把买断专属能力描述为所有用户默认可用。

