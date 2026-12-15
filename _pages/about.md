---
permalink: /about/
layout: page-content
title: "About Billy"
title_zh: "关于 Billy"
author_profile: true
show_page_title: false
watermark_label: "About Billy"
watermark_label_zh: "关于 Billy"
content_width: wide
desk:
  visitor_label: {en: "Open visitor country details", zh: "查看访客国家统计"}
redirect_from:
  - /about.html
---
<section class="about-section about-section--intro">
  <h1 class="page__title">{% include i18n-text.html en="About me" zh="关于我" %}</h1>
  <p class="about-lead">{% include i18n-text.html
    en="I’m Billy, a perception engineer in Shenzhen. I build systems that help robots see, feel, and find their way."
    zh="我是薛毅恒，也叫 Billy，在深圳做机器人感知。我做的系统让机器人能看清周围、感知触碰，也能确定自己的位置。"
  %}</p>
  <p>{% include i18n-text.html
    en="My background is in computer science and pattern recognition. I’ve worked on tactile sensors, visual SLAM, and large-scale image synthesis for autonomous driving."
    zh="我学的是计算机科学和模式识别，做过触觉传感器、视觉 SLAM，也为自动驾驶场景开发过大规模图像合成系统。"
  %}</p>
  <nav class="about-links" aria-label="More about Billy" data-i18n-aria-label-en="More about Billy" data-i18n-aria-label-zh="了解更多">
    <a href="{{ '/cv/' | relative_url }}">{% include i18n-text.html en="View CV" zh="查看履历" %} <span aria-hidden="true">→</span></a>
    <a href="{{ '/publications/' | relative_url }}">{% include i18n-text.html en="Publications" zh="论文" %} <span aria-hidden="true">→</span></a>
    <a href="{{ '/projects/' | relative_url }}">{% include i18n-text.html en="Projects" zh="项目" %} <span aria-hidden="true">→</span></a>
  </nav>

  <div
    class="about-glance__stats"
    aria-label="Profile snapshot"
    data-i18n-aria-label-en="Profile snapshot"
    data-i18n-aria-label-zh="个人概览">
    <article class="about-stat">
      <div class="about-stat__head">
        <span class="about-stat__value">MRes</span>
        <div class="about-stat__logos about-stat__logos--dual" aria-hidden="true">
          <img class="about-stat__logo" src="../images/UoL.webp" alt="" loading="lazy" decoding="async">
          <img class="about-stat__logo" src="../images/ZJU.webp" alt="" loading="lazy" decoding="async">
        </div>
      </div>
      <span class="about-stat__label">UoL x ZJU</span>
      <span class="about-stat__meta">{% include i18n-text.html
        en="Pattern Recognition and Intelligent Systems, Distinction, Best Overall Award"
        zh="模式识别与智能系统，以 Distinction 学位毕业，获得 Best Overall Award"
      %}</span>
    </article>
    <article class="about-stat">
      <div class="about-stat__head">
        <span class="about-stat__value">BEng</span>
        <div class="about-stat__logos" aria-hidden="true">
          <img class="about-stat__logo" src="../images/SUSTech.webp" alt="" loading="lazy" decoding="async">
        </div>
      </div>
      <span class="about-stat__label">SUSTech</span>
      <span class="about-stat__meta">{% include i18n-text.html
        en="Computer Science and Technology, capstone ranked 2nd in the College of Engineering"
        zh="计算机科学与技术，获得工学院综合设计项目第 2 名"
      %}</span>
    </article>
    <article class="about-stat">
      <div class="about-stat__head">
        <span class="about-stat__value">{% include i18n-text.html en="Industry" zh="产业经历" %}</span>
      </div>
      <span class="about-stat__label">Jabbr · OMOway · Boundary AI</span>
      <span class="about-stat__meta">{% include i18n-text.html
        en="AI algorithms, V-SLAM, and product-facing perception engineering in startups"
        zh="AI 算法、V-SLAM 与面向产品的感知工程实践"
      %}</span>
    </article>
  </div>

  <h2>{% include i18n-text.html en="Research and practice" zh="研究与实践" %}</h2>
  <p>
    <span class="lang-en">I worked on <a href="{{ '/publications/2024-09-04-OE' | relative_url }}">tracking unmanned boats</a> with cameras, LiDAR, GPS and an IMU. In tactile sensing, we investigated how to <a href="{{ '/publication/2023-11-14-NC' | relative_url }}">distinguish textile textures</a> with a single fingertip sensor and how to <a href="{{ '/publication/2022-03-02-ACSNano' | relative_url }}">measure pressure up to 485 kPa</a>. Our work on <a href="{{ '/publication/2025-06-22-IROS' | relative_url }}">novel view synthesis for driving scenes</a> was accepted for an oral presentation at IROS 2025.</span>
    <span class="lang-zh">在水面跟踪任务中，我们融合相机、激光雷达、GPS 和 IMU 的数据，<a href="{{ '/publications/2024-09-04-OE' | relative_url }}">让无人艇持续跟踪目标</a>。在触觉感知方面，我们研究了如何用单个指尖传感器<a href="{{ '/publication/2023-11-14-NC' | relative_url }}">辨别织物纹理</a>，以及如何让柔性传感器<a href="{{ '/publication/2022-03-02-ACSNano' | relative_url }}">在高达 485 kPa 的压力下保持线性响应</a>。我们关于<a href="{{ '/publication/2025-06-22-IROS' | relative_url }}">驾驶场景新视角合成</a>的工作被 IROS 2025 接收，并入选口头报告。</span>
  </p>
  <p>{% include i18n-text.html
    en="As an AI industry analyst, I got to know more than 100 startups. Those conversations still shape how I judge which research ideas are ready to use in a product."
    zh="做 AI 产业分析师时，我接触了 100 多家创业公司。如今判断一项研究是否适合用在产品里，我仍会想起当时的交流。"
  %}</p>
  <p>{% include i18n-text.html
    en="I’ve also made illustrations, videos, and presentations for several of my projects. Away from the lab, I share my <a href='https://unsplash.com/@billyxue'>photography on Unsplash</a>."
    zh="除了写算法、做实验，我还为多个项目制作插图、视频和演示材料。工作之余，我会把自己的<a href='https://unsplash.com/@billyxue'>摄影作品放在 Unsplash 上</a>。"
  %}</p>
  <p>{% include i18n-text.html
    en="I’m interested in how perception affects a robot’s decisions. I welcome conversations and collaborations in robotics, machine learning, computer vision, and embodied intelligence."
    zh="我关心感知如何影响机器人的决策。欢迎就机器人、机器学习、计算机视觉与具身智能交流合作。"
  %}</p>
