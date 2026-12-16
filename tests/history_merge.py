from playwright.sync_api import sync_playwright
from bot import GAME,PROFILE
from fonts import fontroute
with sync_playwright() as p:
 b=p.chromium.launch()
 page=b.new_page()
 fontroute(page)
 page.add_init_script(PROFILE)
 page.goto(GAME)
 result=page.evaluate('''() => {
 const a={runs:[],xp:100,settings:{},continuity:{shifts:2,patients:{a:{name:'A',at:1,visits:2},b:{name:'B',at:2,visits:1}},team:{luis:{name:'Luis',shifts:2,tasks:3}}}};
 const b={runs:[],xp:200,settings:{},continuity:{shifts:3,patients:{a:{name:'A updated',at:3,visits:1},c:{name:'C',at:4,visits:1}},team:{luis:{name:'Luis',shifts:3,tasks:2}}}};
 const merge=Shift.cloud._merge;
 const out=merge(a,b).continuity;
 return {out, repeated:merge(merge(a,b),b).continuity, original:a.continuity.patients.a.name};
 }''')
 h=result['out']
 assert len(h['patients'])==3
 assert h['patients']['a']['name']=='A updated'
 assert h['patients']['a']['visits']==2
 assert h['team']['luis']['tasks']==3 and h['shifts']==3
 assert h==result['repeated'] and result['original']=='A'
 print('History merge preserves patients, latest outcomes and counters without duplicate sync gains')
 b.close()
