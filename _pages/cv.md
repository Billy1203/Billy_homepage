---
layout: page-content
title: "CV"
title_zh: "履历"
permalink: /cv/
author_profile: true
show_page_title: true
watermark_label: "Resume"
watermark_label_zh: "履历"
content_width: wide
redirect_from:
  - /resume
intro: "Robotics perception, computer vision, multi-sensor fusion, V-SLAM, and applied machine learning."
intro_zh: "机器人感知、计算机视觉、多传感器融合、V-SLAM 与应用机器学习。"
resume_label: "Open résumé · English"
resume_label_zh: "查看简历 · 英文"
resume_zh_label: "Open résumé · Chinese"
resume_zh_label_zh: "查看简历 · 中文"
---

<header class="cv-introduction">
  <h2 class="cv-print-name">{% include i18n-text.html en=site.author.name zh=site.author.name_zh %}</h2>
  <p>{% include i18n-text.html en=page.intro zh=page.intro_zh %}</p>
</header>

<div class="cv-actions" aria-label="Resume documents" data-i18n-aria-label-en="Resume documents" data-i18n-aria-label-zh="简历文档">
  <a class="btn btn--primary" href="https://drive.google.com/file/d/1tV_HWoPmH-wsyAeUMnmPxYyeKQkzrKXr/preview" target="_blank" rel="noopener">{% include i18n-text.html en=page.resume_label zh=page.resume_label_zh %}</a>
  <a class="btn btn--inverse" href="https://drive.google.com/file/d/12dN7NmfRKN15DTnfJHXymp1JYTjOoXcu/preview" target="_blank" rel="noopener">{% include i18n-text.html en=page.resume_zh_label zh=page.resume_zh_label_zh %}</a>
</div>

<nav class="cv-jump" aria-label="CV sections" data-i18n-aria-label-en="CV sections" data-i18n-aria-label-zh="履历章节">
  <a href="#education">{% include i18n-text.html en="Education" zh="教育" %}</a>
  <a href="#experience">{% include i18n-text.html en="Experience" zh="工作" %}</a>
  <a href="#skills">{% include i18n-text.html en="Skills" zh="技能" %}</a>
  <a href="#publications">{% include i18n-text.html en="Papers" zh="论文" %}</a>
</nav>

