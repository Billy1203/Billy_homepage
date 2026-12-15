---
layout: section-list
title: "Publications"
title_zh: "论文"
permalink: /publications/
author_profile: true
entries_layout: list
show_page_title: true
watermark_label: "Publications"
watermark_label_zh: "论文"
---
{% assign published = '' | split: ',' %}
{% assign reviewing = '' | split: ',' %}
{% for paper in site.publications reversed %}
  {% if paper.venue %}{% assign published = published | push: paper %}{% endif %}
  {% if paper.status or paper.status_zh %}{% assign reviewing = reviewing | push: paper %}{% endif %}
{% endfor %}

<section id="peer-reviewed" class="index-section">
  <header class="index-section__header">
    <h2>{% include i18n-text.html en="Published & accepted" zh="已发表与已接收" %} <span class="paper-count">({{ published.size }})</span></h2>
    {% if reviewing.size > 0 %}
      <a href="#under-review">{% include i18n-text.html en="Under review" zh="审稿中" %} <span aria-hidden="true">↓</span></a>
    {% endif %}
  </header>
  <div class="entries-list">
    {% for post in published %}
      {% include archive-single.html type="list" %}
    {% endfor %}
  </div>
</section>

{% if reviewing.size > 0 %}
<section id="under-review" class="index-section">
  <header class="index-section__header">
    <h2>{% include i18n-text.html en="Under review" zh="审稿中" %} <span class="paper-count">({{ reviewing.size }})</span></h2>
    <a href="#peer-reviewed">{% include i18n-text.html en="Published & accepted" zh="已发表与已接收" %} <span aria-hidden="true">↑</span></a>
  </header>
  <div class="entries-list">
    {% for post in reviewing %}
      {% include archive-single.html type="list" %}
    {% endfor %}
  </div>
</section>
{% endif %}
