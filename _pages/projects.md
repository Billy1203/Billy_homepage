---
layout: section-list
title: "Projects"
title_zh: "项目"
permalink: /projects/
author_profile: false
---
{% assign projects = site.projects | sort: "date" | reverse %}
<section id="project-archive" class="index-section">
  {% for post in projects %}
    <div class="project-row">
      {% include project-icon.html icon=post.icon %}
      {% include archive-single.html %}
    </div>
  {% endfor %}
</section>
