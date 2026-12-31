#!/usr/bin/env python3
"""Check a built Jekyll site; optionally compare routes/resources with an old build.

Usage: python3 scripts/check_site.py _site [--baseline /tmp/billy-baseline]
Uses only the Python standard library. Browser interactions need separate checks.
"""
import argparse
import hashlib
import html
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from zoneinfo import ZoneInfo


class Page(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.links = []
        self.counters = []
        self.feed(source)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "img" and urlsplit(attrs.get("src", "")).hostname == "s01.flagcounter.com":
            self.counters.append(attrs)
        for key in ("href", "src", "poster"):
            if attrs.get(key):
                self.links.append(attrs[key])


def check_counter(source, relative):
    # Skip Jekyll's redirect stubs. Count the landing page, not the redirect.
    if 'class="site-header"' not in source and relative != "tools/darkroom/index.html":
        return
    page = Page(source)
    assert len(page.counters) == 1, f"Expected one Flag Counter on {relative}"
    image = page.counters[0]
    version = "count2" if relative == "about/index.html" else "mini"
    assert image["src"].startswith(f"https://s01.flagcounter.com/{version}/ylM7/"), relative
    assert image.get("loading") != "lazy" and "js-theme-image" not in image.get("class", ""), relative
    assert page.links.count("https://s01.flagcounter.com/more/ylM7/") == 1, relative
    if version == "mini":
        container = {"index.html": "main", "tools/darkroom/index.html": "aside"}.get(relative, "footer")
        regions = re.findall(fr"<{container}\b[^>]*>(.*?)</{container}>", source, re.S)
        assert any('class="flag-mini"' in region for region in regions), relative


def missing_links(root):
    missing = set()
    for path in root.rglob("*.html"):
        relative = path.relative_to(root).as_posix()
        route = "/" + relative.removesuffix("index.html")
        for link in Page(path.read_text()).links:
            parsed = urlsplit(link)
            if parsed.scheme or parsed.netloc or not parsed.path:
                continue
            resolved = unquote(urlsplit(urljoin(route, link)).path).lstrip("/")
            target = root / resolved
            if not (target.is_file() or (target / "index.html").is_file() or target.with_suffix(".html").is_file()):
                missing.add((relative, link))
    return missing


def check(root, baseline=None):
    assert root.is_dir(), f"Build first: {root} is missing"
    for route in ("index.html", "about/index.html", "cv/index.html", "publications/index.html", "plogs/index.html", "projects/index.html"):
        assert (root / route).is_file(), f"Missing direct page: {route}"
    home = (root / "index.html").read_text()
    def embedded_json(identifier):
        match = re.search(r'<script\b[^>]*id="' + identifier + r'"[^>]*>(.*?)</script>', home, re.S)
        assert match, f"Missing rendered configuration: {identifier}"
        return json.loads(match.group(1))
    assert 'id="desk-canvas"' not in home and 'desk-scene3d' not in home
    assert 'class="about-section' not in home and 'class="page__footer"' not in home
    about = (root / "about/index.html").read_text()
    assert 'class="about-section' in about and '/publications/2024-09-04-OE' in about
    assert '<pre><code>&lt;div' not in about, "Profile HTML must not be displayed as a Markdown code block"
    cities = {"shenzhen": "Asia/Shanghai", "london": "Europe/London", "new-york": "America/New_York"}
    options = re.findall(r'<button\b[^>]*data-city="([^"]+)"[^>]*>(.*?)</button>', home, re.S)
    assert [key for key, _ in options] == list(cities), "Missing or misordered world clock buttons"
    for key, button in options:
        zone = cities[key]
        ZoneInfo(zone)
        assert f'data-zone="{zone}"' in button, f"Wrong time zone for {key}"
    summaries = re.findall(r'<summary\b[^>]*>(.*?)</summary>', home, re.S)
    assert any('data-zone="Asia/Shanghai"' in summary for summary in summaries), "Missing default clock"
    assert '/assets/js/city-view.js' in home and 'class="studio-window"' in home, "Missing city view"
    assets = ["studio-day", "studio-night", "studio-portrait", "studio-portrait-night"]
    assets += [f"cities/{city}-{mode}" for city in ("london", "new-york") for mode in ("day", "night")]
    digests = set()
    for asset in assets:
        data = (root / "images" / (asset + ".webp")).read_bytes()
        assert len(data) > 10000 and data.startswith(b"RIFF") and data[8:12] == b"WEBP", f"Invalid illustration: {asset}"
        digest = hashlib.sha256(data).digest()
        assert digest not in digests, f"Duplicate illustration: {asset}"
        digests.add(digest)
    for mask in ("window.svg", "window-portrait.svg", "london-skyline.svg", "new-york-skyline.svg"):
        assert (root / "images/cities" / mask).is_file(), f"Missing window mask: {mask}"
    for key, url in {"about": "/about/", "cv": "/cv/", "footprint": "/plogs/", "publications": "/publications/", "projects": "/projects/"}.items():
        assert f'class="studio-link studio-link--{key}" href="{url}"' in home, f"Missing direct desk link: {url}"
    assert (root / "tools/darkroom/index.html").is_file(), "Darkroom tool missing"
    for path in root.rglob("*.html"):
        check_counter(path.read_text(), path.relative_to(root).as_posix())
    assert 'id="studio-camera-menu"' not in home, "Camera must open Footprints directly"
    assert 'class="studio-control studio-darkroom" href="/tools/darkroom/"' in home, "Missing mobile shortcut"
    nav = re.search(r'<ul class="site-links">(.*?)</ul>', home, re.S)
    assert nav and "/tools/darkroom/" in Page(nav.group(1)).links, "Missing independent Darkroom navigation"
    for source in (home, (root / "projects/index.html").read_text()):
        assert "/tools/darkroom/" in Page(source).links, "Missing Darkroom link"
    assert all(line["en"] and line["zh"] for line in embedded_json("desk-cat-lines"))
    music = embedded_json("desk-music-data")
    assert music["tracks"], "At least one track is required"
    for track in music["tracks"]:
        assert (root / track["src"].lstrip("/")).stat().st_size > 10000, f"Audio asset missing/empty: {track['src']}"
    assert 'preload="none"' in home and '<audio' in home and ' autoplay' not in home
    publications = html.unescape((root / "publications/index.html").read_text())
    for author in ("Bai, N., Wang, L., Xue, Y.", "Bai, N.*, Xue, Y.*, Chen, S.", "Huang, T.*, Xue, Y.*, Xue, Z."):
        assert author in publications, f"Original author sequence missing: {author}"
    # Collection pages and their index must agree even as new entries are added.
    counts = {}
    for name in ("publications", "projects", "plogs"):
        index = (root / name / "index.html").read_text()
        rows = re.findall(r'id="(entry-[^"]+)" data-entry', index)
        assert len(set(rows)) == len(rows), f"Duplicate entries in {name}"
        articles = []
        resources = 0
        for path in root.rglob("*.html"):
            source = path.read_text()
            if f'collection--{name}' not in source:
                continue
            target = re.search(r'data-source-id="([^"]+)"', source)
            assert target, f"Missing return link in {path}"
            articles.append(target.group(1))
            if name == "publications":
                resources += int('class="article-meta"' in source and 'Read paper ↗' in source)
        assert rows and sorted(rows) == sorted(articles), f"{name} index does not match its articles"
        counts[name] = len(rows)
        if name == "publications":
            assert index.count('class="archive__item-resources"') == resources, "Paper link mismatch"
    cv = (root / "cv/index.html").read_text()
    for retained in ("1tV_HWoPmH-wsyAeUMnmPxYyeKQkzrKXr", "12dN7NmfRKN15DTnfJHXymp1JYTjOoXcu", "Jabbr", "Boundary.AI", "Teaching Assistant", "130+"):
        assert retained in cv, f"Original CV information/link missing: {retained}"
    previous_missing = missing_links(baseline) if baseline else set()
    new_missing = missing_links(root) - previous_missing
    assert not new_missing, "Broken local links:\n" + "\n".join(f"  {page}: {link}" for page, link in sorted(new_missing))
    if baseline:
        for old in baseline.rglob("*.html"):
            relative = old.relative_to(baseline)
            assert (root / relative).is_file(), f"Existing route lost: {relative}"
        for old in (baseline / "files").iterdir():
            if old.is_file():
                current = root / "files" / old.name
                assert current.is_file(), f"Existing download lost: {old.name}"
                assert hashlib.sha256(old.read_bytes()).digest() == hashlib.sha256(current.read_bytes()).digest(), f"Existing download changed: {old.name}"
    print(f"PASS: full-screen homepage, separate profile, three city clocks and day/night illustrations, direct routes, {sum(counts.values())} indexed articles, author order, resume links and local assets ({len(list(root.rglob('*.html')))} HTML pages).")
    if baseline:
        print("PASS: all baseline HTML routes and downloadable files preserved.")
        if previous_missing:
            print(f"NOTE: {len(previous_missing)} baseline broken links were excluded from regression failures.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("build", nargs="?", default="_site", type=Path)
    parser.add_argument("--baseline", type=Path)
    args = parser.parse_args()
    check(args.build.resolve(), args.baseline.resolve() if args.baseline else None)
