"""Optional Playwright smoke test. Run after a build with python3 tests/reading-browser.py [_site]."""
from pathlib import Path
from shutil import which
import sys
from urllib.parse import unquote, urlsplit

from playwright.sync_api import sync_playwright

root = Path(sys.argv[1] if len(sys.argv) > 1 else '_site').resolve()


def serve(route):
    if route.request.resource_type == 'media':
        return route.abort()
    url = urlsplit(route.request.url)
    file = (root / unquote(url.path.lstrip('/'))).resolve()
    if file.is_dir():
        file = file / 'index.html'
    elif not file.exists():
        file = file.with_suffix('.html')
    if url.hostname == 'site.test' and file.is_relative_to(root) and file.is_file():
        route.fulfill(path=file)
    else:
        route.abort()


def metrics(element):
    return element.evaluate('''el => {
        const style = getComputedStyle(el);
        return [style.fontFamily, parseFloat(style.fontSize), parseFloat(style.lineHeight)];
    }''')


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
    for language, width, height in [('en', 1280, 800), ('zh', 320, 568), ('zh', 640, 320)]:
        page = browser.new_page(viewport={'width': width, 'height': height}, reduced_motion='reduce',
                                color_scheme='light' if language == 'en' else 'dark')
        page.set_default_timeout(4000)
        page.route('**/*', serve)
        page.goto('http://site.test/plogs/2025-08-28-Shenzhen_10th/')
        if language == 'zh':
            page.locator('#language-toggle button').click()

        trigger = page.locator('.site-bar [data-reading-toggle]')
        panel = page.locator('#reading-panel')
        paragraph = page.locator(f'.page__content .lang-{language} p').nth(2)
        original = metrics(paragraph)
        trigger.click()
        assert panel.is_visible() and panel.evaluate('el => el.scrollWidth <= el.clientWidth')
        for name, index in [('font-preset', 0), ('reading-size', 1), ('reading-density', 2)]:
            options = panel.locator(f'input[name="{name}"]').all()
            results = []
            for option in options:
                option.check()
                results.append(metrics(paragraph)[index])
            assert len(set(results)) == len(options), (language, width, name, results)
        enlarged = metrics(paragraph)
        assert enlarged[1] > original[1] and enlarged[2] > original[2]

        page.keyboard.press('Escape')
        assert panel.is_hidden() and trigger.evaluate('el => document.activeElement === el')
        page.reload()
        assert metrics(paragraph) == enlarged
        page.locator('footer [data-reading-toggle]').click()
        panel.locator('[data-reading-reset]').click()
        assert metrics(paragraph) == original
        assert panel.locator('input:checked').count() == 3
        page.mouse.click(4, 110)
        assert panel.is_hidden()
        page.evaluate("localStorage.setItem('font-preset', 'scholar')")
        page.reload()
        assert metrics(paragraph)[0].startswith('Georgia')
        page.close()
    page = browser.new_page(viewport={"width": 390, "height": 844}, reduced_motion='reduce')
    page.route('**/*', serve)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(4000)
    page.goto('http://site.test/publications/')
    page.keyboard.press('/')
    search = page.locator('input[type=search]')
    assert search.evaluate('el => document.activeElement === el')
    search.fill('2024 无人艇')
    rows = page.locator('[data-entry]:visible')
    assert rows.count() == 1 and 'USV-Tracker' in rows.inner_text()
    assert not page.locator('#under-review').is_visible()
    rows.locator('a[rel=permalink]').click()
    page.wait_for_load_state('domcontentloaded')
    href = page.locator('a.article-back').get_attribute('href')
    assert '/publications/?q=' in href, (href, page.evaluate('document.referrer'))
    page.locator('a.article-back').click()
    page.wait_for_load_state('domcontentloaded')
    assert rows.count() == 1 and search.input_value() == '2024 无人艇'
    assert page.locator('[data-entry]:target').is_visible()
    search.fill('no_matching_paper_abc')
    assert rows.count() == 0 and page.locator('[data-empty]').is_visible()
    page.locator('[data-clear]').click()
    assert rows.count() >= 6 and not search.input_value()
    page.goto('http://site.test/plogs/')
    all_rows = rows.count()
    page.locator('[data-plog-filter=essay]').click()
    essays = rows.count()
    assert 0 < essays < all_rows
    page.locator('[data-plog-filter=journey]').click()
    mixed = rows.count()
    assert essays < mixed < all_rows
    page.reload()
    assert rows.count() == mixed
    page.locator('[data-plog-all]').click()
    assert rows.count() == all_rows
    search.fill('深圳 2025')
    assert 'Detours' in rows.first.inner_text()
    page.locator('#language-toggle button').click()
    assert '绕一圈' in rows.first.inner_text()
    rows.first.locator('a[rel=permalink]').click()
    page.locator('a.article-back').click()
    page.wait_for_load_state('domcontentloaded')
    assert search.input_value() == '深圳 2025' and page.locator('[data-entry]:target').is_visible()
    page.goto('http://site.test/publication/2023-11-14-NC')
    toc = page.locator('.article-contents')
    assert toc.is_visible() and '引用格式' in toc.inner_text()
    toc.locator('a[href="#citation"]').click()
    assert page.url.endswith('#citation') and page.locator('#citation').bounding_box()['y'] >= 60
    page.goto('http://site.test/cv/')
    page.locator('.cv-jump a[href="#experience"]').click()
    page.wait_for_selector('.cv-jump a[href="#experience"][aria-current]')
    assert page.locator('#experience').bounding_box()['y'] >= 100
    page.goto('http://site.test/about/')
    page.locator('.about-news summary').click()
    assert page.locator('.about-news__archive .about-news__item').first.is_visible()
    assert not errors, errors
    browser.close()
print('PASS: reading preferences, search, filtering, article return, contents, CV anchors and news.')
