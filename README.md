# Billy Homepage

薛毅恒（Billy）的个人网站，基于 **Jekyll / Academic Pages / Liquid / SCSS / 原生 JavaScript**。首页是一幅可交互的深圳湾书桌插画。点击人物、显示器、书或相机直接进入个人介绍、履历、项目、论文和足迹。手机竖屏使用独立构图，既能点画里的物件，也能用上方的快捷入口。CV、论文、项目和足迹仍由现有 Markdown 集合生成独立页面，无需数据库或前端路由服务器。

## 本地启动

安装 Ruby、Bundler 与系统编译工具，然后在仓库根目录运行：

```sh
bundle config set --local path vendor/bundle
bundle install
bundle exec jekyll serve --livereload --host 127.0.0.1
```

打开 [http://127.0.0.1:4000](http://127.0.0.1:4000)。修改 `_config.yml` 后重启服务器；内容、模板与样式修改会自动重新构建。保留 `Gemfile.lock`，不要通过删除锁文件处理安装错误。

生成静态网站并检查本地链接、核心配置、原有论文与简历资源：

```sh
bundle exec jekyll build
python3 scripts/check_site.py _site
node tests/desk.test.cjs
node tests/music-player.test.cjs
```

产物在 `_site/`，可继续使用原有 GitHub Pages 发布方式。`scripts/check_site.py` 使用 Python 3 标准库，是构建产物检查；浏览器中的动画、键盘、主题、语言和音频仍需实际交互检查。

可选的浏览器测试使用 Python Playwright 和 Chromium。预览启动后运行 `python3 tests/studio-browser.py http://127.0.0.1:4000/`，检查窗口缩放、点击范围、打翻咖啡、翻转相机、跳转、返回和减少动效模式。

普通内容和场景编辑不需要 npm。只有修改原模板的合并脚本源文件时才需要：

```sh
npm ci
npm run build:js
```

## 更新内容

详细说明见 [CONTENT_GUIDE.md](CONTENT_GUIDE.md)。常用入口：

| 内容 | 源文件 |
| --- | --- |
| 首页按钮、问候语与中英文场景文案 | [`_pages/home.md`](_pages/home.md) 的 `desk` front matter |
| 原有个人介绍、教育概览与动态 | [`_pages/about.md`](_pages/about.md)，访问 `/about/` |
| CV / 论文 / 项目 / 足迹 | [`_pages/cv.md`](_pages/cv.md)、[`_publications/`](_publications/)、[`_projects/`](_projects/)、[`_plogs/`](_plogs/) |
| 城市时区与书桌入口 | [`_data/desk.yml`](_data/desk.yml) |
| 曲名、作者、音频、可选封面 | [`_data/music.yml`](_data/music.yml) |
| 播放器中英文文案与音乐署名 | [`_pages/music.md`](_pages/music.md) |
| 个人信息、联系方式、头像 | [`_config.yml`](_config.yml) |
| 主导航 | [`_data/navigation.yml`](_data/navigation.yml) |

英文为默认语言；顶部 `EN / 中` 或 `中 / EN` 按钮切换语言。同一文件内维护中英文内容；足迹使用明确的双语摘要和正文区块。正文支持 Markdown，也沿用现有 HTML / Liquid 排版片段。主题和语言偏好由浏览器本地保存。

首页 `/` 与个人介绍 `/about/` 独立；`/about.html` 兼容跳转到个人介绍。保留入口 `/cv/`、`/publications/`、`/projects/`、`/plogs/`，以及已有论文、项目和足迹的详情路径。`/footprint/`、`/footprints/` 指向 `/plogs/`。CV 顶部仍使用原有 Google Drive 英文与中文简历链接；仓库没有本地 CV PDF。

默认三首音乐是为本站合成的 **48 秒原创演示曲**，不是 Billy 的录音或第三方歌曲。真实 MP3、源码和来源说明见 [`assets/audio/README.md`](assets/audio/README.md)；替换第三方音乐时，需更新 `/music/` 中的真实来源与许可署名。

## 主要实现

- 互动首页使用 `_pages/home.md`、`_layouts/studio.html` 和 `_sass/_studio.scss`。`images/studio-*.webp` 分别提供日景、夜景和两种竖屏构图。时钟、台灯和猫由 `assets/js/desk.js` 控制。咖啡和五个入口的转场由 `assets/js/studio-effects.js` 控制。标题使用本地 Pixelify Sans，许可见 `assets/fonts/PixelifySans/OFL.txt`。
- 个人介绍在 `_pages/about.md`。关闭 JavaScript 仍可使用导航和插画中的页面链接。
- 内容布局：`_layouts/page-content.html`、`_layouts/section-list.html`、`_layouts/travel-log-entry.html`。
- 全站主题与阅读样式：`_sass/_theme.scss`、`_sass/_reading.scss`。
- 音乐播放器：`_includes/desk-player.html`、`assets/js/desk-player.js`、`_sass/_desk-player.scss`。
- PDF、视频及配图：`files/`，通过 `_includes/content-media.html` 与 `_includes/content-figure.html` 复用。

## License and upstream credits

Based on [Academic Pages](https://academicpages.github.io/), a GitHub Pages template for academic websites. Academic Pages was forked, then detached, by [Stuart Geiger](https://github.com/staeiou) from the [Minimal Mistakes Jekyll Theme](https://mmistakes.github.io/minimal-mistakes/), © 2016 Michael Rose, and subsequently maintained by [Robert Zupko](https://github.com/rjzupkoii) and contributors.

The original MIT license and copyright notice remain in [LICENSE](LICENSE). Upstream template questions and contributions belong in the [Academic Pages repository](https://github.com/academicpages/academicpages.github.io). Personal content and linked third-party material retain their respective ownership and terms.
