import { chromium } from "playwright";
import http from "node:http";
import {readFile,stat} from "node:fs/promises";
import {resolve,extname} from "node:path";
import assert from "node:assert/strict";
import {pages,legacyRedirects} from "../src/seo.js";
import {contentByPath,serviceParents} from "../src/contentIndex.js";
const root=resolve("dist"),types={".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".json":"application/json",".jpg":"image/jpeg",".png":"image/png",".svg":"image/svg+xml",".webm":"video/webm",".txt":"text/plain",".xml":"application/xml"};
const server=http.createServer(async(req,res)=>{
 try{
 const url=new URL(req.url,"http://127.0.0.1"),path=decodeURIComponent(url.pathname);
 if(legacyRedirects[path]){res.writeHead(301,{location:legacyRedirects[path]+url.search});res.end();return;}
 // Serve the exact generated documents and media, without exposing or invoking PHP.
 let file=path==="/"?root+"/index.html":pages[path]?root+"/_route-pages"+path+".html":resolve(root,"."+path);
 if(!file.startsWith(root+"/"))throw Error("invalid path");
 let status=200;
 if(!pages[path]&&(!(await stat(file).catch(()=>null))?.isFile()||path.startsWith("/api/")||path.startsWith("/_route-pages/"))){file=root+"/_route-pages/404.html";status=404;}
 const bytes=await readFile(file);res.writeHead(status,{"content-type":types[extname(file)]??"application/octet-stream"});res.end(bytes);
 }catch{res.writeHead(500);res.end("test server error");}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const base="http://127.0.0.1:"+server.address().port;
let browser;
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:["--no-sandbox"]});
 const desktop=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:"reduce"});
 // Avoid external analytics calls and consent/cookie side effects in the isolated test.
 await desktop.route("**/*",route=>route.request().url().startsWith(base)?route.continue():route.abort());
 for(const path of Object.keys(pages)){
  const r=await desktop.goto(base+path,{waitUntil:"domcontentloaded"});assert.equal(r.status(),200,path);
  await desktop.locator("button.toggle-nav").waitFor({state:"visible"});
  await desktop.locator("h1").first().waitFor();
  assert.equal(await desktop.locator("h1").count(),1,path);
  if(contentByPath[path]){
   assert.equal(await desktop.locator("h1").first().textContent(),contentByPath[path].h1,path);
   const copy=await desktop.locator("main.bd-page").textContent();
   for(const block of contentByPath[path].blocks){assert.ok(copy.includes(block.text),path+" rendered "+block.text.slice(0,40));if(block.answer)assert.ok(copy.includes(block.answer),path+" rendered FAQ");}
  }
  const width=await desktop.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth}));
  assert.ok(width.scroll<=width.viewport+1,path+" desktop overflow "+JSON.stringify(width));
  assert.equal(await desktop.locator("meta[name=description]").count(),1,path);
 }
 await desktop.goto(base+"/");await desktop.getByRole("button",{name:"Menu",exact:true}).click();
 await desktop.locator("#blorence-menu").getByRole("link",{name:"Services",exact:true}).click();
 await desktop.waitForURL(base+"/services");
 await desktop.getByRole("link",{name:"Explore website development ↗",exact:true}).click();
 await desktop.waitForURL(base+"/services/website-development");
 await desktop.getByRole("link",{name:"Discuss your project →",exact:true}).first().click();
 await desktop.waitForURL(base+"/contact");assert.equal(await desktop.locator("input[name=phoneNumber]").getAttribute("required"),null);
 assert.equal(await desktop.locator('input[name="investment"][value="Not sure / discuss in another currency"]').count(),1);
 assert.equal(await desktop.locator('form a[href="/privacy&policy"]').count(),1);
 // No form submit, no production API access.
 await desktop.close();
 const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:"reduce"});
 await mobile.route("**/*",route=>route.request().url().startsWith(base)?route.continue():route.abort());
 for(const path of ["/","/services",...serviceParents.map(x=>x.path),"/services/website-development/shopify-development","/services/ui-ux-product-design/prototyping","/portfolio","/portfolio/dkacservice","/archive","/about","/contact","/career","/T&C","/privacy&policy"]){
  const r=await mobile.goto(base+path,{waitUntil:"domcontentloaded"});assert.equal(r.status(),200,path);await mobile.locator("button.toggle-nav").waitFor({state:"visible"});await mobile.locator("h1").first().waitFor();
  const w=await mobile.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth,grid:document.querySelector(".bd-card-grid")?getComputedStyle(document.querySelector(".bd-card-grid")).gridTemplateColumns:null}));
  assert.ok(w.scroll<=w.viewport+1,path+" mobile overflow "+JSON.stringify(w));
  if(w.grid)assert.equal(w.grid.trim().split(/\s+/).length,1,path+" mobile cards");
 }
 await mobile.goto(base+"/services");await mobile.getByRole("button",{name:"Menu",exact:true}).click();const mobileService=mobile.locator("#blorence-menu").getByRole("link",{name:"Website Development",exact:true});
 await mobileService.waitFor({state:"visible",timeout:5000});
 await mobileService.click();await mobile.waitForURL(base+"/services/website-development");
 await mobile.close();
 const result=await fetch(base+"/work-monkeybun?ref=qa",{redirect:"manual"});assert.equal(result.status,301);assert.equal(result.headers.get("location"),"/portfolio/monkeybun?ref=qa");
 assert.equal((await fetch(base+"/missing-real-route")).status,404);
 console.log("Desktop: 49 pages; mobile: 18 representative pages; hub/detail/CTA/form, metadata, redirects, 404 verified with Chromium.");
}finally{await browser?.close();await new Promise(r=>server.close(r))}
