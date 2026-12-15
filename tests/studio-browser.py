"""Run against a local preview with Python Playwright and Chromium installed."""
import sys
from urllib.parse import urljoin

from playwright.sync_api import expect, sync_playwright

home = (sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4000').rstrip('/') + '/'
routes = {'about': 'about/', 'cv': 'cv/', 'projects': 'projects/',
          'publications': 'publications/', 'footprint': 'plogs/'}


def check_drawing(page):
    # The drawing proportions and each physical target must survive resizing.
    for width, height in [(1440, 900), (3840, 1080), (820, 820), (768, 1024),
                          (320, 568), (844, 390), (390, 844)]:
        page.set_viewport_size({'width': width, 'height': height})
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
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('https://**', lambda route: route.continue_() if route.request.url.startswith(home) else route.abort())
    page.goto(home)
    page.evaluate('document.fonts.ready')
    check_drawing(page)
    page.locator('#theme-toggle button').click()
    page.locator('#language-toggle button').click()
    check_drawing(page)
    coffee = page.locator('.desk-coffee')
    coffee.click()
    expect(page.locator('.coffee-clean')).to_be_visible()
    expect(coffee).to_have_attribute('aria-pressed', 'true')
    page.locator('.coffee-clean').click()
    expect(coffee).to_have_attribute('aria-pressed', 'false')
    expect(page.locator('.coffee-splashes')).to_be_hidden()

    page.locator('.studio-link--footprint .studio-object').click()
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
    page.locator('.studio-link--footprint .studio-tag').click()
    page.wait_for_url(urljoin(home, 'plogs/'))
    assert not page.locator('html.studio-arrival').count()
    assert not errors, errors
    browser.close()
    print('PASS: responsive hit targets, coffee, camera, navigation, Back and reduced motion.')
