---
layout: page-content
title: Music at the desk
title_zh: 桌边音乐
permalink: /music/
author_profile: false
show_page_title: false
content_width: wide
player:
  en:
    heading: Desk radio
    close: Close music player
    play: Play
    pause: Pause
    previous: Previous track
    next: Next track
    seek: Playback position
    volume: Volume
    credits: Music & credits
    idle: Quiet for now
    loading: Loading audio…
    playing: Playing
    paused: Paused
    ended: Finished
    blocked: Playback was blocked. Press Play to try again.
    error: Audio could not load. Check your connection or try another track.
    empty: No music has been configured.
  zh:
    heading: 桌边电台
    close: 收起音乐播放器
    play: 播放
    pause: 暂停
    previous: 上一首
    next: 下一首
    seek: 播放进度
    volume: 音量
    credits: 音乐与来源
    idle: 此刻安静
    loading: 正在加载音频…
    playing: 正在播放
    paused: 已暂停
    ended: 播放结束
    blocked: 浏览器阻止了播放，请按播放按钮重试。
    error: 音频加载失败，请检查网络或尝试另一首。
    empty: 尚未配置音乐。
---

<div class="music-page">
  <a class="desk-return" href="{{ '/' | relative_url }}"><span aria-hidden="true">←</span>{% include i18n-text.html en="Back to the desk" zh="返回书桌" %}</a>
  <h1 class="page__title">{% include i18n-text.html en=page.title zh=page.title_zh %}</h1>
  <div class="music-list">
    {% for track in site.data.music %}
      {% assign title = track.title | escape %}
      {% assign title_zh = track.title_zh | default: track.title | escape %}
      {% assign description = track.description | default: track.style | escape %}
      {% assign description_zh = track.description_zh | default: track.style_zh | default: description | escape %}
      <section class="music-track">
        <div>
          <h2 id="track-{{ forloop.index }}"><span aria-hidden="true">{% if forloop.index < 10 %}0{% endif %}{{ forloop.index }}</span>{% include i18n-text.html en=title zh=title_zh %}</h2>
          <p>{% include i18n-text.html en=description zh=description_zh %}</p>
          {% if track.source and track.source != page.url %}
            {% assign source = track.source %}
            {% unless source contains '://' %}{% assign source = source | relative_url %}{% endunless %}
            <a href="{{ source | escape }}">{% include i18n-text.html en=track.artist zh=track.artist_zh %} ↗</a>
          {% endif %}
        </div>
        <audio controls preload="none" src="{{ track.src | relative_url | escape }}" aria-labelledby="track-{{ forloop.index }}">
          <a href="{{ track.src | relative_url | escape }}">{% include i18n-text.html en=title zh=title_zh %} (MP3)</a>
        </audio>
      </section>
    {% else %}
      <p>{% include i18n-text.html en=page.player.en.empty zh=page.player.zh.empty %}</p>
    {% endfor %}
  </div>
  <div class="music-credits">
    <p class="lang-en">Each original piece lasts 48 seconds and was synthesized without third-party samples, melodies or recordings. The tracks and <a href="{{ '/assets/audio/generate.py' | relative_url }}">the code that generates them</a> are available under the MIT license.</p>
    <p class="lang-zh">本站的原创曲目每首 48 秒，全部由程序合成，没有使用第三方录音、采样或旋律。音频和<a href="{{ '/assets/audio/generate.py' | relative_url }}">生成音乐的代码</a>均采用 MIT 许可证。</p>
  </div>
</div>
<script>
  document.querySelector('.music-list').addEventListener('play', function (event) {
    this.querySelectorAll('audio').forEach(track => { if (track !== event.target) track.pause(); });
  }, true);
</script>
