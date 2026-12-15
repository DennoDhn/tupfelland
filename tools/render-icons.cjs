// Rendert die PNG-Icons aus den SVGs (benötigt Playwright und einen lokalen Server auf Port 8765).
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
for (const [src,size,out] of [['icon-maskable.svg',180,'apple-touch-icon.png'],['icon.svg',192,'icon-192.png'],['icon.svg',512,'icon-512.png'],['icon-maskable.svg',512,'icon-maskable-512.png']]){
 await p.setViewportSize({width:size,height:size});
 await p.goto('http://localhost:8765/icons/'+src);await p.waitForTimeout(300);
 await p.screenshot({path:'/home/user/tupfelland/icons/'+out,omitBackground:true});
}
await b.close();})();
