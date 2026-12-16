# Billy Homepage

薛毅恒（Billy）的个人网站，基于 **Jekyll / Academic Pages / Liquid / SCSS / 原生 JavaScript**。首页是一幅可交互的书桌插画。点开时钟，可以在深圳、伦敦和纽约之间切换，查看当地时间和窗外风景。点台灯切换日景与夜景。点击左上角的像素头像可以从内页回到首页，已在首页时不会刷新页面。

点击人物、显示器、书或相机直接进入个人介绍、履历、项目、论文和足迹。手机竖屏使用独立构图，既能点画里的物件，也能用上方的快捷入口。论文、项目和足迹各有独立的 Markdown 目录，网站自动更新列表和文章前后导航。

## 写一篇新文章

在仓库根目录运行一条命令即可创建文章。下面的例子会生成 `_plogs/2026/12-15-bay-walk/index.md`。

```sh
python3 scripts/new_entry.py plog bay-walk --date 2026-12-15 --title "深圳湾散步" --type essay
```

打开命令打印出的 `index.md`，在第二条 `---` 下写正文。把图片放在同一个文件夹，正文中用 `![海边的晚霞](sunset.webp)` 引用。只写中文或英文都可以。要生成双语正文区域，同时传入 `--title "A Walk by the Bay" --title-zh "深圳湾散步"`。

| 新增内容 | 命令中的类型 | 手工复制的模板 | 文章目录 |
| --- | --- | --- | --- |
| 足迹 | `plog` | [足迹模板](_templates/plog.md) | [`_plogs/`](_plogs/) |
| 项目 | `project` | [项目模板](_templates/project.md) | [`_projects/`](_projects/) |
| 论文 | `publication` | [论文模板](_templates/publication.md) | [`_publications/`](_publications/) |

足迹的 `--type` 支持 `trip`（旅行）、`essay`（随笔）、`relocation`（驻留）和 `journey`（途中），默认是 `trip`。项目和论文不需要此参数。

文章默认在下次构建时收录，脚本不会自动推送。使用 `--draft` 可以隐藏草稿页面，附件仍可能公开。手工新建、论文状态、分类、媒体和发布步骤见[内容维护指南](CONTENT_GUIDE.md)。

## 本地启动

安装 Ruby、Bundler 与系统编译工具，然后在仓库根目录运行以下命令。

```sh
bundle config set --local path vendor/bundle
bundle install
bundle exec jekyll serve --livereload --host 127.0.0.1
```

