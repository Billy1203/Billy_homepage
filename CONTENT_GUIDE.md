# 内容维护指南

网站用 Jekyll 生成静态页面。日常只需编辑 Markdown 和附件。本地预览启动后，保存文件会触发重新构建，刷新浏览器即可查看。将文章和附件一起提交到内容分支，合并到 `master` 后，GitHub Pages 会自动构建并更新 [yihengxue.com](https://yihengxue.com/)。`_site/` 是构建产物，无需手工维护。

## 新增一篇文章

每篇论文、项目或足迹都放在自己的文件夹内。正文统一叫 `index.md`，图片和下载文件紧挨正文。列表、日期顺序和上一篇、下一篇链接由网站自动生成。

| 写什么 | 对应目录 | 可复制的模板 | 网站入口 |
| --- | --- | --- | --- |
| 旅行、随笔、搬迁或途中记录 | [`_plogs/`](_plogs/) | [足迹模板](_templates/plog.md) | `/plogs/` |
| 课程、研究或个人项目 | [`_projects/`](_projects/) | [项目模板](_templates/project.md) | `/projects/` |
| 已发表、已接收或在审论文 | [`_publications/`](_publications/) | [论文模板](_templates/publication.md) | `/publications/`，同时进入 CV 的论文列表 |

### 方法一 · 一条命令创建

在项目文件夹（能看到 `README.md` 的这一层）打开终端，选择一条命令。脚本只用 Python 3 标准库，运行后会打印新文件路径。

```sh
python3 scripts/new_entry.py plog bay-walk --date 2026-12-15 --title "深圳湾散步" --type essay
python3 scripts/new_entry.py project stereo-vision --title "Stereo Vision"
python3 scripts/new_entry.py publication sensor-paper --title "Tactile Sensing" --title-zh "触觉感知"
```

例如，运行第一条命令后，打开 `_plogs/2026/12-15-bay-walk/index.md`。在第二条 `---` 下直接写正文并保存，文章会自动出现在「足迹 → 随笔」中。

- `bay-walk` 是网址的短名，可以用小写英文字母、数字和连字符。同日同类文章换个短名即可。已有目录不会被覆盖。
- 省掉 `--date` 时使用运行命令当天的本地日期。只写中文或英文时都用 `--title`，单独传 `--title-zh` 也可以。两个标题都提供时会生成分开的双语正文区。
- 足迹默认归入旅行，也可传 `--type trip`（旅行）、`--type essay`（随笔）、`--type relocation`（驻留）或 `--type journey`（途中）。其他类型在生成的文件里填写细节。
- 默认下次构建就会收录文章。需要草稿时加 `--draft`，本地用 `bundle exec jekyll serve --unpublished` 查看，写好后删掉文件顶部的 `published: false`。**草稿只隐藏页面，同目录的附件依然会被 Jekyll 复制。请把未公开的稿件和附件留在本地。**

### 方法二 · 手工复制模板

例如，建立 `_plogs/2026/12-15-bay-walk/`，把足迹模板复制为该目录下的 `index.md`。用编辑器或 GitHub 的「Raw」查看模板原文。在 GitHub 网页上新建时，可将文件名直接写成 `_plogs/2026/12-15-bay-walk/index.md`。也可以直接新建文件，粘贴下面的最小示例。

```markdown
---
title: "深圳湾散步"
date: 2026-12-15
slug: 12-15-bay-walk
permalink: /:collection/:year/:title/
type: essay
excerpt: "沿着海边走了一段，正好赶上日落。"
---

从公园一路走到海边，停下来看了十分钟晚霞。
```

两行 `---` 之间是页面信息，也叫 front matter。上面的 `date` 是文章日期，`slug` 是末级文件夹的完整名字，包含月日。两者决定网址和附件位置，请保持年份、月日、短名与目录相符。保留模板的 `permalink` 这一行，Jekyll 会把它展开为 `/plogs/2026/12-15-bay-walk/`。标题可以随时改，已发布的文章请保留原网址。

模板里以 `#` 开头的行是注释。按需去掉行首的 `# `，替换示例文字。第二行分隔线之后直接写普通 Markdown，正文不用再写一级标题。小节从 `##` 开始，再用 `###` 表示下一级。当前语言下有至少三个二级或三级小节标题时，文章会自动生成目录。

## 添加图片、视频和下载

例如，给刚才的文章加一张照片和一个 PDF，目录可以这样安排。

```text
_plogs/
└── 2026/
    └── 12-15-bay-walk/
        ├── index.md
        ├── sunset.webp
        └── route.pdf
```

在同目录的 `index.md` 正文中写入以下两行。建议附件名称用小写英文和连字符，图片描述说明画面内容。

```markdown
![落日映在深圳湾海面上](sunset.webp)

[下载路线图](route.pdf)
```

有多幅图时可以在文章目录中建 `images/`，用 `![海湾](images/bay.webp)` 引用。需要可放大图片、图注、嵌入视频或可展开的 PDF 预览时可以复用站点组件。按需复制单条示例，把文件名和文案替换为自己的内容。

```liquid
{% include content-figure.html src="sunset.webp" alt="落日下的海湾" caption_en="Shenzhen Bay at sunset." caption_zh="夕阳下的深圳湾。" %}

{% include content-media.html kind="video" src="demo.mp4" %}

{% include content-media.html kind="pdf" src="route.pdf" title_en="Route map" title_zh="路线图" open_href="route.pdf" open_label_en="Open PDF" open_label_zh="打开 PDF" %}
```

**旧文章保留原网址。** 旧论文可能使用 `/publication/` 或 `/publications/`，原项目有些以 `.html` 结尾，早期足迹的日期也在同一段网址中。请保留这些文章写明的 `permalink` 以及对 [`files/`](files/) 和 [`images/pics/`](images/pics/) 的引用。给旧文新增同目录附件时，用文件实际输出的路径。例如放在 `_plogs/2025/08-28-Shenzhen_10th/view.webp` 的图，应写成 `![深圳]({{ '/plogs/2025/08-28-Shenzhen_10th/view.webp' | relative_url }})`。新模板不需要这一步。

## 文章字段与分类

### 足迹

在 `type` 填一项分类代码。筛选按钮和文章标签共用 [`_data/plog_types.yml`](_data/plog_types.yml)，无需再手写图标或 `type_zh`。旧文章的完整分类名称仍然有效。如果要新增分类，在数据文件中复制一组配置，设置唯一的 `key`、英文名 `en` 和中文名 `zh`，再把新文章的 `type` 设为该 `key`。`aliases` 用来兼容以前写过的分类名称。

| 代码 | 用途 |
| --- | --- |
| `trip` | 旅行与游记 |
| `essay` | 随笔和回忆 |
| `relocation` | 搬迁与驻留 |
| `journey` | 途中见闻 |

`location` 填地点，`venue` 可填场合或活动。两者都可省略。文章列表按日期从新到旧排列，同一天的文章按目录名倒序排列。

### 项目

`type` 描述项目性质，例如「毕业设计」。`venue` 可写实验室、学校或团队。可选的 `icon` 决定列表图标，`boat` 是船，`table-tennis` 是球拍，`vision` 是视觉识别。正文可以先写结果，再写解决的问题、个人贡献、方法和演示。

### 论文

- 已发表或已接收时填写真实的会议或期刊名称 `venue`，删除审稿状态字段。期刊名暂缺时可以省略。
- 审稿中的文章填写 `status: "Under review"` 和 `status_zh: "审稿中"`，没有正文时可以留空。状态字段优先决定分组。不要写空字符串充当状态。
- `citation` 是完整引用，作者顺序按原文保留。列表将第一个「空格 + 左括号」之前的部分显示为作者，所以建议使用 `Author, A., Author, B. (2026). Title. Venue.` 的格式。
- `paperurl` 是论文列表和详情页都能打开的原文网址。请填完整的 HTTPS 地址或以 `/` 开头的站内路径，如 `/publications/2026/12-15-paper-name/paper.pdf`。正文里的下载链接仍可以用 `[PDF](paper.pdf)`。幻灯片链接可填在 `slidesurl`。没有公开链接时省略相应字段。

## 单语和双语

单语文章在 `title`、`excerpt` 和正文中直接写中文或英文，两种界面都能阅读。用一两句纯文字写 `excerpt` 可以控制列表摘要，避免文章开头的图片、代码或格式进入列表。

双语文章把英文标题和简介写在 `title`、`excerpt`，中文写在 `title_zh`、`excerpt_zh`。场合和地点也可补充 `venue_zh`、`location_zh`。正文各自放进一个语言区块，内部仍然使用 Markdown。两种语言共用的图片和视频放在区块外即可。

```html
<div class="lang-en" markdown="1">

## On the waterfront

The last ferry left at sunset.

</div>

<div class="lang-zh" markdown="1">

## 海边

日落时，最后一班渡轮离开了码头。

</div>
```

短文案也可以直接用 `{% include i18n-text.html en="About Me" zh="关于我" %}`。顶部语言开关始终停留在同一网址。请在两种语言下检查文章标题、列表摘要、图注和链接。

## 预览与发布前检查

首次启动参见 [README](README.md)。在根目录运行 `bundle exec jekyll serve --host 127.0.0.1`，打开 [本地预览](http://127.0.0.1:4000/)，从对应列表进入新文章。检查筛选、正文、图片和下载，再切换手机宽度与日夜模式。内页右上角的 `Aa` 可以调整正文字体、字号和行距。

发布前可运行下列命令检查构建产物和本地链接。

```sh
bundle exec jekyll build
python3 scripts/check_site.py _site
```

如果文章没有出现，先确认 `index.md` 的第一行是 `---`、日期正确且没有 `published: false`。如果只有附件打不开，核对目录和 `slug` 的大小写、年份以及图片文件是否已一起提交。修改 `_config.yml` 后需要重启预览服务器。

## 其他内容入口

| 要更新的内容 | 文件 |
| --- | --- |
| 首页标题、简介、场景标签和猫的回应 | [`_pages/home.md`](_pages/home.md) |
| 个人介绍与教育概览 | [`_pages/about.md`](_pages/about.md) |
| 关于页动态 | [`_data/news.yml`](_data/news.yml) |
| CV、经历、教育、技能及简历文档链接 | [`_pages/cv.md`](_pages/cv.md) |
| 论文、项目、足迹的列表页面 | [论文](_pages/publications.md)、[项目](_pages/projects.md)、[足迹](_pages/footprints.md) |
| 世界时钟、场景入口 | [`_data/desk.yml`](_data/desk.yml) |
| 音乐清单、播放器文字和音乐署名 | [`_data/music.yml`](_data/music.yml)、[`_pages/music.md`](_pages/music.md) |
| 导航 | [`_data/navigation.yml`](_data/navigation.yml) |
| 姓名、身份、头像、联系方式、社交链接 | [`_config.yml`](_config.yml) |

CV 顶部的英文和中文简历按钮指向 Google Drive，访问权限由 Google Drive 决定。以后若改用本地简历，可将 PDF 放入 `files/`，再把对应按钮链接改为 `{{ '/files/resume.pdf' | relative_url }}`。请保留已有章节的 `id` 和历史下载链接。

## 更新「关于」页动态

打开 [`_data/news.yml`](_data/news.yml)，复制一条已有记录，保留字段名和缩进。下面以网站已有的 IROS 动态为例，新增时请换成自己的实际信息。

```yaml
- date: "2025-06"
  kind: paper
  tag: "Paper"
  tag_zh: "论文"
  en: "One paper accepted to IROS 2025 as an oral presentation."
  zh: "一篇论文被 IROS 2025 接收，并获口头报告机会。"
  url: /publication/2025-06-22-IROS
```

- `date` 用引号包住年月，按 `YYYY-MM` 填写。页面自动按月份倒序展示，最近两条直接显示，其余收入「更早动态」。
- `kind` 用于选择样式，可沿用 `paper`、`degree`、`move`、`role`、`offer` 或 `pivot`。`tag` 是显示的标签，`en` 是内容。只写一种语言时，直接在 `tag` 和 `en` 填实际文字，双语时在 `tag_zh` 和 `zh` 补上中文。
- `url` 可选。链接到本站文章时填写浏览器里的公开路径，别填源文件名。保存后在 `/about/` 检查日期、链接和两种语言的显示。

## 世界时钟与书桌交互

首页默认显示深圳。点开时钟后选择伦敦或纽约，时钟和窗景会一起切换。也可以用 ↑、↓ 逐项移动，Home、End 跳到首尾，Enter 确认，Esc 收起。浏览器用 `studio-city` 记住城市。日夜由台灯和导航栏的主题按钮控制，切换城市会保留当前主题。

- `_data/desk.yml` 的 `clocks` 记录城市名称和时区。保留深圳在首位。`key` 是城市标识，用于匹配图标、窗景文件和浏览器保存的选择。`city` 和 `city_zh` 分别是英文名和中文名。`timezone` 填 IANA 时区名，例如 `Europe/London`，浏览器会自动处理夏令时。
- `routes` 为五个书桌入口指定实际路径。修改链接时同步检查 `_data/navigation.yml` 和 `scripts/check_site.py`。
- `_pages/home.md` 中的 `desk.cat_says` 是小猫的双语回应，最后一条会临时切换到 `secret_role`。
- 横版日夜插画 `images/studio-day.webp` 和 `images/studio-night.webp` 为 1672 × 941，竖版 `images/studio-portrait.webp` 和 `images/studio-portrait-night.webp` 为 941 × 1672。同一构图的日夜版本应保持人物、猫、灯和书桌的位置一致。
- 深圳窗景已画在书桌插画里。`assets/js/city-view.js` 为伦敦和纽约加载 `images/cities/` 里的窗景图。每座城市的横竖屏共用一组 2172 × 724 的日夜图片，例如 `london-day.webp` 和 `london-night.webp`。替换时检查两种方向下的地标是否清晰，窗景边缘是否盖住桌上物件。
- 要微调地标的位置，修改 `_sass/_city-view.scss`。窗景的可见范围由 `images/cities/window.svg`（横版）和 `images/cities/window-portrait.svg`（竖版）限定。
- 日景保留书桌原画的天空和云层。`images/cities/london-skyline.svg` 和 `images/cities/new-york-skyline.svg` 按窗景图的坐标勾出高出云层的地标。若替换日景图，需对应调整轮廓，同时检查竖屏的天空颜色。
- `_sass/_studio.scss` 中的 `.studio-map` 按原图比例缩放，物件的点击区域以这张图为基准。较高的窗口会借用竖版上方的天空和树梢。更换插画后，拖动窗口检查横屏、方形和竖屏的天空衔接、按钮位置和点击范围。
- `assets/js/studio-effects.js` 读取被点击物件的实际位置来放大画面。横竖版物件的点击范围位于 `_sass/_studio.scss` 和 `_sass/_studio-effects.scss`。手机上的快捷入口与物件共用链接。
- 相机背屏的照片在 `_includes/studio-camera.html`。书里的论文和配图在 `_includes/studio-effects.html`，替换时请让两者对应同一篇论文。更换书桌插画后，记得一并检查 `_sass/_studio-coffee.scss` 中杯子后方的桌面取样位置。
- 点击杯子后，移动鼠标或用手指划过可擦掉咖啡渍，也能用「擦干净」或 Esc 复位。转场过程中按 Esc 可以取消跳转。系统开启减少动态效果时，五个入口直接打开相应页面。

## 替换音乐

三首原创演示曲均为 48 秒，分别采用轻柔 Lo-fi、安静合成键盘和氛围电子风格。音频通过程序合成。MP3 与生成源码保存在 `assets/audio/`，采用本仓库 MIT 许可证，来源说明见 `/music/`。

替换音乐时请完成以下四步。

1. 将允许用于网站的真实音频放入 `assets/audio/`。
2. 修改 `_data/music.yml`，为每首填写 `title`、`title_zh`、`artist`、`artist_zh`、`src`、`style`、`style_zh`、`source`。可填写 `description` 和 `description_zh` 为音乐页添加双语介绍，省略时显示曲风。`cover` 可留空。`src` 与 `cover` 使用站点根路径，如 `/assets/audio/my-track.mp3`。
3. 在 `_pages/music.md` 的中英文正文中写明新素材的真实来源、许可证和必要署名。如果引入第三方音乐，删除或修正“均为原创”的说明。
4. 启动本地预览后，分别检查播放、暂停、上一首、下一首、音量及失败提示。每首播放一次，初次打开网页不会自动播放。

需要重新生成现有演示音频时，参见 [`assets/audio/README.md`](assets/audio/README.md)。Python / NumPy / ffmpeg 仅用于音频创作，正常构建与播放不依赖它们。

## 实现文件与构建输出

首页结构在 `_layouts/studio.html`，全屏和交互提示样式在 `_sass/_studio.scss`，书桌交互在 `assets/js/desk.js`。原有个人介绍位于 `_pages/about.md`，使用与其余内容页一致的阅读布局。播放器结构、行为、样式分别在 `_includes/desk-player.html`、`assets/js/desk-player.js`、`_sass/_desk-player.scss`。内容页排版和阅读设置见 `_sass/_article.scss`、`_sass/_preferences.scss` 和 `assets/js/font-preview.js`。

启动与构建命令参见 [README](README.md)。修改 Markdown、模板和样式后，本地服务器通常会自动重新生成对应页面。`_site/`、`vendor/bundle/`、`node_modules/` 都是生成或安装目录，不能作为内容维护入口。