<section id="education" class="cv-section">
  <div class="lang-en">
    <header class="cv-section__header">
      <h2>Education</h2>
    </header>

    <div class="cv-timeline">
      <article class="cv-entry">
        <div class="cv-entry__header">
          <div class="cv-entry__title-row">
            <div class="cv-entry__heading">
              <h3>Master of Research</h3>
              <div class="cv-entry__logos cv-entry__logos--dual" aria-hidden="true">
                <img class="cv-entry__logo" src="../images/UoL.webp" alt="" loading="lazy" decoding="async">
                <img class="cv-entry__logo" src="../images/ZJU.webp" alt="" loading="lazy" decoding="async">
              </div>
            </div>
            <span class="cv-date-pill">2022.9 - 2024.4</span>
          </div>
          <p class="cv-entry__org">University of Liverpool (UoL) / XJTLU, Liverpool, UK / Suzhou, China</p>
        </div>
        <p class="cv-entry__summary">Pattern Recognition and Intelligent Systems · Distinction · Best Overall Award</p>
        <ul class="cv-entry__list">
          <li>School of Advanced Technology, fully funded by Zhejiang University.</li>
          <li>Dissertation: <em>Research of 3D Perception Algorithm Based on Multi-Sensor Fusion</em> <a href="{{ '/projects/2024-master.html' | relative_url }}">[Details]</a></li>
        </ul>
      </article>

      <article class="cv-entry">
        <div class="cv-entry__header">
          <div class="cv-entry__title-row">
            <div class="cv-entry__heading">
              <h3>Bachelor of Engineering</h3>
              <div class="cv-entry__logos" aria-hidden="true">
                <img class="cv-entry__logo" src="../images/SUSTech.webp" alt="" loading="lazy" decoding="async">
              </div>
            </div>
            <span class="cv-date-pill">2015.9 - 2019.7</span>
          </div>
          <p class="cv-entry__org">Southern University of Science and Technology (SUSTech), Shenzhen, China</p>
        </div>
        <p class="cv-entry__summary">Computer Science and Technology</p>
        <ul class="cv-entry__list">
          <li><a href="https://cse.sustech.edu.cn/en">Department of Computer Science and Engineering</a>.</li>
          <li>Dissertation: <em>Real-time 3D Human Skeleton Reconstruction Based on RGB Camera Array</em> <a href="{{ '/projects/2019-bachelor.html' | relative_url }}">[Details]</a></li>
          <li>2nd Place in Capstone Design Competition at the College of Engineering.</li>
          <li>Outstanding Undergraduate Dissertation 2019.</li>
        </ul>
      </article>

      <article class="cv-entry">
        <div class="cv-entry__header">
          <div class="cv-entry__title-row">
            <div class="cv-entry__heading">
              <h3>Summer Program</h3>
              <div class="cv-entry__logos" aria-hidden="true">
                <img class="cv-entry__logo cv-entry__logo--ubc" src="../images/UBC.webp" alt="" loading="lazy" decoding="async">
              </div>
            </div>
            <span class="cv-date-pill">2017.6 - 2017.9</span>
          </div>
          <p class="cv-entry__org">The University of British Columbia (UBC), Vancouver, Canada</p>
        </div>
        <p class="cv-entry__summary">Department of ECE</p>
        <ul class="cv-entry__list">
          <li>Excellent Student in Summer Program.</li>
        </ul>
      </article>
    </div>
  </div>

  <div class="lang-zh">
    <header class="cv-section__header">
      <h2>教育背景</h2>
    </header>

    <div class="cv-timeline">
      <article class="cv-entry">
        <div class="cv-entry__header">
          <div class="cv-entry__title-row">
            <div class="cv-entry__heading">
              <h3>研究型硕士</h3>
              <div class="cv-entry__logos cv-entry__logos--dual" aria-hidden="true">
                <img class="cv-entry__logo" src="../images/UoL.webp" alt="" loading="lazy" decoding="async">
                <img class="cv-entry__logo" src="../images/ZJU.webp" alt="" loading="lazy" decoding="async">
              </div>
            </div>
            <span class="cv-date-pill">2022.9 - 2024.4</span>
          </div>
          <p class="cv-entry__org">利物浦大学（UoL） / 西交利物浦大学，英国利物浦 / 中国苏州</p>
        </div>
        <p class="cv-entry__summary">模式识别与智能系统 · Distinction · Best Overall Award</p>
        <ul class="cv-entry__list">
          <li>智能工程学院，由浙江大学提供全额资助。</li>
          <li>学位论文：<em>基于多传感器融合的三维感知算法研究</em> <a href="{{ '/projects/2024-master.html' | relative_url }}">[项目详情]</a></li>
        </ul>
      </article>

      <article class="cv-entry">
        <div class="cv-entry__header">
          <div class="cv-entry__title-row">
            <div class="cv-entry__heading">
              <h3>工学学士</h3>
              <div class="cv-entry__logos" aria-hidden="true">
                <img class="cv-entry__logo" src="../images/SUSTech.webp" alt="" loading="lazy" decoding="async">
              </div>
            </div>
            <span class="cv-date-pill">2015.9 - 2019.7</span>
          </div>
          <p class="cv-entry__org">南方科技大学（SUSTech），中国深圳</p>
        </div>
        <p class="cv-entry__summary">计算机科学与技术</p>
        <ul class="cv-entry__list">
          <li><a href="https://cse.sustech.edu.cn/en">计算机科学与工程系</a>。</li>
          <li>毕业设计：<em>基于 RGB 相机阵列的实时三维人体骨架重建</em> <a href="{{ '/projects/2019-bachelor.html' | relative_url }}">[项目详情]</a></li>
          <li>工学院综合设计项目第 2 名。</li>
          <li>2019 届优秀本科毕业论文。</li>
        </ul>
      </article>

      <article class="cv-entry">
        <div class="cv-entry__header">
          <div class="cv-entry__title-row">
            <div class="cv-entry__heading">
              <h3>短期交流</h3>
              <div class="cv-entry__logos" aria-hidden="true">
                <img class="cv-entry__logo cv-entry__logo--ubc" src="../images/UBC.webp" alt="" loading="lazy" decoding="async">
              </div>
            </div>
            <span class="cv-date-pill">2017.6 - 2017.9</span>
          </div>
          <p class="cv-entry__org">不列颠哥伦比亚大学（UBC），加拿大温哥华</p>
        </div>
        <p class="cv-entry__summary">ECE 暑期项目</p>
        <ul class="cv-entry__list">
          <li>获评暑期项目优秀学员。</li>
        </ul>
      </article>
    </div>
  </div>