</section>

<h2>{% include i18n-text.html en="News" zh="动态" %}</h2>

{% assign updates = site.data.news | sort: 'date' | reverse %}
<section class="about-news" aria-label="News timeline" data-i18n-aria-label-en="News timeline" data-i18n-aria-label-zh="动态时间线">
  <div class="about-news__list" role="list">
    {% for item in updates limit:2 %}{% include news-item.html %}{% endfor %}
  </div>
  {% if updates.size > 2 %}
    <details class="about-news__archive">
      <summary class="about-news__archive-summary">
        {% include i18n-text.html en="Earlier updates" zh="更早动态" %} ({{ updates.size | minus: 2 }})
      </summary>
      <div class="about-news__list about-news__list--archive" role="list">
        {% for item in updates offset:2 %}{% include news-item.html %}{% endfor %}
      </div>
    </details>
  {% endif %}
</section>

<div class="visitor-stats">
  <a class="visitor-counter-shell" href="https://s01.flagcounter.com/more/ylM7/" target="_blank" rel="noopener" aria-label="{{ page.desk.visitor_label.en }}" data-i18n-aria-label-en="{{ page.desk.visitor_label.en }}" data-i18n-aria-label-zh="{{ page.desk.visitor_label.zh }}">
    <span class="visitor-label">{% include i18n-text.html en="Visitor countries ↗" zh="访客地区统计 ↗" %}</span>
    <img
      class="visitor-counter js-theme-image" alt=""
      src="https://s01.flagcounter.com/count2/ylM7/bg_F7F1E6/txt_23313D/border_D8CBB7/columns_4/maxflags_8/viewers_0/labels_0/pageviews_0/"
      data-light-src="https://s01.flagcounter.com/count2/ylM7/bg_F7F1E6/txt_23313D/border_D8CBB7/columns_4/maxflags_8/viewers_0/labels_0/pageviews_0/"
      data-dark-src="https://s01.flagcounter.com/count2/ylM7/bg_1B2430/txt_EFE7DB/border_3A4A59/columns_4/maxflags_8/viewers_0/labels_0/pageviews_0/"
      loading="lazy"
      decoding="async">
  </a>
</div>
