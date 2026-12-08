import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page()
    await pg.goto('http://localhost:5055/pagina.html');await pg.wait_for_timeout(15000)
    print(await pg.evaluate("()=>Object.fromEntries(Object.entries(P).map(([k,v])=>[k,{st:v.getPlayerState&&v.getPlayerState(),idx:v.getPlaylistIndex&&v.getPlaylistIndex(),len:(v.getPlaylist&&v.getPlaylist()||[]).length,t:v.getCurrentTime&&Math.round(v.getCurrentTime()),hist:R[k]}]))"))
    await b.close()
asyncio.run(main())