</section>

<section id="experience" class="cv-section">
  <div class="lang-en">
    <header class="cv-section__header">
      <h2>Experience</h2>
    </header>

    <div class="cv-timeline">
      <article class="cv-entry">
        <div class="cv-entry__header">
          <div class="cv-entry__title-row">
            <div class="cv-entry__heading">
              <h3><a href="https://jabbr.ai/">Jabbr</a></h3>
            </div>
            <span class="cv-date-pill">2025.9 - present</span>
          </div>
          <p class="cv-entry__org">AI Algorithm Engineer</p>
        </div>
      </article>

      <article class="cv-entry">
        <div class="cv-entry__header">
          <div class="cv-entry__title-row">
            <div class="cv-entry__heading">
              <h3><a href="https://www.omoway.com/">OMOway</a></h3>
            </div>
            <span class="cv-date-pill">2024.12 - 2025.08</span>
          </div>
          <p class="cv-entry__org">V-SLAM Algorithm Engineer</p>
        </div>
        <ul class="cv-entry__list">
          <li>Autonomy perception for the company’s first product.</li>
          <li>Visual localization, odometry, and static / dynamic map construction.</li>
        </ul>
      </article>

      <article class="cv-entry">
        <div class="cv-entry__header">
          <div class="cv-entry__title-row">
            <div class="cv-entry__heading">
              <h3><a href="http://www.dingxin-capital.com">Dingxin Capital</a></h3>
            </div>
            <span class="cv-date-pill">2024.6 - 2024.11</span>
          </div>
          <p class="cv-entry__org">AI Industry Analyst</p>
        </div>
        <ul class="cv-entry__list">
          <li>Covered more than 100 AI startups.</li>
          <li>Research focus: fundraising, operations, and product positioning.</li>
        </ul>
      </article>

      <article class="cv-entry">
        <div class="cv-entry__header">
          <div class="cv-entry__title-row">
            <div class="cv-entry__heading">
              <h3><a href="https://www.boundaryai.cn/en">Boundary.AI</a></h3>
            </div>
            <span class="cv-date-pill">2024.3 - 2024.6</span>
          </div>
          <p class="cv-entry__org">V-SLAM Algorithm Engineer</p>
        </div>
        <ul class="cv-entry__list">
          <li>V-SLAM system development.</li>
        </ul>
      </article>

      <article class="cv-entry">
        <div class="cv-entry__header">
          <div class="cv-entry__title-row">
            <div class="cv-entry__heading">
              <h3><a href="http://hzi.zju.edu.cn">Huzhou Institute of Zhejiang University</a></h3>
            </div>
            <span class="cv-date-pill">2022.9 - 2024.3</span>
          </div>
          <p class="cv-entry__org">Perception Algorithm Engineer Intern, <a href="https://april.zju.edu.cn">APRIL Lab</a></p>
        </div>
      </article>

      <article class="cv-entry">
        <div class="cv-entry__header">
          <div class="cv-entry__title-row">
            <div class="cv-entry__heading">
              <h3><a href="https://www.xjtlu.edu.cn/en">Xi’an Jiaotong-Liverpool University</a></h3>
            </div>
            <span class="cv-date-pill">2022.9 - 2024.3</span>
          </div>
          <p class="cv-entry__org">Teaching Assistant</p>
        </div>
        <ul class="cv-entry__list">
          <li>DTS201TC Pattern Recognition (130+ undergraduate students).</li>
          <li>DTS206TC Applied Linear Statistical Models (130+ undergraduate students).</li>
        </ul>
      </article>

      <article class="cv-entry">
        <div class="cv-entry__header">
          <div class="cv-entry__title-row">
            <div class="cv-entry__heading">
              <h3><a href="https://www.sustech.edu.cn/en/">Southern University of Science and Technology</a></h3>
            </div>
            <span class="cv-date-pill">2019.9 - 2022.8</span>
          </div>
          <p class="cv-entry__org">Research and Teaching Assistant, <a href="https://github.com/sustech-isus">ISUS Lab</a></p>
        </div>
        <ul class="cv-entry__list">
          <li>Supported CS401 Intelligent Robotics and CS405 Machine Learning.</li>
          <li>Concurrent Computer Vision Engineer at Roboeye Technology during 2019.9 - 2021.8.</li>
          <li>Led an applied research project extending the undergraduate dissertation and capstone project.</li>
        </ul>
      </article>
    </div>
  </div>

  <div class="lang-zh">
    <header class="cv-section__header">
      <h2>工作经历</h2>
    </header>

    <div class="cv-timeline">
      <article class="cv-entry">
        <div class="cv-entry__header">
          <div class="cv-entry__title-row">
            <div class="cv-entry__heading">
              <h3><a href="https://jabbr.ai/">Jabbr</a></h3>
            </div>
            <span class="cv-date-pill">2025.9 - 至今</span>
          </div>
          <p class="cv-entry__org">AI 算法工程师</p>
        </div>
      </article>

      <article class="cv-entry">
        <div class="cv-entry__header">
          <div class="cv-entry__title-row">
            <div class="cv-entry__heading">
              <h3><a href="https://www.omoway.com/">目蔚科技</a></h3>
            </div>
            <span class="cv-date-pill">2024.12 - 2025.08</span>
          </div>
          <p class="cv-entry__org">V-SLAM 算法工程师</p>
        </div>
        <ul class="cv-entry__list">
          <li>公司首款产品的自动驾驶感知算法开发。</li>
          <li>视觉定位、里程计与静态 / 动态地图构建。</li>
        </ul>
      </article>

      <article class="cv-entry">
        <div class="cv-entry__header">
          <div class="cv-entry__title-row">
            <div class="cv-entry__heading">
              <h3><a href="http://www.dingxin-capital.com">鼎心资本</a></h3>
            </div>
            <span class="cv-date-pill">2024.6 - 2024.11</span>
          </div>
          <p class="cv-entry__org">AI 产业分析师</p>
        </div>
        <ul class="cv-entry__list">
          <li>覆盖 100 余家 AI 创业公司。</li>
          <li>工作内容：AI 与机器人产业调研，融资、运营与产品定位。</li>
        </ul>
      </article>

      <article class="cv-entry">
        <div class="cv-entry__header">
          <div class="cv-entry__title-row">
            <div class="cv-entry__heading">
              <h3><a href="https://www.boundaryai.cn/en">Boundary.AI</a></h3>
            </div>
            <span class="cv-date-pill">2024.3 - 2024.6</span>
          </div>
          <p class="cv-entry__org">V-SLAM 算法工程师</p>
        </div>
        <ul class="cv-entry__list">
          <li>V-SLAM 系统研发。</li>
        </ul>
      </article>

      <article class="cv-entry">
        <div class="cv-entry__header">
          <div class="cv-entry__title-row">
            <div class="cv-entry__heading">
              <h3><a href="http://hzi.zju.edu.cn">浙江大学湖州研究院</a></h3>
            </div>
            <span class="cv-date-pill">2022.9 - 2024.3</span>
          </div>
          <p class="cv-entry__org"><a href="https://april.zju.edu.cn">APRIL Lab</a> 感知算法工程师（实习）</p>
        </div>
      </article>

      <article class="cv-entry">
        <div class="cv-entry__header">
          <div class="cv-entry__title-row">
            <div class="cv-entry__heading">
              <h3><a href="https://www.xjtlu.edu.cn/en">西交利物浦大学</a></h3>
            </div>
            <span class="cv-date-pill">2022.9 - 2024.3</span>
          </div>
          <p class="cv-entry__org">助教</p>
        </div>
        <ul class="cv-entry__list">
          <li>DTS201TC 模式识别（130+ 本科生）。</li>
          <li>DTS206TC 应用线性统计模型（130+ 本科生）。</li>
        </ul>
      </article>

      <article class="cv-entry">
        <div class="cv-entry__header">
          <div class="cv-entry__title-row">
            <div class="cv-entry__heading">
              <h3><a href="https://www.sustech.edu.cn/en/">南方科技大学</a></h3>
            </div>
            <span class="cv-date-pill">2019.9 - 2022.8</span>
          </div>
          <p class="cv-entry__org"><a href="https://github.com/sustech-isus">ISUS Lab</a> 科研与教学助理</p>
        </div>
        <ul class="cv-entry__list">
          <li>参与 CS401 智能机器人与 CS405 机器学习课程教学支持。</li>
          <li>2019.9 - 2021.8 同时兼任械瞳科技计算机视觉工程师。</li>
          <li>主导一项延续本科毕业设计与综合设计项目的应用研究。</li>
        </ul>
      </article>
    </div>
  </div>
