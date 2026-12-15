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
  <p>{% include i18n-text.html
    en="Multi-sensor fusion helped us track unmanned boats (<em>Ocean Engineering</em>). We also studied how to recognize textures by touch (<em>Nature Communications</em>) and measure pressure (<em>ACS Nano</em>). My work on synthesizing new views of driving scenes was accepted at IROS."
    zh="我的研究包括用多传感器跟踪无人艇（<em>Ocean Engineering</em>）、通过触觉辨识纹理（<em>Nature Communications</em>），以及测量压力（<em>ACS Nano</em>）。我参与的大规模驾驶场景新视角合成工作也被 IROS 接收。"
  %}</p>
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

<section
  class="about-news"
  aria-label="News timeline"
  data-i18n-aria-label-en="News timeline"
  data-i18n-aria-label-zh="动态时间线">
  <div class="about-news__list" role="list">
    <article class="about-news__item about-news__item--move" data-news-card role="listitem">
      <div class="about-news__pin" aria-hidden="true"></div>
      <div class="about-news__bubble">
        <div class="about-news__meta">
          <span class="about-news__date">2025-09</span>
          <span class="about-news__tag">{% include i18n-text.html en="Role" zh="新角色" %}</span>
        </div>
        <p class="about-news__text">{% include i18n-text.html
          en="Joined Jabbr as an AI Algorithm Engineer."
          zh="加入 Jabbr，担任 AI 算法工程师。"
        %}</p>
      </div>
    </article>

    <article class="about-news__item about-news__item--paper" data-news-card role="listitem">
      <div class="about-news__pin" aria-hidden="true"></div>
      <div class="about-news__bubble">
        <div class="about-news__meta">
          <span class="about-news__date">2025-06</span>
          <span class="about-news__tag">{% include i18n-text.html en="Paper" zh="论文" %}</span>
        </div>
        <p class="about-news__text">{% include i18n-text.html
          en="One paper accepted to IROS 2025 as an oral presentation."
          zh="一篇论文被 IROS 2025 接收，并获 oral presentation。"
        %}</p>
      </div>
    </article>
  </div>

  <details class="about-news__archive">
    <summary class="about-news__archive-summary">
      {% include i18n-text.html en="More updates" zh="更多动态" %}
    </summary>
    <div class="about-news__list about-news__list--archive" role="list">
    <article class="about-news__item about-news__item--pivot" data-news-card role="listitem">
      <div class="about-news__pin" aria-hidden="true"></div>
      <div class="about-news__bubble">
        <div class="about-news__meta">
          <span class="about-news__date">2025-04</span>
          <span class="about-news__tag">{% include i18n-text.html en="Pivot" zh="调整" %}</span>
        </div>
        <p class="about-news__text">{% include i18n-text.html
          en="Overseas PhD enrollment plans changed because of research-background review constraints."
          zh="由于研究背景审查相关限制，海外 PhD 入学计划发生调整。"
        %}</p>
      </div>
    </article>

    <article class="about-news__item about-news__item--offer" data-news-card role="listitem">
      <div class="about-news__pin" aria-hidden="true"></div>
      <div class="about-news__bubble">
        <div class="about-news__meta">
          <span class="about-news__date">2025-03</span>
          <span class="about-news__tag">{% include i18n-text.html en="Offers" zh="Offer" %}</span>
        </div>
        <p class="about-news__text">{% include i18n-text.html
          en="Received multiple fully funded PhD offers in robotics."
          zh="获得多个机器人方向全额资助 PhD offer。"
        %}</p>
      </div>
    </article>

    <article class="about-news__item about-news__item--move" data-news-card role="listitem">
      <div class="about-news__pin" aria-hidden="true"></div>
      <div class="about-news__bubble">
        <div class="about-news__meta">
          <span class="about-news__date">2024-12</span>
          <span class="about-news__tag">{% include i18n-text.html en="Role" zh="新职位" %}</span>
        </div>
        <p class="about-news__text">{% include i18n-text.html
          en="Joined OMOway and worked on V-SLAM, visual localization, odometry,
          and map building for its first product."
          zh="加入 OMOway，参与首款产品的 V-SLAM、视觉定位、里程计与地图构建。"
        %}</p>
      </div>
    </article>

    <article class="about-news__item about-news__item--pivot" data-news-card role="listitem">
      <div class="about-news__pin" aria-hidden="true"></div>
      <div class="about-news__bubble">
        <div class="about-news__meta">
          <span class="about-news__date">2024-11</span>
          <span class="about-news__tag">{% include i18n-text.html en="Update" zh="进展" %}</span>
        </div>
        <p class="about-news__text">{% include i18n-text.html
          en="PhD enrollment did not proceed because of ATAS review issues."
          zh="由于 ATAS 审查问题，PhD 入学未能继续推进。"
        %}</p>
      </div>
    </article>

    <article class="about-news__item about-news__item--paper" data-news-card role="listitem">
      <div class="about-news__pin" aria-hidden="true"></div>
      <div class="about-news__bubble">
        <div class="about-news__meta">
          <span class="about-news__date">2024-05</span>
          <span class="about-news__tag">{% include i18n-text.html en="Paper" zh="论文" %}</span>
        </div>
        <p class="about-news__text">{% include i18n-text.html
          en="One paper accepted by Ocean Engineering."
          zh="一篇论文被 Ocean Engineering 接收。"
        %}</p>
      </div>
    </article>

    <article class="about-news__item about-news__item--offer" data-news-card role="listitem">
      <div class="about-news__pin" aria-hidden="true"></div>
      <div class="about-news__bubble">
        <div class="about-news__meta">
          <span class="about-news__date">2024-04</span>
          <span class="about-news__tag">{% include i18n-text.html en="Offers" zh="Offer" %}</span>
        </div>
        <p class="about-news__text">{% include i18n-text.html
          en="Received multiple fully funded PhD offers in robotics, spanning manipulation,
          arm control, tactile perception, and imitation learning."
          zh="获得多个机器人方向全额资助 PhD offer，
          涉及操作、机械臂控制、触觉感知和模仿学习。"
        %}</p>
      </div>
    </article>

    <article class="about-news__item about-news__item--role" data-news-card role="listitem">
      <div class="about-news__pin" aria-hidden="true"></div>
      <div class="about-news__bubble">
        <div class="about-news__meta">
          <span class="about-news__date">2024-03</span>
          <span class="about-news__tag">{% include i18n-text.html en="Role" zh="新职位" %}</span>
        </div>
        <p class="about-news__text">{% include i18n-text.html
          en="Returned to Shenzhen and joined Boundary AI to work on VSLAM systems."
          zh="回到深圳，加入 Boundary AI 从事 VSLAM 系统研发。"
        %}</p>
      </div>
    </article>

    <article class="about-news__item about-news__item--degree" data-news-card role="listitem">
      <div class="about-news__pin" aria-hidden="true"></div>
      <div class="about-news__bubble">
        <div class="about-news__meta">
          <span class="about-news__date">2024-02</span>
          <span class="about-news__tag">{% include i18n-text.html en="Degree" zh="学位" %}</span>
        </div>
        <p class="about-news__text">{% include i18n-text.html
          en="Graduated with M.Res. Distinction and received the Best Overall Master Student award,
          ranked 1st among 80+ students."
          zh="以 Distinction 完成 M.Res. 学位，并获得 Best Overall Master Student，
          80 余名学生中排名第 1。"
        %}</p>
      </div>
    </article>

    <article class="about-news__item about-news__item--paper" data-news-card role="listitem">
      <div class="about-news__pin" aria-hidden="true"></div>
      <div class="about-news__bubble">
        <div class="about-news__meta">
          <span class="about-news__date">2023-11</span>
          <span class="about-news__tag">{% include i18n-text.html en="Paper" zh="论文" %}</span>
        </div>
        <p class="about-news__text">{% include i18n-text.html
          en="One paper accepted by Nature Communications."
          zh="一篇论文被 Nature Communications 接收。"
        %}</p>
      </div>
    </article>
    </div>
  </details>
</section>

<div class="visitor-stats">
  <a class="visitor-counter-shell" href="https://s01.flagcounter.com/more/ylM7/" target="_blank" rel="noopener" aria-label="{{ page.desk.visitor_label.en }}" data-i18n-aria-label-en="{{ page.desk.visitor_label.en }}" data-i18n-aria-label-zh="{{ page.desk.visitor_label.zh }}">
    <img
      class="visitor-counter js-theme-image" alt=""
      src="https://s01.flagcounter.com/count2/ylM7/bg_F7F1E6/txt_23313D/border_D8CBB7/columns_4/maxflags_8/viewers_0/labels_0/pageviews_0/"
      data-light-src="https://s01.flagcounter.com/count2/ylM7/bg_F7F1E6/txt_23313D/border_D8CBB7/columns_4/maxflags_8/viewers_0/labels_0/pageviews_0/"
      data-dark-src="https://s01.flagcounter.com/count2/ylM7/bg_1B2430/txt_EFE7DB/border_3A4A59/columns_4/maxflags_8/viewers_0/labels_0/pageviews_0/"
      loading="lazy"
      decoding="async">
  </a>
</div>
