import asyncio,json,urllib.request
from playwright.async_api import async_playwright
URL='http://localhost:5055/jogos/simasclub/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--disable-features=LocalNetworkAccessChecks,PrivateNetworkAccessSendPreflights,BlockInsecurePrivateNetworkRequests,LocalNetworkAccessPermissionPrompt']);ctx=await b.new_context(viewport={'width':1280,'height':860});pg=await ctx.new_page()
    log=[];pg.on('console',lambda m:log.append('console '+m.type+': '+m.text[:300]));pg.on('pageerror',lambda e:log.append('ERRO '+str(e)[:300]))
    async def patch(route):
      r=await route.fetch();s=await r.text()
      s=s.replace("NET={au:firebase.auth(),fs:firebase.firestore()","firebase.auth().useEmulator('http://localhost:9099');firebase.firestore().useEmulator('localhost',8080);NET={au:firebase.auth(),fs:firebase.firestore()")
      s=s.replace("requestAnimationFrame(frame);","requestAnimationFrame(frame);window.__d=()=>({conta,mode,me:!!me,temDoc:NET&&NET.temDoc,uid:NET&&NET.uid});",1)
      await route.fulfill(response=r,body=s)
    await pg.route('**/jogos/simasclub/',patch)
    await pg.goto(URL);await pg.wait_for_timeout(2500)
    async def passo(n):
      vis=await pg.evaluate("()=>[...document.querySelectorAll('#ed .step,[id^=st]')].filter(e=>e.offsetParent).map(e=>e.id).join(',')")
      print('ERRS',await pg.evaluate("()=>[nErr.textContent,lErr.textContent]"));print('PASSO',n,'| visiveis:',vis,'| estado:',json.dumps(await pg.evaluate('()=>__d()'))[:300])
    await passo('abriu')
    await pg.click('#toNew');await pg.fill('#nNick','testezin');await pg.fill('#nPw','1234');await pg.fill('#nPw2','1234')
    await pg.click('#fNew button.pri');await pg.wait_for_timeout(2500);await passo('criou conta')
    print('\n'.join(log[-30:]));await pg.click('#go');await pg.wait_for_timeout(500);await passo('montou personagem')
    for i in range(5):
      await pg.locator('#qopts .qo').nth(1).click();await pg.wait_for_timeout(500)
    await pg.click('#qgo');await pg.wait_for_timeout(3000);await passo('terminou perfil')
    print('TOASTS',await pg.evaluate("()=>[...document.querySelectorAll('.toast,#toast')].map(e=>e.textContent)"))
    req=urllib.request.Request('http://localhost:8080/v1/projects/simasfitness2/databases/(default)/documents/club',headers={'Authorization':'Bearer owner'})
    print('BANCO club:',urllib.request.urlopen(req).read().decode()[:1500])
    await pg.reload();await pg.wait_for_timeout(4000);await passo('recarregou')
    print('\n'.join(log[-40:]))
    await b.close()
asyncio.run(main())
