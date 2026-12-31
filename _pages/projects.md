---
layout: section-list
title: "Projects"
title_zh: "项目"
permalink: /projects/
author_profile: false
---
{% assign projects = site.projects | sort: "date" | reverse %}
<section id="project-archive" class="index-section">
  <div class="project-row">
    {% include project-icon.html icon="darkroom" %}
    <div class="list__item">
      <article class="archive__item">
        <p class="archive__item-excerpt archive__item-meta">{% include i18n-text.html en="Photography tool" zh="摄影工具" %}</p>
        <h2 class="archive__item-title">
          <a href="{{ '/tools/darkroom/' | relative_url }}">{% include i18n-text.html en="Darkroom" zh="暗房" %} <span aria-hidden="true">→</span></a>
        </h2>
        <p class="archive__item-excerpt">{% include i18n-text.html en="Shape the bokeh, compress a photo and compare it with the version saved from a social app." zh="调整散景、压缩照片，对比发布前后的画质。" %}</p>
      </article>
    </div>
  </div>
  {% for post in projects %}
    <div class="project-row">
      {% include project-icon.html icon=post.icon %}
      {% include archive-single.html %}
    </div>
  {% endfor %}
</section>
