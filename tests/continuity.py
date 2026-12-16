from playwright.sync_api import sync_playwright
from bot import GAME,PROFILE
from fonts import fontroute
with sync_playwright() as p:
 b=p.chromium.launch()
 page=b.new_page(viewport={'width':390,'height':860})
 fontroute(page)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script(PROFILE.replace('runs:[]',"runs:[],terms:'9999'"))
 page.goto(GAME)
 def H(a,**kw):page.evaluate('([a,d])=>Shift.ui._handlers[a]({dataset:d})',[a,kw])
 H('pick-case',id='medsurg-4w-1');H('new')
 if page.evaluate('Shift.ui._ui.intro!=null'):H('intro-go')
 H('h-done');H('rank-submit');H('rank-go')
 for _ in range(5): H('catchup')
 social=page.evaluate("Shift.ui._state().inbox.filter(m=>m.social)")
 assert len(social)==1
 message=social[0]['id']
 H('reply',m=str(message),i='0')
 count=page.evaluate('Shift.ui._state().inbox.length')
 H('reply',m=str(message),i='0')
 assert page.evaluate('Shift.ui._state().inbox.length')==count
 H('catchup')
 assert page.evaluate('Shift.ui._state().inbox.filter(m=>m.social).length')==1
 H('end-yes')
 profile=lambda:page.evaluate("JSON.parse(localStorage.getItem('theshift.profile.v1'))")
 assert profile()['continuity']['shifts']==1
 assert len(profile()['continuity']['patients'])==4
 H('end-yes')
 assert profile()['continuity']['shifts']==1
 H('home')
 page.locator('.continuity').wait_for()
 assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
 page.screenshot(path='/tmp/continuity.jpg',full_page=True)
 H('pick-case',id='medsurg-4w-1');H('new')
 if page.evaluate('Shift.ui._ui.intro!=null'):H('intro-go')
 H('h-done');H('rank-submit');H('rank-go');H('goto',pid='414')
 page.locator('.recall').wait_for()
 H('reset-yes')
 assert 'continuity' not in profile()
 assert not errors,errors
 print('Continuity persistence, duplicate settlement, replay, mobile layout and reset passed')
 b.close()