打开 [http://127.0.0.1:4000](http://127.0.0.1:4000)。修改 `_config.yml` 后重启服务器。内容、模板与样式修改会自动重新构建。保留 `Gemfile.lock`，不要通过删除锁文件处理安装错误。

运行以下命令生成静态网站，检查本地链接、文章创建、首页交互和音乐播放器。

```sh
bundle exec jekyll build
python3 scripts/check_site.py _site
python3 tests/test_new_entry.py
node tests/desk.test.cjs
node tests/music-player.test.cjs
```

产物在 `_site/`，可继续使用原有 GitHub Pages 发布方式。`scripts/check_site.py` 使用 Python 3 标准库，是构建产物检查。浏览器中的动画、键盘、主题、语言和音频仍需实际交互检查。

可选的浏览器测试使用 Python Playwright 和 Chromium。构建后运行 `python3 tests/reading-browser.py _site`，可以检查中英文阅读设置、列表搜索、筛选、返回位置、文章目录和履历导航。预览启动后运行 `python3 tests/studio-browser.py http://127.0.0.1:4000/`，检查三座城市的日夜与横竖屏组合、时钟键盘操作、首页头像、物件点击范围、打翻咖啡、翻转相机、页面跳转和减少动效模式。

普通内容和场景编辑不需要 npm。只有修改原模板的合并脚本源文件时才需运行下面的命令。

```sh
npm ci
npm run build:js
```

## 更新内容

详细说明见 [CONTENT_GUIDE.md](CONTENT_GUIDE.md)。下表列出常用入口。

| 内容 | 源文件 |
| --- | --- |
| 首页按钮、问候语与中英文场景文案 | [`_pages/home.md`](_pages/home.md) 的 `desk` front matter |
| 个人介绍与教育概览 | [`_pages/about.md`](_pages/about.md)，访问 `/about/` |
| 关于页动态 | [`_data/news.yml`](_data/news.yml) |
| CV / 论文 / 项目 / 足迹 | [`_pages/cv.md`](_pages/cv.md)、[`_publications/`](_publications/)、[`_projects/`](_projects/)、[`_plogs/`](_plogs/) |
| 城市时区与书桌入口 | [`_data/desk.yml`](_data/desk.yml) |
| 曲名、作者、音频、可选封面 | [`_data/music.yml`](_data/music.yml) |
| 播放器中英文文案与音乐署名 | [`_pages/music.md`](_pages/music.md) |
| 个人信息、联系方式、头像 | [`_config.yml`](_config.yml) |
| 主导航 | [`_data/navigation.yml`](_data/navigation.yml) |

英文为默认语言。顶部 `EN / 中` 或 `中 / EN` 按钮切换语言。文章可以只写一种语言，也可以在同一文件里维护英文和中文。内页的 `Aa` 可调整正文字体、字号及行距。城市、主题、语言和阅读偏好保存在浏览器本地。

首页 `/` 与个人介绍 `/about/` 独立。`/about.html` 兼容跳转到个人介绍。保留入口 `/cv/`、`/publications/`、`/projects/`、`/plogs/`，以及已有论文、项目和足迹的详情路径。`/footprint/`、`/footprints/` 指向 `/plogs/`。CV 顶部仍使用原有 Google Drive 英文与中文简历链接。仓库没有本地 CV PDF。

播放器内置三首由程序合成的原创演示曲，每首 **48 秒**。MP3、源码和来源说明见 [`assets/audio/README.md`](assets/audio/README.md)。替换第三方音乐时，需更新 `/music/` 中的真实来源与许可署名。

## 主要实现

- 互动首页使用 `_pages/home.md`、`_layouts/studio.html` 和 `_sass/_studio.scss`。`images/studio-*.webp` 提供深圳书桌的日夜和横竖屏构图。`assets/js/city-view.js` 管理城市选择和 `images/cities/` 中的伦敦、纽约窗景。`assets/js/desk.js` 更新时间并控制台灯和猫。咖啡和五个入口的转场由 `assets/js/studio-effects.js` 控制。标题使用本地 Pixelify Sans，许可见 `assets/fonts/PixelifySans/OFL.txt`。
- 个人介绍在 `_pages/about.md`。关闭 JavaScript 仍可使用导航和插画中的页面链接。
- 内容布局见 `_layouts/page-content.html`、`_layouts/section-list.html`、`_layouts/travel-log-entry.html`。
- 阅读排版与显示偏好见 `_sass/_article.scss`、`_sass/_preferences.scss`、`assets/js/font-preview.js`。
- 音乐播放器见 `_includes/desk-player.html`、`assets/js/desk-player.js`、`_sass/_desk-player.scss`。
- 新文章的 PDF、视频和配图放在文章目录，历史下载保存在 `files/`。可用 `_includes/content-media.html` 与 `_includes/content-figure.html` 嵌入媒体。

## License and upstream credits

Based on [Academic Pages](https://academicpages.github.io/), a GitHub Pages template for academic websites. Academic Pages was forked, then detached, by [Stuart Geiger](https://github.com/staeiou) from the [Minimal Mistakes Jekyll Theme](https://mmistakes.github.io/minimal-mistakes/), © 2016 Michael Rose, and subsequently maintained by [Robert Zupko](https://github.com/rjzupkoii) and contributors.

The original MIT license and copyright notice remain in [LICENSE](LICENSE). Upstream template questions and contributions belong in the [Academic Pages repository](https://github.com/academicpages/academicpages.github.io). Personal content and linked third-party material retain their respective ownership and terms.
