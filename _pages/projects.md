---
layout: section-list
title: "Projects"
title_zh: "项目"
permalink: /projects/
author_profile: true
entries_layout: list
show_page_title: true
watermark_label: "Projects"
watermark_label_zh: "项目"
---
<section id="project-archive" class="index-section">
  <div class="entries-list">
    {% for post in site.projects reversed %}
      <div class="project-row">
        {% capture project_icon -%}
          {%- case post.slug -%}
          {% when '2024-master' %}
            <path d="M3 16h4v-5h3V8h4V5h2v3h4v3h2v4h7v3h-2v3h-2v2H6v-2H4v-3H3z"/>
            <path fill="#fff3d7" d="M9 13h11v3H9zm3-3h6v1h-6z"/>
            <path fill="#2494a2" d="M10 13h3v2h-3zm5 0h4v2h-4zM2 24h6v2H2zm6 2h6v2H8zm6-2h6v2h-6zm6 2h6v2h-6zm6-2h4v2h-4z"/>
            <path fill="#eb704c" d="M6 18h20v1h-2v2H7v-1H6z"/>
            <path class="project-blink" fill="#f8aa3e" d="M9 3h2v2H9zM6 5h2v2H6zm13-2h2v2h-2zm3 2h2v2h-2z"/>
          {% when '2019-pingpongDetector' %}
            <path d="M14 4h8v1h3v2h2v3h1v7h-1v3h-2v2h-3v1h-8v-1h-2v2h-2v2H8v2H6v1H4v-2H2v-3h2v-2h2v-2h2v-2H7v-7h1V8h2V6h4z"/>
            <path fill="#ee6b51" d="M14 6h8v1h2v2h2v8h-1v2h-2v1h-2v1h-5v-1h-2v-2h-2v-2h-2v-5h1V9h1V8h2z"/>
            <path fill="#ffae76" d="M15 8h5v1h-5zm-2 2h2v2h-2z"/>
            <path fill="#eab15e" d="M5 24h2v-2h2v-2h2v2H9v2H7v2H5z"/>
            <g class="project-ball"><path d="M2 4h5v1h1v5H7v1H2v-1H1V5h1z"/><path fill="#fff3d7" d="M3 6h3v3H3z"/></g>
          {% when '2019-bachelor' %}
            <path fill="#2f9197" d="M2 3h8v2H4v6H2zm20 0h8v8h-2V5h-6zM2 21h2v6h6v2H2zm26 0h2v8h-8v-2h6z"/>
            <path fill="currentColor" d="M14 4h4v1h1v4h-1v1h-4V9h-1V5h1zm1 7h2v2h4v-2h2V9h2v4h-2v2h-6v4h2v2h2v2h2v3h-3v-2h-2v-2h-4v2h-2v2H9v-3h2v-2h2v-2h2v-4h-4v2H9v2H7v-4h2v-2h6z"/>
            <path class="project-blink" fill="#ee744f" d="M6 17h3v3H6zm17-9h3v3h-3zm-9 4h4v4h-4zm0 7h4v3h-4zm-6 6h3v2H8zm14 0h3v2h-3z"/>
          {%- endcase -%}
        {%- endcapture %}
        {% if project_icon != "" %}
          <svg class="project-icon" viewBox="0 0 32 32" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true">{{ project_icon }}</svg>
        {% endif %}
        {% include archive-single.html %}
      </div>
    {% endfor %}
  </div>
</section>