</section>

<section id="skills" class="cv-section">
  <div class="lang-en">
    <header class="cv-section__header">
      <h2>Skills & Interests</h2>
    </header>

    <div class="cv-skill-grid">
      <article class="cv-skill-card">
        <h3>Languages</h3>
        <p>Python &gt; Matlab &gt; C++ = Java &gt; R</p>
      </article>
      <article class="cv-skill-card">
        <h3>Areas</h3>
        <p>Robotics perception, computer vision, multi-sensor fusion, V-SLAM, and applied machine learning.</p>
      </article>
      <article class="cv-skill-card">
        <h3>Media & Presentation</h3>
        <p>Photography, video editing, illustration, technical slides, figures, and demos.</p>
      </article>
      <article class="cv-skill-card">
        <h3>Interests</h3>
        <p>Football, badminton, table tennis, hiking, and visual storytelling.</p>
      </article>
    </div>
  </div>

  <div class="lang-zh">
    <header class="cv-section__header">
      <h2>技能与兴趣</h2>
    </header>

    <div class="cv-skill-grid">
      <article class="cv-skill-card">
        <h3>编程语言</h3>
        <p>Python &gt; Matlab &gt; C++ = Java &gt; R</p>
      </article>
      <article class="cv-skill-card">
        <h3>应用方向</h3>
        <p>机器人感知、计算机视觉、多传感器融合、V-SLAM 与应用机器学习。</p>
      </article>
      <article class="cv-skill-card">
        <h3>影像与展示</h3>
        <p>摄影、视频剪辑、插画、技术汇报、论文配图与演示材料制作。</p>
      </article>
      <article class="cv-skill-card">
        <h3>兴趣</h3>
        <p>足球、羽毛球、乒乓球、徒步与视觉叙事。</p>
      </article>
    </div>
  </div>
</section>

<section id="publications" class="cv-section">
  <header class="cv-section__header">
    <h2>{% include i18n-text.html en="Publications" zh="论文" %}</h2>
  </header>

  <div class="cv-pubs">
    <div class="entries-list">
      <ol class="archive cv-ordered">
        {% assign papers = site.publications | sort: "date" | reverse %}
        {% for post in papers %}
          {% include archive-single-cv.html type="list" %}
        {% endfor %}
      </ol>
    </div>
  </div>
</section>
