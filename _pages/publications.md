---
layout: section-list
title: "Publications"
title_zh: "论文"
permalink: /publications/
author_profile: false
---
{% assign papers = site.publications | sort: "date" | reverse %}
{% assign published = '' | split: ',' %}
{% assign reviewing = '' | split: ',' %}
{% for paper in papers %}
  {% assign status = paper.status | default: paper.status_zh | strip %}
  {% if status != "" %}
    {% assign reviewing = reviewing | push: paper %}
  {% else %}
    {% assign published = published | push: paper %}
  {% endif %}
{% endfor %}
{% if published.size > 0 %}
<section id="peer-reviewed" class="index-section" data-result-group>
  <header class="index-section__header">
    <h2>{% include i18n-text.html en="Published & accepted" zh="已发表与已接收" %} <span class="paper-count" data-group-count>{{ published.size }}</span></h2>
    {% if reviewing.size > 0 %}<a href="#under-review" data-jump>{% include i18n-text.html en="Under review" zh="审稿中" %} <span aria-hidden="true">↓</span></a>{% endif %}
  </header>
  {% for post in published %}{% include archive-single.html %}{% endfor %}
</section>
{% endif %}
{% if reviewing.size > 0 %}
<section id="under-review" class="index-section" data-result-group>
  <header class="index-section__header">
    <h2>{% include i18n-text.html en="Under review" zh="审稿中" %} <span class="paper-count" data-group-count>{{ reviewing.size }}</span></h2>
    {% if published.size > 0 %}<a href="#peer-reviewed" data-jump>{% include i18n-text.html en="Published & accepted" zh="已发表与已接收" %} <span aria-hidden="true">↑</span></a>{% endif %}
  </header>
  {% for post in reviewing %}{% include archive-single.html %}{% endfor %}
</section>
{% endif %}
