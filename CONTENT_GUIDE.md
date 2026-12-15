# 内容维护指南

网站继续使用 Jekyll / Liquid / Markdown；不需要后台或数据库。修改源文件后，Jekyll 会生成各页面的独立 HTML。不要直接修改 `_site/`。

## 修改入口

| 要更新的内容 | 文件 |
| --- | --- |
| 原有个人介绍、教育概览与动态 | [`_pages/about.md`](_pages/about.md)，访问 `/about/` |
| 首页问候语、按钮与物件标签 | [`_pages/home.md`](_pages/home.md) 的 `desk` front matter |
| CV、经历、教育、技能、简历文档链接 | [`_pages/cv.md`](_pages/cv.md) |
| 论文列表标题与说明 | [`_pages/publications.md`](_pages/publications.md) |
| 每篇论文的标题、摘要、引用、资源 | [`_publications/`](_publications/) |
| 项目列表与详情 | [`_pages/projects.md`](_pages/projects.md)、[`_projects/`](_projects/) |
| 足迹列表与旅行、随笔等正文 | [`_pages/footprints.md`](_pages/footprints.md)、[`_plogs/`](_plogs/) |
| 世界时钟、场景入口 | [`_data/desk.yml`](_data/desk.yml) |
| 音乐清单 | [`_data/music.yml`](_data/music.yml) |
| 播放器中英文文字、音乐来源说明 | [`_pages/music.md`](_pages/music.md) |
| 导航 | [`_data/navigation.yml`](_data/navigation.yml) |
| 姓名、身份、头像、联系方式、社交链接 | [`_config.yml`](_config.yml) |
| PDF、视频、论文配图 | [`files/`](files/) |

## 中英文与 Markdown

每份内容的英文与中文放在同一个 Markdown 文件中。顶部 `EN / 中`（英文模式）或 `中 / EN`（中文模式）按钮切换语言，并保持当前页面和主题。标题通常对应 `title` / `title_zh`，简介对应 `intro` / `intro_zh` 或 `excerpt` / `excerpt_zh`；修改时同时更新两种语言。已有页面的 HTML/Liquid 负责排版，可以保留其结构，只修改文本。

首页使用 2D 书桌插画和直接链接。`_pages/home.md` 的 `desk` 中每条文字使用 `en` / `zh`：

```yaml
greeting:
  en: "Hi, I’m Billy!"
  zh: "你好，我是 Billy！"
labels:
  about:
    en: "About me"
    zh: "关于我"
```

新增长段落可以采用现有音乐说明页使用的 Markdown 模式：

```html
<div class="lang-en" markdown="1">
## Section title

Write regular Markdown here, including **emphasis**, lists, and [links](https://example.com).
</div>

<div class="lang-zh" markdown="1">
## 章节标题

这里可以使用普通 Markdown，包括 **强调**、列表和[链接](https://example.com)。
</div>
```

已有短文案也使用共享 include；对应文本仍在 Markdown 源文件内：

```liquid
{% include i18n-text.html en="About Me" zh="关于我" %}
```

不要删除已有的 `permalink`、章节 `id` 或真实资源链接。语言切换使用同一 URL，不需要复制出 `/en/` 和 `/zh/` 页面。

## CV 与简历文件

`_pages/cv.md` 的 Education、Experience、Skills、Publications 分区保留现有中英文内容。顶部姓名与身份取自 `_config.yml`，简介和按钮名称来自 CV 的 front matter。

当前仓库没有本地 CV PDF；顶部两个按钮保留原有 Google Drive 英文、中文简历预览链接。它们是外部文档，访问权限由 Google Drive 决定。若以后提供本地 PDF，可将文件放入 `files/`，再将对应按钮改为 `{{ '/files/resume.pdf' | relative_url }}`。不要将学位论文 PDF 当作 CV。

## 增加论文

在 `_publications/` 新建 Markdown 文件。只填写确实存在的信息；下例中的名称和 URL 需要替换成真实值：

```yaml
---
title: "Paper Title"
title_zh: "论文标题"
permalink: /publication/2026-01-01-paper
excerpt: "One-sentence summary."
excerpt_zh: "一句中文简介。"
date: 2026-01-01
venue: "Journal / Conference"
venue_zh: "期刊 / 会议"
paperurl: "https://example.com/real-paper"
citation: "Author, A., Author, B. (2026). Paper title. Journal."
---
```

正文使用上面的双语 Markdown 结构。列表自动按日期倒序生成，并保留作者顺序。现有作者信息来自 `citation` 中年份之前的部分，遵循 `Authors. (YYYY). ...` 的格式。没有作者资料时不生成作者行；没有 `paperurl` 时不显示“阅读论文”链接。

审稿中的论文省略 `venue` 和不存在的 `paperurl`，改用：

```yaml
status: "Under review"
status_zh: "审稿中"
```

不要同时填写已发表的 `venue` 和审稿中 `status`，否则该条目会进入两个列表。保留旧条目的 `permalink`：原项目同时存在 `/publication/...` 与 `/publications/...` 两种详情路径。

论文和项目可以复用现有媒体组件：

```liquid
{% include content-figure.html src="/files/example-figure.jpg" alt="Figure description" caption_en="English caption." caption_zh="中文说明。" %}

{% include content-media.html kind="video" src="/files/example-video.mp4" %}

{% include content-media.html kind="pdf" src="/files/example-paper.pdf" title_en="Paper PDF" title_zh="论文 PDF" open_href="/files/example-paper.pdf" open_label_en="Open PDF" open_label_zh="打开 PDF" %}
```

