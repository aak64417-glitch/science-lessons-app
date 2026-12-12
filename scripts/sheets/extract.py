import asyncio,json,sys
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1210,'height':700})
    for lid in sys.argv[1:]:
      await pg.goto(f'http://localhost:8765/lessons/{lid}.html'); await pg.wait_for_timeout(2000)
      d=await pg.evaluate("""(()=>{const L=window.LESSON;const strip=s=>String(s||'').replace(/<[^>]+>/g,'');return {id:L.id,title:L.title,goals:L.goals.map(g=>({id:g.id,no:g.no,t:g.t})),screens:L.screens.map(s=>({id:s.id,title:strip(s.title),goal:s.goal,page:s.page,gq:strip(s.gq),st:s.st,cards:(s.cards||[]).map(c=>[strip(c[0]),(c[1]||[]).map(strip)]),checks:(s.checks||[]).map(q=>({q:strip(q.q),o:q.o.map(strip),a:q.a})),say:s.say})),ant:(typeof ANT!=='undefined'?ANT.map(a=>a[0]):null)}})()""")
      json.dump(d,open(f'/home/claude/sheets/data/{lid}.json','w'),ensure_ascii=False,indent=0)
      print(lid,len(d['screens']),sum(1 for s in d['screens'] if s['st']))
    await b.close()
asyncio.run(main())
