import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
const out='/home/ubuntu/streetpenalty_visual_tests/missing-elements'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH??'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']})
const context=await browser.newContext({viewport:{width:416,height:848},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'fr-FR'})
const page=await context.newPage(); const errors=[]
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())}); page.on('pageerror',e=>errors.push(String(e)))
async function cap(name){await page.screenshot({path:`${out}/${name}.png`});console.log(name,await page.evaluate(()=>({mode:window.__game?.game?.mode,streak:window.__game?.game?.run?.streak,success:window.__game?.game?.run?.lastSuccess,collectDisabled:document.querySelector('.hud-collect')?.disabled,promo:document.querySelector('.screen-hud')?.classList.contains('is-promo-open'),menu:document.querySelector('.screen-hud')?.classList.contains('is-menu-open'),exit:document.querySelector('.screen-hud')?.classList.contains('is-exit-open'),collect:document.querySelector('.screen-hud')?.classList.contains('is-collecting')})))}
try{
	 await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'}); await page.waitForSelector('[data-screen="hud"].is-active'); await page.waitForSelector('.screen-hud.is-intro-tutorial'); await cap('01-tutorial-after-loading')
	 await page.locator('[data-action="tutorial-start"]').click(); await page.evaluate(()=>window.__game.ui.show('countries')); await page.locator('[data-country="fr"]').click(); await page.locator('[data-action="confirm-country"]').click(); await page.waitForFunction(()=>window.__game?.game?.mode==='playing'); await cap('02-ready-corrected')
 const shot=async(target)=>{await page.locator(`[data-target="${target}"]`).click({force:true}); await page.waitForFunction(()=>window.__game?.game?.mode==='result'); await page.waitForFunction(()=>window.__game?.game?.mode==='playing'&&window.__game?.game?.run?.target===-1)}
 await shot(0); await shot(2); await page.waitForTimeout(650); await cap('03-no-promo-after-two-shots')
 await page.evaluate(()=>{const {game,ui}=window.__game; game.mode='playing'; game.run.streak=2; ui.updateHud()}); await page.locator('[data-action="collect"]').click(); await page.waitForTimeout(300); await cap('04-cashout')
 await page.waitForTimeout(2100); await page.locator('[data-action="menu-open"]').click(); await cap('05-menu')
 await page.locator('[data-action="menu-exit"]').click(); await cap('06-exit-confirm')
 await page.locator('[data-action="exit-cancel"]').click(); await page.locator('.menu-panel [data-action="menu-close"]').click(); await page.locator('[data-action="menu-open"]').click(); await page.locator('[data-action="menu-bet"]').click(); await cap('07-bet-settings')
 if(errors.length) throw new Error(errors.join('\n')); console.log(JSON.stringify({ok:true,out},null,2))
}finally{await context.close();await browser.close()}
