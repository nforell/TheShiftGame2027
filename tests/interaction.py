"""Check triage dragging, next-call choice and the cost of a bedside exam."""
from playwright.sync_api import sync_playwright
from fonts import fontroute
from bot import PROFILE,GAME

with sync_playwright() as p:
    browser=p.chromium.launch()
    for w in (1280,390):
        page=browser.new_page(viewport={'width':w,'height':860},has_touch=w<500)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        fontroute(page)
        page.add_init_script(PROFILE.replace('runs:[]',"runs:[],terms:'9999'"))
        page.goto(GAME)
        page.set_default_timeout(6000)
        def H(a,**kw): page.evaluate("([a,d])=>Shift.ui._handlers[a]({dataset:d})",[a,kw])
        def drag(target):
            handle=page.locator('[data-handle]')
            handle.evaluate("el=>el.scrollIntoView({block:'center'})")
            page.wait_for_timeout(200)
            def center(loc):
                box=loc.bounding_box()
                return [box['x']+box['width']/2,box['y']+box['height']/2]
            x,y=center(handle)
            X,Y=center(page.locator(target).first)
            assert 0<=X<w and 0<=Y<860,(x,y,X,Y)
            if w<500:
                session=page.context.new_cdp_session(page)
                for event,points in [('touchStart',[dict(x=x,y=y)]),('touchMove',[dict(x=X,y=Y)]),('touchEnd',[])]:
                    session.send("Input.dispatchTouchEvent",dict(type=event,touchPoints=points))
                session.detach()
            else:
                page.mouse.move(x,y)
                page.mouse.down()
                page.mouse.move(X,Y,steps=5)
                page.mouse.up()
            page.wait_for_timeout(250)
        H('dr-start',k='mix')
        deck=lambda:page.evaluate("Shift.ui._ui.dr.deck.map(x=>x.id)")
        before=deck()
        drag('.dr-pt')
        page.wait_for_selector('.next-call')
        other=page.locator('.next-call button').last
        selected=int(other.get_attribute('data-jump'))
        other.press('Enter')
        page.wait_for_timeout(200)
        assert sorted(before)==sorted(deck()) and deck()[1]==before[selected]
        H('dr-quit')
        H('pick-case',id='medsurg-4w-1')
        H('new')
        if page.evaluate('Shift.ui._ui.intro!=null'): H('intro-go')
        H('h-done');H('rank-submit');H('rank-go');H('goto',pid='414');H('dock',id='assess')
        clock=lambda:page.evaluate("Shift.ui._state().t")
        time=clock()
        drag('.exam-point[data-id=resp]')
        page.wait_for_selector('.exam-choice button')
        assert clock()==time
        page.locator('.exam-lines circle:nth-of-type(3)').click()
        assert clock()==time
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.locator('.exam-choice button[data-sys=cardiac]').click()
        assert clock()==time+3
        assert page.evaluate("Shift.ui._state().p['414'].assessAt.cardiac!=null")
        assert not errors,errors
        print(w,'passed')
        page.close()
    browser.close()
