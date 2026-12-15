"""Exercise animated portraits and the live room, including reduced motion."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from fonts import fontroute

game = (Path(__file__).resolve().parents[1] / 'dist/the-shift.html').as_uri()
with sync_playwright() as p:
    browser = p.chromium.launch()
    for width, motion in [(1280, 'no-preference'), (390, 'reduce')]:
        page = browser.new_page(viewport={'width': width, 'height': 840}, reduced_motion=motion)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        fontroute(page)
        page.add_init_script("""localStorage.setItem('theshift.profile.v1',JSON.stringify({
          runs:[],terms:'9999',seen:{orient:1,'coach:station':1,'coach:room':1},
          settings:{sound:'off',music:'off',motion:'full'}}))""")
        page.goto(game)
        def act(name, **data):
            page.evaluate('([a,d]) => Shift.ui._handlers[a]({dataset:d})', [name, data])
        act('shifts')
        assert page.locator('.sc.on [data-rig]').count()
        act('pick-case', id='medsurg-4w-1')
        act('new')
        if page.evaluate('Shift.ui._ui.intro!=null'):
            act('intro-go')
        for action in ['h-done', 'rank-submit', 'rank-go']:
            act(action)
        act('goto', pid='414')
        patient = page.locator('svg.scene .pt')
        assert patient.locator('.r-hand').count() == 2
        assert page.locator('svg.scene .rounding').evaluate(
            'el => getComputedStyle(el).animationName'
        ) == ('none' if motion == 'reduce' else 'pass-door')
        if motion == 'no-preference':
            for part in ['.r-head', '.r-torso', '.r-blanket']:
                before = patient.locator(part).get_attribute('transform')
                page.wait_for_function("""([part, before]) =>
                    document.querySelector('svg.scene .pt '+part).getAttribute('transform') !== before""",
                    arg=[part, before], timeout=4000)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert not errors, errors
        page.close()
        print(width, motion, 'ok')
    browser.close()
