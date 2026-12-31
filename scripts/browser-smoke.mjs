import {chromium} from "playwright";
import http from "node:http";
import {readFile,stat,mkdir} from "node:fs/promises";
import {resolve,extname} from "node:path";
import assert from "node:assert/strict";
import {moduleForPath} from "../src/routeCatalog.js";
import {pages,legacyRedirects} from "../src/seo.js";
import {contentByPath,serviceParents} from "../src/contentIndex.js";
const root=resolve("dist"),types={".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".json":"application/json",".jpg":"image/jpeg",".jpeg":"image/jpeg",".png":"image/png",".webp":"image/webp",".svg":"image/svg+xml",".webm":"video/webm",".mp4":"video/mp4",".woff2":"font/woff2",".txt":"text/plain",".xml":"application/xml"};
const server=http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,"http://127.0.0.1"),path=decodeURIComponent(url.pathname);
  if(legacyRedirects[path]){res.writeHead(301,{location:legacyRedirects[path]+url.search});return res.end();}
  let file=path==="/"?root+"/index.html":path==="/admin/leads"?root+"/_route-pages/admin-leads.html":pages[path]?root+"/_route-pages"+path+".html":resolve(root,"."+path);
  if(!file.startsWith(root+"/"))throw Error("invalid path");
  let code=200;
  if(!pages[path]&&(!(await stat(file).catch(()=>null))?.isFile()||path.startsWith("/api/")||path.startsWith("/_route-pages/"))){file=root+"/_route-pages/404.html";code=404;}
  res.writeHead(code,{"content-type":types[extname(file)]??"application/octet-stream"});res.end(await readFile(file));
 }catch{res.writeHead(500);res.end("test server error")}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const base="http://127.0.0.1:"+server.address().port;
const manifest=JSON.parse(await readFile("dist/.vite/manifest.json","utf8"));
const appErrors=[];
function monitor(page){
 page.on("pageerror",error=>appErrors.push({path:page.url(),message:error.message}));
 page.on("console",message=>{
  const url=message.location().url||"",text=message.text();
  // The harness blocks vendors and deliberately simulates a failed enquiry.
  if(message.type()==="error"&&url.startsWith(base)&&!(url.includes("/api/leads.php?action=submit")&&/503/.test(text)))appErrors.push({path:page.url(),message:text,url});
  if(["warning","error"].includes(message.type())&&/GSAP target.*not found|Element not found|Minified React error|Invalid property/.test(text))appErrors.push({path:page.url(),message:text,url});
 });
 page.on("response",response=>{if(response.url().startsWith(base+"/assets/")&&response.status()>=400)appErrors.push({path:page.url(),message:`Asset ${response.status()}: ${response.url()}`});});
}
async function verifyRouteDownloads(page,path){
 const m=manifest["src/"+moduleForPath(path).slice(2)];
 const requests=await page.evaluate(()=>performance.getEntriesByType("resource").map(r=>new URL(r.name).pathname));
 assert.ok(requests.includes("/"+m.file),path+" requested specific route entry");
 const allowed=new Set();const walk=key=>{if(allowed.has(key))return;allowed.add(key);for(const dep of manifest[key].imports||[])walk(dep);};walk("src/"+moduleForPath(path).slice(2));
 const unexpected=Object.entries(manifest).filter(([key,entry])=>entry.isDynamicEntry&&!allowed.has(key)&&requests.includes("/"+entry.file));
 assert.deepEqual(unexpected.map(([k])=>k),[],path+" did not download unrelated route JS");
}

async function verifyAnonymousAbout(page,label) {
 const section=page.locator(".about-founder-wrap");
 await section.waitFor({state:"visible"});
 assert.equal(await section.locator("img").count(),0,"no founder portraits");
 assert.equal(await section.locator("h2").count(),2);
 assert.match(await page.locator(".about-page").textContent(),/Founder, Blorence Design/);
 assert.doesNotMatch(await page.locator(".about-page").textContent(),/srinithi|magesh/i,"no founder names on About");
 assert.equal(await page.locator('.about-page a[href*="magesh"],.about-page a[href*="srinithi"],.about-page a[href*="sri-nithi"]').count(),0,"no personal links");
 assert.ok(await section.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&el.scrollWidth<=el.clientWidth+1&&[...el.querySelectorAll("h2,p,blockquote")].every(x=>x.scrollWidth<=x.clientWidth+1);}),label+" founder section fits viewport");
 await section.screenshot({path:"qa-screenshots/"+label+"-about-founders.png"});
}

