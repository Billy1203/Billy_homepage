---
layout: section-list
title: "Footprints"
title_zh: "足迹"
permalink: /plogs/
author_profile: false
redirect_from:
  - /footprint/
  - /footprints/
---
<div class="filter-bar" aria-label="Footprint categories" data-i18n-aria-label-en="Footprint categories" data-i18n-aria-label-zh="足迹分类" role="group" data-plog-filters hidden>
  <button type="button" data-plog-all aria-pressed="true" aria-controls="plogs-feed">
    {% include i18n-text.html en="All" zh="全部" %} <small>{{ site.plogs.size }}</small>
  </button>
  {% for kind in site.data.plog_types %}
    <button type="button" data-plog-filter="{{ kind.key | escape }}" aria-pressed="false" aria-controls="plogs-feed">
      {% include i18n-text.html en=kind.en zh=kind.zh %} <small></small>
    </button>
  {% endfor %}
</div>
{% assign entries = site.plogs | sort: "date" | reverse %}
{% assign years = entries | group_by_exp: "entry", "entry.date | date: '%Y'" %}
<div id="plogs-feed" data-plogs-feed>
  {% for year in years %}
    <section class="travel-year" data-result-group>
      <h2>{{ year.name }}</h2>
      <div>
        {% for post in year.items %}{% include archive-single-plogs.html %}{% endfor %}
      </div>
    </section>
  {% endfor %}
</div>
