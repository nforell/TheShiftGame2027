"""Triage, the two exits from report, and the first-visit debrief."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from bot import GAME, PROFILE
from fonts import fontroute

audit = Path(__file__).with_name('audit.js').read_text()
with sync_playwright() as p:
    browser = p.chromium.launch()
    for width, theme in [(1280, 'light'), (390, 'dark')]:
        page = browser.new_page(viewport={'width':width, 'height':860})
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        fontroute(page)
        page.add_init_script(PROFILE.replace("theme:'light'", f"theme:'{theme}'").replace('runs:[]', "runs:[],terms:'9999'"))
        page.goto(GAME)
        def act(name, **data):
            page.evaluate('([a,d])=>Shift.ui._handlers[a]({dataset:d})',[name,data])
        def state(key):
            return page.evaluate('Shift.ui._state().' + key)
        act('pick-case', id='medsurg-4w-1')
        act('new')
        if page.evaluate('Shift.ui._ui.intro!=null'):
            act('intro-go')
        act('flag',k='414:2')
        act('h-done')
        page.evaluate("Shift.ui._ui.rank=['416','414','412','418']")
        act('rank-submit')
        page.wait_for_timeout(350)
        check=page.evaluate(audit)
        assert not check['overflow'] and not check['overlap'], check
        if width>700:
            page.click('[data-act=rank-go][data-pid]')
            page.wait_for_selector('.roomv')
            assert state('loc')=='416' and state('t')==16
            act('back')
        else:
            page.click('[data-act=rank-go]:not([data-pid])')
            page.wait_for_selector('.rounds')
            assert state('t')==15
        page.wait_for_timeout(240)
        assert page.locator('.visit').count()==4
        assert page.locator('.visit').first.get_attribute('data-pid')=='416'
        assert page.locator('.visit-note').count()
        assert page.locator('.visit-obs').count()
        assert not page.locator('.cmd-go').is_visible()
        for w in [width,320,768,1081]:
            page.set_viewport_size({'width':w,'height':860})
            page.wait_for_timeout(120)
            result=page.evaluate(audit)
            assert not result['overflow'] and not result['overlap'], (w,result)
        page.set_viewport_size({'width':width,'height':860})
        t=state('t')
        page.click('.suggest summary')
        assert page.locator('.cmd-go').is_visible() and state('t')==t
        page.locator('[data-pid="412"].visit').press('Enter')
        page.wait_for_selector('.roomv')
        assert state('loc')=='412' and state('t')==t+1
        act('back')
        act('end-yes')
        page.wait_for_selector('.route')
        text=page.locator('.route').inner_text()
        assert '416 → 414 → 412 → 418' in text and 'What changed' in text, text
        assert not errors, errors
        print(width, 'passed')
        page.close()
    browser.close()