const originals={"/":".hero-container","/portfolio":".drag-title","/about":".aboutPage-hero-container","/contact":".contact-form","/career":".career-container-hero","/archive":".dynamic-container","/T&C":"h1","/privacy&policy":"h1"};
for(const p of Object.keys(pages).filter(p=>p.startsWith("/portfolio/")))originals[p]=".portfolio-work-container-main";
let browser;
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:["--no-sandbox"]});
 await mkdir("qa-screenshots",{recursive:true});
 // Cold-load layout stability: delay poster and video metadata while the
 // page remains visible; measure navigation CLS, not intentional scrolling.
 for(const viewport of [{width:1366,height:936},{width:1920,height:1080},{width:390,height:844}]){
  const stable=await browser.newPage({viewport,reducedMotion:"no-preference",isMobile:viewport.width<640,deviceScaleFactor:1,hasTouch:viewport.width<640});
  monitor(stable);
  await stable.addInitScript(()=>{
   window.__layoutShifts=[];
   new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.__layoutShifts.push({value:e.value,time:e.startTime,nodes:e.sources.map(s=>s.node?.className?.baseVal??s.node?.className??s.node?.nodeName)});}).observe({type:"layout-shift",buffered:true});
  });
  await stable.route("**/*",async route=>{
   const url=route.request().url();
   if(!url.startsWith(base))return route.abort();
   if(/td-tag-poster-.*\.webp/.test(url))await new Promise(r=>setTimeout(r,900));
   if(/blorence-intro-(desktop|mobile)-.*\.webm/.test(url))await new Promise(r=>setTimeout(r,1800));
   return route.continue();
  });
  await stable.goto(base+"/",{waitUntil:"domcontentloaded"});
  const frame=stable.locator(".full-screen-vedio");
  await frame.waitFor({state:"visible"});
  const before=await frame.boundingBox();
  await stable.locator(".loading-screen").waitFor({state:"detached",timeout:15000});
  await stable.waitForFunction(()=>document.querySelector(".full-screen-video")?.videoWidth>0,{},{timeout:15000});
  await stable.evaluate(()=>document.fonts.ready);
  await stable.waitForTimeout(600);
  const after=await frame.boundingBox();
  assert.ok(before&&after&&Math.abs(before.width-after.width)<1&&Math.abs(before.height-after.height)<1,"poster/video frame remains stable: "+JSON.stringify({viewport,before,after}));
  const entries=await stable.evaluate(()=>window.__layoutShifts);
  let cls=0,session=0,start=0,previous=-Infinity;
  for(const e of entries){if(e.time-previous>=1000||e.time-start>=5000){session=0;start=e.time;}session+=e.value;cls=Math.max(cls,session);previous=e.time;}
  console.log("Homepage CLS "+viewport.width+"x"+viewport.height+": "+cls.toFixed(4)+" "+JSON.stringify(entries));
  assert.ok(cls<=.1,"homepage CLS good threshold "+viewport.width+"x"+viewport.height+": "+JSON.stringify({cls,entries}));
  await stable.screenshot({path:"qa-screenshots/home-cls-"+viewport.width+".png"});
  await stable.close();
 }
 const desktop=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:"reduce"});
 monitor(desktop);
 await desktop.route("**/*",route=>route.request().url().startsWith(base)?route.continue():route.abort());
 // Tracking is blocked unless a visitor opts in; test the real control with vendors blocked.
 await desktop.goto(base+"/");
 await desktop.getByRole("button",{name:"Save choices"}).waitFor();
 const consentCount=(event)=>desktop.evaluate(e=>window.dataLayer?.filter(x=>x.event===e).length||0,event);
 const clarityEvent="blorence_clarity_consent_granted", marketingEvent="blorence_marketing_consent_granted", linkedinEvent="blorence_linkedin_consent_granted";
 assert.equal(await consentCount(clarityEvent),0);assert.equal(await consentCount(marketingEvent),0);
 await desktop.getByRole("button",{name:"No thanks"}).click();assert.equal(await consentCount(clarityEvent),0);assert.equal(await consentCount(marketingEvent),0);
 await desktop.goto(base+"/privacy&policy");await desktop.locator(".progress-bar").waitFor({state:"attached"});
 await desktop.getByRole("button",{name:"Manage optional tracking"}).click();
 await desktop.getByRole("checkbox",{name:/Session analytics/}).check();await desktop.getByRole("button",{name:"Save choices"}).click();
 await desktop.waitForFunction(()=>window.dataLayer?.some(x=>x.event==="blorence_clarity_consent_granted"));assert.equal(await consentCount(clarityEvent),1);assert.equal(await consentCount(marketingEvent),0);
 await desktop.goto(base+"/contact");assert.equal(await consentCount(clarityEvent),0);assert.equal(await consentCount(marketingEvent),0);
 await desktop.goto(base+"/privacy&policy");await desktop.locator(".progress-bar").waitFor({state:"attached"});
 await desktop.getByRole("button",{name:"Manage optional tracking"}).click();
 await desktop.getByRole("checkbox",{name:/Session analytics/}).uncheck();await desktop.getByRole("checkbox",{name:/Advertising measurement/}).check();
 await desktop.getByRole("button",{name:"Save choices"}).click();assert.equal(await consentCount(marketingEvent),0);
 await desktop.goto(base+"/");await desktop.waitForFunction(()=>window.dataLayer?.some(x=>x.event==="blorence_marketing_consent_granted"));assert.equal(await consentCount(marketingEvent),1);assert.equal(await consentCount(clarityEvent),0);
 await desktop.goto(base+"/contact");assert.equal(await consentCount(marketingEvent),0);
 await desktop.goto(base+"/?email=private%40example.com");await desktop.locator(".progress-bar").waitFor({state:"attached"});assert.equal(await consentCount(marketingEvent),0);
 await desktop.goto(base+"/privacy&policy");await desktop.locator(".progress-bar").waitFor({state:"attached"});await desktop.getByRole("button",{name:"Manage optional tracking"}).click();await desktop.getByRole("button",{name:"No thanks"}).click();
 await desktop.goto(base+"/");await desktop.locator(".progress-bar").waitFor({state:"attached"});assert.equal(await consentCount(clarityEvent),0);assert.equal(await consentCount(marketingEvent),0);
 assert.equal(await consentCount(linkedinEvent),0);
 await desktop.goto(base+"/privacy&policy");await desktop.locator(".progress-bar").waitFor({state:"attached"});
 await desktop.getByRole("button",{name:"Manage optional tracking"}).click();
 await desktop.getByRole("checkbox",{name:/LinkedIn website measurement/}).check();
 await desktop.getByRole("button",{name:"Save choices"}).click();assert.equal(await consentCount(linkedinEvent),0);
 await desktop.goto(base+"/services");await desktop.waitForFunction(()=>window.dataLayer?.some(x=>x.event==="blorence_linkedin_consent_granted"));assert.equal(await consentCount(linkedinEvent),1);assert.equal(await consentCount(marketingEvent),0);assert.equal(await consentCount(clarityEvent),0);
 for(const blocked of ["/contact","/career","/portfolio/kaelyncare","/portfolio/automotive-shopify-store","/portfolio/creative-designer-portfolio","/privacy&policy","/?email=private%40example.com"]){
  await desktop.goto(base+blocked);await desktop.locator(".progress-bar").waitFor({state:"attached"});assert.equal(await consentCount(linkedinEvent),0,blocked+" LinkedIn blocked");
 }
 await desktop.goto(base+"/privacy&policy");await desktop.locator(".progress-bar").waitFor({state:"attached"});await desktop.getByRole("button",{name:"Manage optional tracking"}).click();await desktop.getByRole("button",{name:"No thanks"}).click();
 await desktop.goto(base+"/");await desktop.locator(".progress-bar").waitFor({state:"attached"});assert.equal(await consentCount(linkedinEvent),0);


 for(const path of Object.keys(pages)){
  const r=await desktop.goto(base+path,{waitUntil:"domcontentloaded"});assert.equal(r.status(),200,path);
  await desktop.locator(".progress-bar").waitFor({state:"attached"});await desktop.locator("button.toggle-nav").waitFor({state:"visible"});await desktop.locator("h1").first().waitFor();
  // Wait for client React component to have mounted, not just prerendered markup.
  if(originals[path]){
   assert.equal(await desktop.locator(originals[path]).count(),1,path+" original layout");
   assert.equal(await desktop.locator(".bd-page,.bd-visual").count(),0,path+" replacement visuals");
  }else{
   const c=contentByPath[path];assert.equal(await desktop.locator("h1").first().textContent(),c.h1,path);
   const main=desktop.locator(".bd-service-page");const copy=await main.textContent();
   for(const b of c.blocks){assert.ok(copy.includes(b.text),path+" copy");if(b.answer)assert.ok(copy.includes(b.answer),path+" FAQ")}
   const w=await desktop.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth}));assert.ok(w.scroll<=w.viewport+1,path+" service overflow "+JSON.stringify(w));
  }
  assert.equal(await desktop.locator("h1").count(),1,path);
  if(["/","/services","/contact","/services/website-development/shopify-development"].includes(path))await verifyRouteDownloads(desktop,path);
  if(path==="/"){
   const hero=desktop.locator(".hero-title");
   assert.equal((await hero.textContent()).replace(/\s+/g," ").trim(),contentByPath["/"].h1);
   const fits=await hero.evaluate(el=>[...el.querySelectorAll(".hero-title-line-text")].every(c=>{const r=c.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1;}));
   assert.ok(fits,"desktop hero lines fit viewport");
  }
  assert.equal(await desktop.locator("meta[name=description]").count(),1,path);
  if(path==="/"){assert.equal(await desktop.locator(".full-screen-video").getAttribute("src"),null,"reduced-motion poster without video");}
  if(path==="/"){await desktop.waitForFunction(()=>[...document.querySelectorAll(".hero-title .hero-title-line-text")].every(el=>Number(getComputedStyle(el).opacity)>.95)&&Number(getComputedStyle(document.querySelector(".hero-text")).opacity)>.95);}
  if(path.startsWith("/services")){assert.ok(await desktop.locator(".bd-service-band-dark").count()>0,path+" dark band");assert.ok(await desktop.locator("svg.bd-service-icon").count()>0,path+" original SVG icons");assert.ok(await desktop.locator(".bd-service-project img").count()>0,path+" existing client images");}
  if(path==="/about")await verifyAnonymousAbout(desktop,"desktop");
  if(["/","/services","/portfolio/dkacservice","/portfolio/automotive-shopify-store","/portfolio/creative-designer-portfolio","/services/website-development/shopify-development","/services/technical-seo/seo-audit","/services/website-development/website-redesign","/locations/chennai"].includes(path))await desktop.screenshot({path:"qa-screenshots/desktop-"+(path.split("/").filter(Boolean).pop()||"home")+".png"});
 }
 // Exercise the new contextual links from the existing home and city entry
 // points and verify the actual contact destination without sending a lead.
 const seoAudit="/services/technical-seo/seo-audit",redesign="/services/website-development/website-redesign";
 await desktop.goto(base+"/");
 await desktop.locator(".progress-bar").waitFor({state:"attached"});
 await desktop.locator('.service-section a[href="/locations/chennai"]').click();
 await desktop.waitForURL(base+"/locations/chennai");
 await desktop.getByRole("heading",{name:"Web design & development in Chennai",level:1}).waitFor();
 await desktop.locator('.bd-service-section-content a[href="'+seoAudit+'"]').first().click();
 await desktop.waitForURL(base+seoAudit);
 await desktop.getByRole("heading",{name:"Technical SEO audit services in India",level:1}).waitFor();
 await desktop.locator('.bd-service-section-content a[href="'+redesign+'"]').first().click();
 await desktop.waitForURL(base+redesign);
 await desktop.getByRole("heading",{name:"Website redesign services in Chennai",level:1}).waitFor();
 await desktop.getByRole("link",{name:"Request a website redesign quote ↗",exact:true}).click();
 await desktop.waitForURL(base+"/contact");
 await desktop.locator(".contact-form").waitFor({state:"visible"});
 // Follow the real portfolio card and Shopify service proof link to the new case.
 await desktop.goto(base+"/portfolio");
 await desktop.locator(".progress-bar").waitFor({state:"attached"});
 await desktop.locator('a[href="/portfolio/automotive-shopify-store"]').first().click();
 await desktop.waitForURL(base+"/portfolio/automotive-shopify-store");
 await desktop.getByRole("heading",{name:"Automotive Parts Shopify Store",level:1,exact:true}).waitFor();
 assert.equal(await desktop.locator(".case-breadcrumb").getByText("Automotive Parts Shopify Store",{exact:true}).count(),1);
 assert.equal(await desktop.getByRole("link",{name:/Visit the live Shopify store/}).count(),0);
 assert.equal(await desktop.locator(".automotive-brand-hero img").count(),1,"actual website hero with client logo concealed");
 assert.ok(await desktop.locator(".portfolio-work-container-hero-text h1").evaluate(el=>{const cs=getComputedStyle(el);return el.clientHeight<=parseFloat(cs.lineHeight)+2&&el.scrollWidth<=el.clientWidth+2}),"DK-style one-line desktop hero heading");
 assert.ok(await desktop.locator(".portfolio-work-container-hero-video").evaluate(el=>{const r=el.getBoundingClientRect();return Math.abs(r.width/r.height-16/9)<.025}),"DK 16:9 first visual");
 assert.equal(await desktop.locator(".portfolio-work-detail > div").count(),6,"Anonymous case matches DK's six-section presentation");
 assert.equal(await desktop.locator(".more-projects > div").count(),3,"Anonymous case has three project cards like DK");
 assert.equal(await desktop.locator(".portfolio-work-container-main a.button").count(),1,"one primary project CTA");
 assert.equal(await desktop.locator('a[href*="partzrider.com"]').count(),0);
 const partzCard=desktop.locator(".more-projects > div").first().locator("img");
 await partzCard.scrollIntoViewIfNeeded();
 assert.ok(await partzCard.evaluate(el=>{
  const r=el.getBoundingClientRect(),x=Math.max(1,Math.min(innerWidth-1,r.left+r.width/2)),y=Math.max(80,Math.min(innerHeight-1,r.top+r.height/2));
  return !!document.elementFromPoint(x,y)?.closest(".more-projects");
 }),"no-motion hero must not cover Anonymous case related work");

 await desktop.goto(base+"/services/website-development/shopify-development");
 await desktop.locator(".progress-bar").waitFor({state:"attached"});
 await desktop.getByRole("link",{name:/View the automotive Shopify case study/}).click();
 await desktop.waitForURL(base+"/portfolio/automotive-shopify-store");
 await desktop.getByRole("heading",{name:"Automotive Parts Shopify Store",level:1,exact:true}).waitFor();
 await desktop.goto(base+"/portfolio");
 await desktop.locator(".progress-bar").waitFor({state:"attached"});
 await desktop.locator('a[href="/portfolio/creative-designer-portfolio"]').first().click();
 await desktop.waitForURL(base+"/portfolio/creative-designer-portfolio");
 await desktop.getByRole("heading",{name:"Creative Designer Portfolio",level:1,exact:true}).waitFor();
 assert.equal(await desktop.locator(".creative-case-hero img").count(),1);
 assert.ok(await desktop.locator(".portfolio-work-container-hero-text h1").evaluate(el=>{const cs=getComputedStyle(el);return el.clientHeight<=parseFloat(cs.lineHeight)+2&&el.scrollWidth<=el.clientWidth+2}),"DK-style one-line desktop hero heading");
 assert.ok(await desktop.locator(".portfolio-work-container-hero-video").evaluate(el=>{const r=el.getBoundingClientRect();return Math.abs(r.width/r.height-16/9)<.025}),"DK 16:9 first visual");
 assert.equal(await desktop.locator(".creative-responsive-visual img").count(),2);
 assert.equal(await desktop.getByRole("link",{name:/Visit the creative portfolio/}).getAttribute("href"),"https://srinithi.blorencedesign.com/");
 assert.equal(await desktop.locator(".portfolio-work-detail > div").count(),6);
 assert.equal(await desktop.locator(".more-projects > div").count(),3);
 await desktop.goto(base+"/services/website-development/react-development");
 await desktop.locator(".progress-bar").waitFor({state:"attached"});
 await desktop.getByRole("link",{name:/View the creative designer portfolio case study/}).click();
 await desktop.waitForURL(base+"/portfolio/creative-designer-portfolio");
 await desktop.getByRole("heading",{name:"Creative Designer Portfolio",level:1,exact:true}).waitFor();
 // Single Service link, no dropdown; parent and child navigation is on the service page.
 await desktop.goto(base+"/");await desktop.locator(".progress-bar").waitFor({state:"attached"});await desktop.getByRole("button",{name:"Menu",exact:true}).click();
 const menu=desktop.locator("#blorence-menu");assert.equal(await menu.locator("details").count(),0);
 assert.equal(await menu.getByRole("link",{name:"Service",exact:true}).count(),1);
 assert.equal(await desktop.locator("footer").getByRole("link",{name:"Service",exact:true}).count(),1);
 await menu.getByRole("link",{name:"Service",exact:true}).click();await desktop.waitForURL(base+"/services");
 const showcase=desktop.locator(".bd-service-showcase").first();await showcase.scrollIntoViewIfNeeded();
 await showcase.locator("img").evaluate(el=>el.decode());await desktop.screenshot({path:"qa-screenshots/desktop-service-showcase.png"});
 await showcase.getByRole("link",{name:"Explore website development ↗",exact:true}).click();await desktop.waitForURL(base+"/services/website-development");
 await desktop.getByRole("link",{name:"Explore Shopify Store Development ↗",exact:true}).click();
 await desktop.waitForURL(base+"/services/website-development/shopify-development");
 await desktop.getByRole("heading",{level:1,name:pages["/services/website-development/shopify-development"].heading,exact:true}).waitFor();
 assert.ok((await desktop.locator('nav[aria-label="Breadcrumb"]').textContent()).includes("Website Development"));
 await desktop.getByRole("link",{name:"Discuss your project →",exact:true}).click();await desktop.waitForURL(base+"/contact");await desktop.locator(".contact-form").waitFor();
 assert.equal(await desktop.locator("input[name=phoneNumber]").getAttribute("required"),null);
 assert.equal(await desktop.locator('input[name="investment"][value="Not sure / discuss in another currency"]').count(),1);
 assert.equal(await desktop.locator('form a[href="/privacy&policy"]').count(),1);
 assert.equal(await desktop.locator("html.lenis").count(),0,"reduced motion disables Lenis");
 // Real UI QA uses only an intercepted local API. No live leads, emails or tracking hits.
 await desktop.goto(base+"/contact");await desktop.locator(".progress-bar").waitFor({state:"attached"});
 let replies=[{status:503,body:{error:"Simulated network failure"}},{status:201,body:{saved:true,duplicate:false,notification:"failed"}},{status:200,body:{saved:true,duplicate:true,notification:"skipped"}}];
 let submissionKeys=[];
 await desktop.route("**/api/leads.php?action=submit",async route=>{
  submissionKeys.push(route.request().postDataJSON().submission_key);
  const response=replies.shift();assert.ok(response,"Unexpected extra POST");
  await route.fulfill({status:response.status,contentType:"application/json",body:JSON.stringify(response.body)});
 });
 const fillEnquiry=async()=>{
  await desktop.locator("input[name=name]").fill("Browser QA");
  await desktop.locator("input[name=email]").fill("test@example.invalid");
  await desktop.locator("textarea[name=message]").fill("Synthetic local test only");
  await desktop.locator('label:has(input[name=helpNeeded][value=Website])').click();
  await desktop.locator('label:has(input[name=investment][value="Not sure / discuss in another currency"])').click();
 };
 await fillEnquiry();await desktop.getByRole("button",{name:"Submit",exact:true}).click();
 await desktop.getByRole("alert").filter({hasText:"couldn’t confirm"}).waitFor();assert.equal(await consentCount("generate_lead"),0);
 await desktop.getByRole("button",{name:"Submit",exact:true}).click();await desktop.getByRole("status").filter({hasText:"received your enquiry"}).waitFor();
 assert.equal(await consentCount("generate_lead"),1);assert.equal(submissionKeys[0],submissionKeys[1],"retry key retained");
 await fillEnquiry();await desktop.getByRole("button",{name:"Submit",exact:true}).click();await desktop.getByRole("status").filter({hasText:"received your enquiry"}).waitFor();
 assert.equal(await consentCount("generate_lead"),1,"duplicate on fresh POST not counted");assert.notEqual(submissionKeys[1],submissionKeys[2]);
 const leadEvents=await desktop.evaluate(()=>window.dataLayer.filter(x=>x.event==="generate_lead"));assert.deepEqual(leadEvents,[{event:"generate_lead"}]);
 // Keep communication launches local to QA; actual trusted clicks still exercise tracking.
 await desktop.goto(base+"/");await desktop.locator(".progress-bar").waitFor({state:"attached"});
 await desktop.evaluate(()=>{
  document.addEventListener("click",e=>{const a=e.target.closest("a[href]");if(a&&(a.href.startsWith("tel:")||a.href.startsWith("mailto:")||a.href.includes("whatsapp.com/send")))e.preventDefault();},true);
 });
 await desktop.locator('a[href^="tel:"]').first().click();assert.equal(await consentCount("phone_click"),1);
 await desktop.locator('a[href^="mailto:"]').first().click();assert.equal(await consentCount("email_click"),1);
 await desktop.locator('a[href*="api.whatsapp.com/send"]').first().click();assert.equal(await consentCount("whatsapp_click"),1);
 await desktop.evaluate(()=>Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async()=>{}}}));
 const copyButtons=desktop.getByRole("button",{name:"Copy",exact:true});await copyButtons.first().click();await desktop.waitForFunction(()=>window.dataLayer?.some(x=>x.event==="phone_copy"));assert.equal(await consentCount("phone_copy"),1);
 await copyButtons.nth(2).click();await desktop.waitForFunction(()=>window.dataLayer?.some(x=>x.event==="email_copy"));assert.equal(await consentCount("email_copy"),1);
 assert.deepEqual(await desktop.evaluate(()=>window.dataLayer.filter(x=>["phone_click","email_click","whatsapp_click"].includes(x.event))),[{event:"phone_click"},{event:"email_click"},{event:"whatsapp_click"}]);
 await desktop.close();
 const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:"reduce"});
 monitor(mobile);
 await mobile.route("**/*",route=>route.request().url().startsWith(base)?route.continue():route.abort());
 await mobile.goto(base+"/");await mobile.getByRole("button",{name:"No thanks"}).click();assert.equal(await mobile.locator(".bd-privacy-choice").count(),0);
 for(const path of ["/","/services",...serviceParents.map(x=>x.path),"/locations/chennai","/services/website-development/shopify-development","/services/website-development/wordpress-development","/services/website-development/woocommerce-development","/services/website-development/website-redesign","/services/website-development/website-maintenance","/services/graphic-print-design/packaging-design","/services/technical-seo/seo-audit","/services/technical-seo/website-speed-optimization","/portfolio","/portfolio/dkacservice","/portfolio/automotive-shopify-store","/portfolio/creative-designer-portfolio","/archive","/about","/contact","/career","/T&C","/privacy&policy"]){
  const r=await mobile.goto(base+path,{waitUntil:"domcontentloaded"});assert.equal(r.status(),200,path);await mobile.locator(".progress-bar").waitFor({state:"attached"});await mobile.locator("h1").first().waitFor();
  assert.equal(await mobile.locator("h1").count(),1,path);
  if(path==="/"){
   const hero=mobile.locator(".hero-title");
   assert.equal((await hero.textContent()).replace(/\s+/g," ").trim(),contentByPath["/"].h1);
   const fits=await hero.evaluate(el=>[...el.querySelectorAll(".hero-title-line-text")].every(c=>{const r=c.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1;}));
   assert.ok(fits,"mobile hero lines fit viewport");
  }
  if(path.startsWith("/services")){
   const w=await mobile.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth,grid:document.querySelector(".bd-service-grid")?getComputedStyle(document.querySelector(".bd-service-grid")).gridTemplateColumns:null}));
   assert.ok(w.scroll<=w.viewport+1,path+" mobile service overflow "+JSON.stringify(w));if(w.grid)assert.equal(w.grid.split(/\s+/).length,1,path);
  }else if(originals[path])assert.equal(await mobile.locator(originals[path]).count(),1,path+" original layout");
  if(path==="/about")await verifyAnonymousAbout(mobile,"mobile");
  if(["/portfolio/automotive-shopify-store","/portfolio/creative-designer-portfolio"].includes(path)){const w=await mobile.evaluate(()=>({scroll:document.documentElement.scrollWidth,width:innerWidth}));assert.ok(w.scroll<=w.width+1,"Anonymous case mobile overflow");await mobile.screenshot({path:"qa-screenshots/mobile-"+path.split("/").pop()+".png"});const card=mobile.locator(".more-projects > div").first().locator("img");await card.scrollIntoViewIfNeeded();assert.ok(await card.evaluate(el=>{const r=el.getBoundingClientRect(),x=Math.max(1,Math.min(innerWidth-1,r.left+r.width/2)),y=Math.max(80,Math.min(innerHeight-1,r.top+r.height/2));return !!document.elementFromPoint(x,y)?.closest(".more-projects");}),"Anonymous case mobile related work is not covered by the sticky hero");}
  if(["/","/services","/services/website-development/shopify-development","/services/technical-seo/seo-audit","/services/website-development/website-redesign","/locations/chennai","/portfolio"].includes(path))await mobile.screenshot({path:"qa-screenshots/mobile-"+(path.split("/").filter(Boolean).pop()||"home")+".png"});
 }
 await mobile.goto(base+"/");await mobile.locator(".progress-bar").waitFor({state:"attached"});await mobile.getByRole("button",{name:"Menu",exact:true}).click();
 await mobile.locator("#blorence-menu").getByRole("link",{name:"Service",exact:true}).click();await mobile.waitForURL(base+"/services");
 await mobile.locator(".bd-service-showcase").first().getByRole("link",{name:"Explore website development ↗",exact:true}).click();
 await mobile.waitForURL(base+"/services/website-development");
 await mobile.getByRole("link",{name:"Explore WordPress Development ↗",exact:true}).click();
 await mobile.waitForURL(base+"/services/website-development/wordpress-development");await mobile.close();
 const motion=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:"no-preference"});
 monitor(motion);
 await motion.route("**/*",route=>route.request().url().startsWith(base)?route.continue():route.abort());
 await motion.goto(base+"/services/website-development/shopify-development");await motion.locator("html.lenis").waitFor();
 await motion.locator(".loading-screen").waitFor({state:"detached",timeout:15000});
 await motion.mouse.wheel(0,500);await motion.waitForFunction(()=>scrollY>100,{},{timeout:7000});
 assert.equal(await motion.locator("[data-lenis-prevent]#blorence-menu").count(),1);
 await motion.goto(base+"/");
 await motion.locator(".loading-screen").waitFor({state:"detached",timeout:15000});
 await motion.waitForFunction(()=>document.querySelector(".full-screen-video")?.getAttribute("src")?.includes("blorence-intro-desktop-"));
 assert.equal(await motion.locator(".full-screen-video").getAttribute("playsinline"),"");
 await motion.evaluate(()=>document.fonts.ready);
 assert.ok(await motion.evaluate(()=>document.fonts.check('600 20px "Bricolage Grotesque"')),"local homepage font loaded");
 // The home services retain all five links, highlight exactly one row at a
 // time when scrolling and show only the hovered row's preview.
 const dismissMotion=motion.getByRole("button",{name:"No thanks"});if(await dismissMotion.isVisible())await dismissMotion.click();
 const homeServices=motion.locator(".service-word");
 assert.equal(await homeServices.count(),5);
 async function centerService(index){
  await motion.mouse.move(1,1);
  await homeServices.nth(index).evaluate(el=>{
   const r=el.getBoundingClientRect();window.scrollTo({top:scrollY+r.top+r.height/2-innerHeight*.48,behavior:"instant"});
  });
  await motion.waitForFunction(i=>document.querySelectorAll(".service-word")[i]?.dataset.active==="true",index);
  assert.equal(await motion.locator('.service-word[data-active="true"]').count(),1);
  assert.ok(await homeServices.evaluateAll(rows=>rows.every(row=>Number(getComputedStyle(row).opacity)===1)),"all service links remain readable");
 }
 for(const index of [0,1,2,3,4,2,0])await centerService(index);
 await centerService(1);
 await homeServices.nth(1).locator("a").hover({position:{x:30,y:35}});
 await motion.waitForFunction(()=>document.querySelector(".service-preview")?.dataset.visible==="true"&&document.querySelector(".service-preview img")?.complete);
 assert.equal(await motion.locator(".service-preview img").count(),1);
 assert.match(await motion.locator(".service-preview img").getAttribute("src"),/website-/);
 assert.ok(await motion.locator(".service-preview").evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&getComputedStyle(el).pointerEvents==="none";}),"preview remains inside viewport and never intercepts links");
 await motion.screenshot({path:"qa-screenshots/home-services-hover.png"});
 await motion.mouse.move(1,1);
 await motion.waitForFunction(()=>document.querySelector(".service-preview")?.dataset.visible==="false");
 await homeServices.nth(1).locator("a").focus();
 assert.equal(await homeServices.nth(1).getAttribute("data-active"),"true");
 await homeServices.nth(1).locator("a").click();
 await motion.waitForURL(base+"/services/website-development");
 await motion.locator(".bd-service-page").waitFor();
 await motion.locator(".logo a").click();
 await motion.locator(".hero-title").waitFor();
 // Visit via actual links with motion enabled, then return to Home. This exercises
 // cleanup of GSAP triggers, lazy chunks, and the safe React text render.
 await motion.getByRole("button",{name:"Menu",exact:true}).click();
 await motion.locator("#blorence-menu").getByRole("link",{name:"Work",exact:true}).click();
 await motion.locator(".drag-title").waitFor();
 await motion.locator('a[href="/portfolio/dkacservice"]').first().click();
 await motion.locator(".portfolio-work-container-main").waitFor();
 await motion.locator(".logo a").click();
 await motion.locator(".hero-title").waitFor();
 for(const path of ["/about","/archive","/career","/portfolio/dswhipping","/portfolio/kaelyncare","/portfolio/theeshadresses","/portfolio/monkeybun","/portfolio/automotive-shopify-store","/portfolio/creative-designer-portfolio"]){
  await motion.goto(base+path);await motion.locator(".progress-bar").waitFor({state:"attached"});await motion.locator("h1").first().waitFor();
  await motion.mouse.wheel(0,400);
 }
 for(const path of ["/portfolio/automotive-shopify-store","/portfolio/creative-designer-portfolio"]){
  await motion.goto(base+path);await motion.locator(".loading-screen").waitFor({state:"detached",timeout:15000});await motion.locator(".portfolio-work-container-hero-text h1").waitFor();
  await motion.mouse.wheel(0,900);await motion.waitForFunction(()=>scrollY>850,{},{timeout:7000});
  await motion.waitForFunction(()=>{const e=document.querySelector(".portfolio-work-container-hero-text");const scale=new DOMMatrix(getComputedStyle(e).transform).a;return Math.abs(scale-(1-scrollY/(4*innerHeight)))<.065},{},{timeout:7000});
  assert.ok(await motion.locator(".portfolio-work-container-hero-text").evaluate(el=>new DOMMatrix(getComputedStyle(el).transform).a<.8),"DK-paced hero shrink");
 }
 await motion.close();
 const mobileMotion=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:"no-preference"});
 monitor(mobileMotion);
 await mobileMotion.route("**/*",route=>route.request().url().startsWith(base)?route.continue():route.abort());
 await mobileMotion.goto(base+"/");
 await mobileMotion.waitForFunction(()=>document.querySelector(".full-screen-video")?.getAttribute("src")?.includes("blorence-intro-mobile-"));
 assert.equal(await mobileMotion.locator(".full-screen-video source").count(),0,"single video URL only");
 const mobileService=mobileMotion.locator(".service-word").nth(1);
 await mobileService.scrollIntoViewIfNeeded();
 assert.ok(await mobileMotion.locator(".service-word").evaluateAll(rows=>rows.every(row=>{
  const r=row.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&Number(getComputedStyle(row).opacity)===1;
 })));
 assert.equal(await mobileMotion.locator(".service-preview").evaluate(el=>getComputedStyle(el).display),"none","touch has no hover overlay");
 const dismissMobile=mobileMotion.getByRole("button",{name:"No thanks"});if(await dismissMobile.isVisible())await dismissMobile.click();
 await mobileService.locator("a").tap();await mobileMotion.waitForURL(base+"/services/website-development");

 await mobileMotion.close();
 // Short desktop browser viewport reproduces the reported fixed-header overlap.
 for(const viewport of [{width:1280,height:585},{width:844,height:390},{width:320,height:568}]){
  const short=await browser.newPage({viewport,reducedMotion:"no-preference"});monitor(short);
  await short.route("**/*",route=>route.request().url().startsWith(base)?route.continue():route.abort());
  await short.goto(base+"/");await short.locator(".progress-bar").waitFor({state:"attached"});
  await short.locator(".hero-title").waitFor();await short.locator(".loading-screen").waitFor({state:"detached",timeout:15000});
  await short.evaluate(()=>document.fonts.ready);
  const dismiss=short.getByRole("button",{name:"No thanks"});if(await dismiss.isVisible())await dismiss.click();
  await short.waitForFunction(()=>[...document.querySelectorAll(".hero-title-line-text")].length===2&&[...document.querySelectorAll(".hero-title-line-text")].every(e=>Number(getComputedStyle(e).opacity)>.99&&getComputedStyle(e).transform==="none"));
  const bounds=await short.evaluate(()=>({top:document.querySelector(".hero-title").getBoundingClientRect().top,header:document.querySelector(".navbar").getBoundingClientRect().bottom,overflow:document.documentElement.scrollWidth>innerWidth,videoTop:document.querySelector(".video-container").getBoundingClientRect().top,buttonBottom:document.querySelector(".hero .button-2").getBoundingClientRect().bottom}));
  assert.ok(bounds.top>=bounds.header+16&&!bounds.overflow&&bounds.videoTop>=bounds.buttonBottom+12,"short viewport home hero clearance "+JSON.stringify(bounds));
  await short.screenshot({path:"qa-screenshots/home-short-"+viewport.width+".png"});
  if(viewport.width===844){
   for(const index of [0,1,2,3,4,1]){
    await short.locator(".service-word").nth(index).evaluate(el=>{const r=el.getBoundingClientRect();window.scrollTo({top:scrollY+r.top+r.height/2-innerHeight*.48,behavior:"instant"});});
    await short.waitForFunction(i=>document.querySelectorAll(".service-word")[i]?.dataset.active==="true",index);
   }
  }
  await short.close();
 }

 // Private admin entry is also split; no real sign-in or enquiry data is accessed.
 const adminPage=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:"reduce"});monitor(adminPage);
 await adminPage.route("**/*",route=>route.request().url().startsWith(base)?route.continue():route.abort());
 await adminPage.route("**/api/leads.php?action=session",route=>route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({owner:false})}));
 const adminResponse=await adminPage.goto(base+"/admin/leads");assert.equal(adminResponse.status(),200);
 await adminPage.getByRole("button",{name:"Sign in",exact:true}).waitFor();
 assert.equal(await adminPage.locator('input[type="password"]').count(),1);
 assert.match(await adminPage.locator('meta[name="robots"]').getAttribute('content'),/noindex/);
 await verifyRouteDownloads(adminPage,"/admin/leads");await adminPage.close();
 const result=await fetch(base+"/work-monkeybun?ref=qa",{redirect:"manual"});assert.equal(result.status,301);assert.equal(result.headers.get("location"),"/portfolio/monkeybun?ref=qa");
 for(const method of ["GET","HEAD"]){
  const dk=await fetch(base+"/portfolio/dkacservice.in?ref=gsc",{method,redirect:"manual"});
  assert.equal(dk.status,301);assert.equal(dk.headers.get("location"),"/portfolio/dkacservice?ref=gsc");
 }
 assert.equal((await fetch(base+"/portfolio/dkacserviceXin")).status,404);
 assert.equal((await fetch(base+"/missing-real-route")).status,404);
 assert.deepEqual(appErrors,[],"Site-side browser errors (third-party test blocking excluded)");
 console.log("All 52 desktop routes, representative mobile pages, original visual components, single Service menu/footer and parent-child page navigation, breadcrumbs, Lenis/reduced-motion, contact and redirects verified.");
}finally{await browser?.close();await new Promise(r=>server.close(r))}