## 增加项目或足迹

项目放入 `_projects/`，沿用现有 `title`、`title_zh`、`permalink`、`type`、`type_zh`、`date`、`venue`、`venue_zh`、`excerpt`、`excerpt_zh` 字段。无需写 `collection`；Jekyll 会根据目录识别集合。

足迹放入 `_plogs/`，使用 `YYYY-MM-DD-name.md` 文件名，记录真实的旅行、随笔、驻留与途中经历。可参考现有条目：

```yaml
---
title: "Bangkok"
title_zh: "曼谷"
type: "Trip ✈️"
type_zh: "旅行 ✈️"
venue: "Dragon Boat Festival"
venue_zh: "端午假期"
location: "Bangkok, Thailand"
location_zh: "泰国曼谷"
excerpt: "A short Bangkok getaway during the Dragon Boat Festival."
excerpt_zh: "端午期间一次短暂的曼谷出走。"
---
```

现有筛选分类为 `Trip ✈️` / `Essay ✍️` / `Relocation 🏠` / `Journey ☀️`。沿用这些 `type` 值可直接进入对应筛选项。每篇足迹都应明确填写 `excerpt` 和 `excerpt_zh`，正文分别放入 `lang-en` 和 `lang-zh` 的 Markdown 区块，避免列表自动摘要混入两种语言。足迹主路径仍为 `/plogs/`；`/footprint/` 和 `/footprints/` 是兼容入口，不会启用访客定位。

## 世界时钟与书桌交互

- `_data/desk.yml` 的 `clocks` 以第一个城市作为首页显示时间，点开可查看其他城市。使用 IANA 时区名，浏览器会自动处理夏令时。
- `routes` 为五个书桌入口指定实际路径。修改链接时同步检查 `_data/navigation.yml` 和 `scripts/check_site.py`。
- `_pages/home.md` 中的 `desk.cat_says` 是小猫的双语回应，最后一条会临时切换到 `secret_role`。台灯与导航栏共用日夜偏好。
- 横版日夜插画 `images/studio-day.webp` 和 `images/studio-night.webp` 为 1672 × 941，竖版 `images/studio-portrait.webp` 和 `images/studio-portrait-night.webp` 为 941 × 1672。同一构图的日夜版本应保持人物、猫、灯和书桌的位置一致。
- `_sass/_studio.scss` 中的 `.studio-map` 按原图比例缩放，物件的点击区域以这张图为基准。较高的窗口会借用竖版上方的天空和树梢。更换插画后，拖动窗口检查横屏、方形和竖屏的天空衔接、按钮位置和点击范围。
- `assets/js/studio-effects.js` 读取被点击物件的实际位置来放大画面。横竖版物件的点击范围位于 `_sass/_studio.scss` 和 `_sass/_studio-effects.scss`。手机上的快捷入口与物件共用链接。
- 相机背屏的照片在 `_includes/studio-camera.html`。书里的论文和配图在 `_includes/studio-effects.html`，替换时请让两者对应同一篇论文。更换书桌插画后，记得一并检查 `_sass/_studio-coffee.scss` 中杯子后方的桌面取样位置。
- 点击杯子后，移动鼠标或用手指划过可擦掉咖啡渍，也能用「擦干净」或 Esc 复位。转场过程中按 Esc 可以取消跳转。系统开启减少动态效果时，五个入口直接打开相应页面。

## 替换音乐

默认三首是为本站演示编写、合成的原创器乐，每首 48 秒：轻柔 Lo-fi、安静合成键盘、氛围电子。它们不是 Billy 本人的录音，也不是下载的第三方商业歌曲；实际 MP3 与生成源码在 `assets/audio/`，来源说明在 `/music/`，采用本仓库 MIT 许可证。

替换方法：

1. 将允许用于网站的真实音频放入 `assets/audio/`。
2. 修改 `_data/music.yml`，为每首填写 `title`、`title_zh`、`artist`、`artist_zh`、`src`、`style`、`style_zh`、`source`；`cover` 可留空。`src` 与 `cover` 使用站点根路径，如 `/assets/audio/my-track.mp3`。
3. 在 `_pages/music.md` 的中英文正文中写明新素材的真实来源、许可证和必要署名；不再全部使用原创曲时，删除或修正“均为原创”的说明。
4. 启动本地预览后，分别检查播放、暂停、上一首、下一首、音量及失败提示。每首播放一次，初次打开网页不会自动播放。

需要重新生成现有演示音频时，参见 [`assets/audio/README.md`](assets/audio/README.md)。Python / NumPy / ffmpeg 仅用于音频创作；正常构建与播放不依赖它们。

## 实现文件与构建输出

首页结构在 `_layouts/studio.html`，全屏和交互提示样式在 `_sass/_studio.scss`，书桌交互在 `assets/js/desk.js`。原有个人介绍位于 `_pages/about.md`，使用与其余内容页一致的阅读布局。播放器结构、行为、样式分别在 `_includes/desk-player.html`、`assets/js/desk-player.js`、`_sass/_desk-player.scss`。内容页排版在 `_sass/_reading.scss`，基础主题在 `_sass/_theme.scss`。

启动与构建命令参见 [README](README.md)。修改 `_config.yml` 后重启 Jekyll；修改 Markdown、模板和样式通常由本地服务器自动重新生成。`_site/`、`vendor/bundle/`、`node_modules/` 都是生成或安装目录，不能作为内容维护入口。
