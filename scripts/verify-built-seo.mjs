import test from "node:test";
import assert from "node:assert/strict";
import {readFile,stat} from "node:fs/promises";
import {pages,legacyRedirects,seoForPath,schemaForPage,siteUrl} from "../src/seo.js";
import {contentByPath} from "../src/contentIndex.js";
import {moduleForPath} from "../src/routeCatalog.js";
import {hostingerRewrite} from "./hostinger-routing.mjs";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#x27;"}[c]));
const preserved={
  "/":["hero-container","full-screen-video","text-fill-container","grid-item","service-section","calltoaction-container"],
  "/portfolio":["drag-title","grid-item","calltoaction-container"],
  "/about":["aboutPage-hero-container","aboutPage-second-container","aboutPage-third-container","aboutPage-sixth-container","awards"],
  "/contact":["contact-form","form-title","name=\"phoneNumber\"","Not sure / discuss in another currency"],
  "/career":["career-container-hero","how-to-apply"],
  "/archive":["dynamic-container","images-wrapper","calltoaction-container"],
  "/T&C":["Governing Law"],"/privacy&policy":["Analytics and cookies"],
};
for(const p of Object.keys(pages).filter(p=>p.startsWith("/portfolio/")))preserved[p]=["portfolio-work-container-hero-text","portfolio-work-container-main","portfolio-work-detail","case-breadcrumb"];
test("52 canonical pages contain original visual components or original service layout, crawlable copy, schema and usable assets",async()=>{
 const titles=new Set();
 const manifest=JSON.parse(await readFile("dist/.vite/manifest.json","utf8"));
 const sizeByPath={};
 function access(path){const files=new Set(),seen=new Set();function visit(key){if(seen.has(key))return;seen.add(key);const m=manifest[key];assert.ok(m,key);if(m.file.endsWith(".js"))files.add(m.file);(m.imports||[]).forEach(visit);}visit("src/"+moduleForPath(path).slice(2));return files;}

 for(const path of Object.keys(pages)){
  const html=await readFile(path==="/"? "dist/index.html":"dist/_route-pages/"+path.slice(1)+".html","utf8");
  const expectedChunks=access(path);
  for(const file of expectedChunks)assert.ok(html.includes('href="/'+file+'"')||html.includes('src="/'+file+'"'),path+" missing route preload "+file);
  const relatedFile=manifest["src/"+moduleForPath(path).slice(2)].file;
  assert.ok(html.includes('rel="modulepreload" crossorigin href="/'+relatedFile+'"'),path+" route entry preload");
  if(["/","/services","/contact"].includes(path)){
   sizeByPath[path]=(await Promise.all([...expectedChunks].map(file=>stat("dist/"+file)))).reduce((sum,file)=>sum+file.size,0);
   const privateChunk=manifest["src/Pages/LeadsAdmin.jsx"].file;
   assert.ok(!html.includes('href="/'+privateChunk+'"'),path+" no admin preloading");
  }
  assert.equal((html.match(/<title(?:\s|>)/g)??[]).length,1,path);
  assert.equal((html.match(/name="description"/g)??[]).length,1,path);
  assert.equal((html.match(/rel="canonical"/g)??[]).length,1,path);
  assert.equal((html.match(/<h1(?:\s|>)/g)??[]).length,1,path+" H1");
  assert.equal((html.match(/googletagmanager\.com\/gtm\.js\?id=/g)??[]).length,1,path+" one GTM loader");
  assert.ok(html.includes("GTM-P9H66SP8")&&html.includes('name="msvalidate.01"'),path+" verified container and Bing meta");
  assert.ok(!html.includes("googletagmanager.com/gtag/js?id="),path+" no duplicate direct Google tag");
  assert.ok(html.includes('href="/fonts/bricolage-grotesque-latin.woff2"'),path+" local font preload");
  assert.ok(!html.includes("fonts.googleapis.com")&&!html.includes("fonts.gstatic.com"),path+" no external font stylesheet");
  assert.ok(!html.includes("kit.fontawesome.com"),path+" local social icons without a third-party kit");
  assert.ok(html.includes('aria-label="Instagram"')&&html.includes('aria-label="LinkedIn"'),path+" accessible social links");
  if(path==="/"){
   const heroVideo=html.match(/<video[^>]*class="full-screen-video"[^>]*>/)?.[0];
   assert.ok(heroVideo&&heroVideo.includes('preload="none"')&&heroVideo.includes('td-tag-poster-'),"hero poster before video");
   assert.ok(!heroVideo.includes(' src="')&&!html.includes("blorence-intro-mobile-"),"SSR never starts the hero video download");
   const poster=heroVideo.match(/\bposter="([^"]+)"/)[1];
   assert.ok(html.includes('<link rel="preload" as="image" href="'+poster+'" fetchpriority="high">'),"Homepage poster has high resource priority");
  }else{
   assert.ok(!html.includes('rel="preload" as="image" href="/assets/td-tag-poster-'),path+" no unrelated homepage poster request");
  }

  assert.ok(html.includes("ad_storage: 'denied'")&&html.includes("ad_personalization: 'denied'"),path+" advertising consent defaults denied");
  const p=seoForPath(path),schema=html.match(/<script data-rh="true" type="application\/ld\+json">([^<]+)<\/script>/);
  assert.ok(html.includes('href="'+p.canonical.replace(/&/g,"&amp;")+'"'),path);
  assert.ok(schema,path);assert.deepEqual(JSON.parse(schema[1]),schemaForPage(p),path);
  const title=html.match(/<title[^>]*>(.*?)<\/title>/)?.[1];assert.ok(title&&!titles.has(title),path);titles.add(title);
  assert.ok(!html.includes("service-menu-dropdown"),path+" menu has no nested dropdown");
  assert.ok((html.match(/href="\/services"[^>]*>Service<\/a>/g)??[]).length>=2,path+" single Service link in menu and footer");
  if(path==="/"){
   const heading=html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]?.replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").replace(/\s+/g," ").trim();
   assert.equal(heading,contentByPath["/"].h1,"Homepage visible keyword H1");
   assert.equal(heading,"Web Design & Development Agency");
   assert.ok(html.includes("Shopify stores that make it easier for customers to buy."));
   assert.ok(html.includes("Everything your brand needs to grow online."));
  }
  if(preserved[path]){
   for(const s of preserved[path])assert.ok(html.includes(s),path+" preserved "+s);
   assert.ok(!html.includes("bd-visual")&&!html.includes("bd-page"),path+" no replacement visual shell");
  }else{
   const c=contentByPath[path];assert.ok(c&&html.includes("bd-service-page"),path);
   for(const marker of ["bd-service-band-dark","bd-service-rule","bd-service-icon","bd-service-project-frame"])assert.ok(html.includes(marker),path+" "+marker);
   assert.ok(html.includes(esc(c.h1)),path+" H1");
   for(const b of c.blocks){assert.ok(html.includes(esc(b.text)),path+" "+b.text.slice(0,40));if(b.answer)assert.ok(html.includes(esc(b.answer)),path+" FAQ");}
  }
  const assetRefs=[...new Set([...html.matchAll(/\/assets\/[^"'\s,<>]+?\.(?:svg|png|jpe?g|webp|webm|mp4|gif|css|js|woff2?)/g)].map(x=>x[0]))];
  for(const ref of assetRefs)assert.ok((await stat("dist"+ref)).size>0,path+" asset "+ref);
 }
 // Check the actual SSR markup, not just the content records: the homepage
 // and legacy case pages have custom visual components.
 const localTargets=["/services/technical-seo/seo-audit","/services/website-development/website-redesign"];
 const targetSources=["/","/locations/chennai","/portfolio/dkacservice"];
 for(const source of targetSources){
  const html=await readFile(source==="/"?"dist/index.html":"dist/_route-pages"+source+".html","utf8");
  for(const target of localTargets)assert.ok(html.includes('href="'+target+'"'),source+" links to "+target);
  assert.ok(html.includes('href="/locations/chennai"'),source+" location navigation");
 }
 for(const target of localTargets){
  const html=await readFile("dist/_route-pages"+target+".html","utf8");
  assert.ok(html.includes('href="/contact"')&&html.includes('href="/portfolio/dkacservice"'),target+" enquiry and real project evidence");
 }
 const aboutHtml=await readFile("dist/_route-pages/about.html","utf8");
 assert.ok(aboutHtml.includes("Founder-led.")&&aboutHtml.includes("Design-driven.")&&aboutHtml.includes("Founder, Blorence Design"),"About anonymous founder copy");
 assert.doesNotMatch(aboutHtml,/srinithi|magesh|women-[^"\\s]+\\.jpg|about-image1|about-image2|sri-nithi-1272b027a/i,"About has no founder names, portraits or personal profile links");
 assert.equal(pages["/about"].image,"/blorence_logo.png","About social cards use the agency logo");
 const b2bHtml=await readFile("dist/_route-pages/services/website-development.html","utf8");
 const d2cHtml=await readFile("dist/_route-pages/services/website-development/shopify-development.html","utf8");
 assert.ok(b2bHtml.includes("Website Development Company | Blorence Design")&&b2bHtml.includes("B2B website design and development")&&b2bHtml.includes("B2B product catalogue without online checkout"),"business buyer intent");
 assert.ok(b2bHtml.includes('href="/portfolio/dkacservice"')&&b2bHtml.includes('href="/services/website-development/shopify-development"'),"business proof and Shopify specialist links");
 assert.ok(d2cHtml.includes("Shopify Website Development Agency")&&d2cHtml.includes("Shopify website development for D2C brands")&&d2cHtml.includes("Mobile shopping and cart experience"),"D2C Shopify buyer intent");
 const automotiveHtml=await readFile("dist/_route-pages/portfolio/automotive-shopify-store.html","utf8");
 const portfolioHtml=await readFile("dist/_route-pages/portfolio.html","utf8");
 const shopifyHtml=await readFile("dist/_route-pages/services/website-development/shopify-development.html","utf8");
 assert.ok(automotiveHtml.includes("Selected development contribution by Magesh Babu")&&automotiveHtml.includes("Storefront screenshots shown for project context."),"case attribution and original website screenshot disclosure");
 for(const html of [automotiveHtml,portfolioHtml,shopifyHtml])assert.doesNotMatch(html,/partzrider|george oakes/i,"no merchant identifiers");
 assert.ok(automotiveHtml.includes("automotive-brand-hero")&&automotiveHtml.includes("Making automotive parts easier to discover.")&&automotiveHtml.includes("portfolio-work-detail-google-text")&&automotiveHtml.includes("portfolio-work-detail-web-image"),"Anonymous case uses established case-study visuals and sections");
 assert.ok(portfolioHtml.includes('href="/portfolio/automotive-shopify-store"')&&shopifyHtml.includes('href="/portfolio/automotive-shopify-store"'),"case discoverable from portfolio and Shopify service");
 assert.ok((await stat("dist/media/automotive-storefront-redacted.jpg")).size>0,"social image exists");
 const creativeHtml=await readFile("dist/_route-pages/portfolio/creative-designer-portfolio.html","utf8");
 const reactHtml=await readFile("dist/_route-pages/services/website-development/react-development.html","utf8");
 assert.ok(creativeHtml.includes("creative-case-hero")&&creativeHtml.includes("Matter.js")&&creativeHtml.includes("https://srinithi.blorencedesign.com/"),"creative portfolio UI, motion and live site");
 assert.ok(portfolioHtml.includes('href="/portfolio/creative-designer-portfolio"')&&reactHtml.includes('href="/portfolio/creative-designer-portfolio"'),"creative portfolio linked from portfolio and React service");
 assert.ok((await stat("dist/media/creative-hero.jpg")).size>0,"creative portfolio social image");
 console.log("Initial route JS raw bytes:",JSON.stringify(sizeByPath));
 assert.ok(sizeByPath["/"]<650000&&sizeByPath["/contact"]<650000&&sizeByPath["/services"]<650000,"route JavaScript budget");
 // The same static markup is converted only for canonical public pages.
 const mdRoutes=JSON.parse(await readFile("dist/_agent-content/routes.json","utf8"));
 assert.deepEqual(Object.keys(mdRoutes),Object.keys(pages),"Markdown allowlist equals public routes");
 for(const [path,entry] of Object.entries(mdRoutes)){
  assert.equal(entry.canonical,siteUrl+path);
  assert.equal(entry.html,path==="/"? "index.html":"_route-pages/"+path.slice(1)+".html");
  assert.match(entry.markdown,/^page-\d+\.md$/);
  const markdown=await readFile("dist/_agent-content/"+entry.markdown,"utf8");
  assert.ok(markdown.startsWith("Source: <"+siteUrl+path+">"),path+" Markdown canonical");
  assert.match(markdown,/^#\s+\S/m,path+" Markdown H1");
  assert.ok(markdown.length>100,path+" substantive Markdown");
  if(path==="/about"){
   assert.ok(markdown.includes("Founder-led.")&&markdown.includes("Founder, Blorence Design"),"About Markdown matches anonymous content");
   assert.doesNotMatch(markdown,/srinithi|magesh|sri-nithi-1272b027a/i,"About Markdown has no founder identities");
  }
  if(path==="/"||path==="/services/website-development/shopify-development")assert.ok(markdown.includes("Shopify"),"public buyer-focused content");
  if(["/portfolio/automotive-shopify-store","/portfolio","/services/website-development/shopify-development"].includes(path))assert.doesNotMatch(markdown,/partzrider|george oakes/i);
 }
 assert.ok(!mdRoutes["/admin/leads"]&&!mdRoutes["/api/leads.php"]&&!mdRoutes["/portfolio/partzrider"]);
 const sitemap=await readFile("dist/sitemap.xml","utf8");assert.equal((sitemap.match(/<loc>/g)??[]).length,52);
 for(const alias of Object.keys(legacyRedirects))assert.ok(!sitemap.includes("<loc>"+siteUrl+alias+"</loc>"),alias);
 for(const path of Object.keys(pages))assert.ok(sitemap.includes("<loc>"+(siteUrl+path).replace(/&/g,"&amp;")+"</loc>"),path);
 for(const f of ["admin-leads.html","404.html"]){const html=await readFile("dist/_route-pages/"+f,"utf8");assert.ok(html.includes('name="robots" content="noindex,nofollow"'));assert.ok(!html.includes('rel="canonical"'));assert.ok(!html.includes("GTM-P9H66SP8"),f+" no analytics on private/error routes")}
 assert.equal(legacyRedirects["/portfolio/dkacservice.in"],"/portfolio/dkacservice");
 assert.equal(seoForPath("/portfolio/dkacservice.in/").canonical,siteUrl+"/portfolio/dkacservice");
 assert.ok(hostingerRewrite().includes("RewriteCond %{REQUEST_METHOD} ^(GET|HEAD)$ [NC]\nRewriteRule ^portfolio/dkacservice\\.in/?$ "+siteUrl+"/portfolio/dkacservice [R=301,L,NE,NC]"),"GSC legacy DK AC URL redirects directly before 404 fallback");
 assert.equal(legacyRedirects["/about-us"],"/about");
 assert.equal(seoForPath("/about-us/").canonical,siteUrl+"/about");
 assert.ok(hostingerRewrite().includes("RewriteCond %{REQUEST_METHOD} ^(GET|HEAD)$ [NC]\nRewriteRule ^about-us/?$ "+siteUrl+"/about [R=301,L,NE,NC]"),"legacy About URL redirects permanently before the 404 fallback");
 assert.equal(await readFile("dist/.htaccess","utf8"),hostingerRewrite());
 assert.equal(await readFile("public/.htaccess","utf8"),hostingerRewrite());
 assert.equal(await readFile("ops/seo/hostinger.htaccess","utf8"),hostingerRewrite());
 const robots=await readFile("dist/robots.txt","utf8");
 assert.equal(robots,await readFile("public/robots.txt","utf8"));
 assert.ok(robots.includes("Content-Signal: search=yes, ai-input=yes, ai-train=no"));
 for(const directive of ["User-agent: *","Disallow: /admin/","Disallow: /user-data/","Allow: /","Sitemap: "+siteUrl+"/sitemap.xml"])assert.ok(robots.split("\n").includes(directive),directive);
 const llms=await readFile("dist/llms.txt","utf8");for(const path of Object.keys(pages))assert.ok(llms.includes("("+siteUrl+path+")"),path);
 assert.ok(!llms.includes("/admin/"));
 for(const page of Object.values(pages))if(page.image?.startsWith("/media/"))assert.ok((await stat("dist"+page.image)).size>0,page.image);
});
