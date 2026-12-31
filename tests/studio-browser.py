"""Run against a local preview with Python Playwright and Chromium installed."""
import sys
from urllib.parse import urljoin

from playwright.sync_api import expect, sync_playwright

home = (sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4000').rstrip('/') + '/'
routes = {'about': 'about/', 'cv': 'cv/', 'projects': 'projects/',
          'publications': 'publications/', 'footprint': 'plogs/'}
cities = {'shenzhen': ('Asia/Shanghai', 'Shenzhen', '深圳'),
          'london': ('Europe/London', 'London', '伦敦'),
          'new-york': ('America/New_York', 'New York', '纽约')}


def check_view(page, city, mode, portrait):
    zone, en, zh = cities[city]
    summary = page.locator('.studio-clocks summary')
    selected = page.locator('.clock-list button[aria-pressed="true"]')
    expect(page.locator('html')).to_have_attribute('data-city', city)
    expect(selected).to_have_attribute('data-city', city)
    expect(summary.locator('time')).to_have_attribute('data-zone', zone)
    assert page.locator('.studio-clocks').evaluate('''el => {
        const selected = el.querySelector('button[aria-pressed="true"] time');
        return selected.textContent && el.querySelector('summary time').textContent === selected.textContent;
    }'''), f'Time does not match the selected city: {city}'
    expect(summary).to_contain_text(zh if page.locator('html').get_attribute('lang') == 'zh-CN' else en,
                                   use_inner_text=True)
    variant = ('portrait-night' if mode == 'night' else 'portrait') if portrait else mode
    background = page.locator('.studio-map').evaluate("el => getComputedStyle(el, '::after').backgroundImage")
    assert f'/images/studio-{variant}.webp' in background, background
    view = page.locator('.studio-window img')
    if city == 'shenzhen':
        expect(view).to_have_count(0)
    else:
        image = page.locator(f'.studio-window img[src*="{city}-{mode}.webp"]')
        expect(image).to_be_visible()
        image.evaluate('el => el.decode()')
        expect(view).to_have_count(1)
        expect(image).to_have_css('opacity', '1')
        mask = page.locator('.studio-window').evaluate('el => getComputedStyle(el).maskImage')
        assert ('/window-portrait.svg' if portrait else '/window.svg') in mask, mask
        skyline = image.evaluate('el => getComputedStyle(el).maskImage')
        if mode == 'day':
            assert f'/{city}-skyline.svg' in skyline, skyline
        else:
            assert skyline == 'none', skyline


def check_cities(page):
    summary = page.locator('.studio-clocks summary')
    choices = page.locator('.clock-list button')
    check_view(page, 'shenzhen', 'day', False)
    loaded = page.evaluate('performance.timeOrigin')
    summary.press('Enter')
    if summary.evaluate('el => el === document.activeElement'):
        page.keyboard.press('Tab')
    expect(choices.first).to_be_focused()
    for key, index in [('End', 2), ('ArrowUp', 1), ('Home', 0), ('ArrowDown', 1)]:
        page.keyboard.press(key)
        expect(choices.nth(index)).to_be_focused()
    page.keyboard.press('Enter')
    expect(page.locator('.clock-list')).to_be_hidden()
    check_view(page, 'london', 'day', False)
    summary.click()
    page.keyboard.press('Escape')
    expect(summary).to_be_focused()
    expect(page.locator('.clock-list')).to_be_hidden()
    for mode in ('day', 'night'):
        for city in ('new-york', 'shenzhen', 'london'):
            summary.click()
            page.locator(f'.clock-list button[data-city="{city}"]').click()
            for width, height in [(1440, 900), (390, 844)]:
                page.set_viewport_size({'width': width, 'height': height})
                check_view(page, city, mode, width < height)
        if mode == 'day':
            page.locator('#theme-toggle button').click()
            page.locator('#language-toggle button').click()
            check_view(page, 'london', 'night', True)

    page.locator('.site-brand img').click()
    assert page.evaluate('performance.timeOrigin') == loaded, 'Switching city or clicking the homepage logo reloaded the page'
    assert page.evaluate("localStorage.getItem('studio-city')") == 'london'
    page.reload()
    check_view(page, 'london', 'night', True)


def check_drawing(page):
    # The drawing proportions and each physical target must survive resizing.
    for width, height in [(1440, 900), (3840, 1080), (820, 820), (768, 1024),
                          (320, 568), (844, 390), (390, 844)]:
        page.set_viewport_size({'width': width, 'height': height})
        expect(page.locator('.site-header .flag-mini')).to_have_count(0)
        assert page.locator('.studio-main > .flag-mini').evaluate("""el => {
            const r = el.getBoundingClientRect();
            const hit = document.elementFromPoint(r.x + r.width/2, r.y + r.height/2);
            const radio = document.querySelector('.studio-music').getBoundingClientRect();
            return r.right <= innerWidth && innerWidth - r.right <= 12 &&
                Math.abs(innerHeight - r.bottom) <= 1 &&
                r.top >= radio.bottom && hit?.closest('a') === el;
        }"""), (width, height)
        direct = page.locator('.site-links a[href$="/tools/darkroom/"]:visible, .studio-darkroom:visible')
        expect(direct).to_have_count(1)
        assert direct.evaluate("""el => {
            const box = el.getBoundingClientRect();
            return box.left >= 0 && box.right <= innerWidth &&
                document.elementFromPoint(box.x + box.width/2, box.y + box.height/2)?.closest('a') === el;
        }"""), (width, height)
        bounds = page.locator('.studio-map').bounding_box()
        ratio = 941 / 1672 if width / height <= 4 / 5 else 1672 / 941
        assert abs(bounds['height'] * ratio - bounds['width']) < 1, (width, height)
        for node in page.locator('.desk-coffee, .desk-lamp, .desk-cat, .studio-object, .studio-link .studio-tag').all():
            assert node.evaluate('''el => {
                const box = el.getBoundingClientRect();
                const hit = document.elementFromPoint(box.x + box.width/2, box.y + box.height/2);
                return hit?.closest('a,button') === el.closest('a,button');
            }'''), (width, height, node.evaluate('el => el.outerHTML.slice(0, 90)'))


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(color_scheme='light')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('https://**', lambda route: route.continue_() if route.request.url.startswith(home) else route.abort())
    page.goto(home)
    page.evaluate('document.fonts.ready')
    check_drawing(page)
    page.set_viewport_size({'width': 1440, 'height': 900})
    check_cities(page)
    check_drawing(page)
    coffee = page.locator('.desk-coffee')
    coffee.click()
    expect(page.locator('.coffee-clean')).to_be_visible()
    expect(coffee).to_have_attribute('aria-pressed', 'true')
    page.locator('.coffee-clean').click()
    expect(coffee).to_have_attribute('aria-pressed', 'false')
    expect(page.locator('.coffee-splashes')).to_be_hidden()

    camera = page.locator('.studio-link--footprint')
    darkroom = page.locator('.studio-darkroom')
    expect(page.locator('#studio-camera-menu')).to_have_count(0)
    expect(camera).to_contain_text('足迹', use_inner_text=True)
    expect(darkroom).to_contain_text('暗房', use_inner_text=True)
    darkroom.click()
    page.wait_for_url(urljoin(home, 'tools/darkroom/'))
    page.go_back()
    camera.press('Enter')
    expect(page.locator('.studio-camera__back')).to_have_css('opacity', '1')
    expect(page.locator('.studio-intro')).to_have_css('opacity', '0')
    page.keyboard.press('Escape')
    expect(page.locator('.studio-exit')).to_be_hidden()

    page.set_viewport_size({'width': 1280, 'height': 800})
    for name, route in routes.items():
        page.locator(f'.studio-link--{name} .studio-object').click()
        page.wait_for_url(urljoin(home, route))
        expect(page.locator('html.studio-arrival')).to_have_count(1)
        page.go_back()
        expect(page.locator('.studio-exit')).to_be_hidden()

    page.emulate_media(reduced_motion='reduce')
    camera.locator('.studio-tag').click()
    page.wait_for_url(urljoin(home, 'plogs/'))
    assert not page.locator('html.studio-arrival').count()
    page.locator('.site-brand').click()
    page.wait_for_url(home)
    check_view(page, 'london', 'night', False)
    page.evaluate("localStorage.setItem('studio-city', 'unknown')")
    page.reload()
    check_view(page, 'shenzhen', 'night', False)
    page.locator('#language-toggle button').click()
    nav_darkroom = page.locator('.site-links a[href$="/tools/darkroom/"]')
    expect(nav_darkroom).to_contain_text('Darkroom', use_inner_text=True)
    nav_darkroom.press('Enter')
    page.wait_for_url(urljoin(home, 'tools/darkroom/'))
    page.go_back()
    page.goto(urljoin(home, 'projects/'))
    page.locator('#project-archive a[href$="/tools/darkroom/"]').click()
    page.wait_for_url(urljoin(home, 'tools/darkroom/'))

    plain = browser.new_page(java_script_enabled=False)
    plain.route('https://**', lambda route: route.continue_() if route.request.url.startswith(home) else route.abort())
    plain.goto(home)
    plain.locator('.site-links a[href$="/tools/darkroom/"]').click()
    plain.wait_for_url(urljoin(home, 'tools/darkroom/'))
    plain.go_back()
    plain.locator('.studio-link--footprint .studio-object').click()
    plain.wait_for_url(urljoin(home, 'plogs/'))
    plain.close()
    assert not errors, errors
    browser.close()
    print('PASS: 3 cities × 2 themes × 2 orientations, clock controls, homepage logo, hit targets, coffee, camera, navigation and reduced motion.')
