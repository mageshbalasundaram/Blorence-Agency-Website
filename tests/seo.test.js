import {buildSeoManifest} from "../scripts/generate-seo-meta.mjs";
import {routeEntries,moduleForPath,notFoundModule} from "../src/routeCatalog.js";
import test from "node:test";
import assert from "node:assert/strict";
import { pages,legacyRedirects,seoForPath,schemaForPage,siteUrl,breadcrumbsForPath } from "../src/seo.js";
import {allContent,servicePages,serviceParents,casePages,crumbsFor,parentFor,allMedia} from "../src/contentIndex.js";
import {hostingerRewrite} from "../scripts/hostinger-routing.mjs";

test("52 canonical public routes have distinct metadata and self-canonicals",()=>{
 assert.equal(Object.keys(pages).length,52);
 assert.equal(allContent.length,50);
 assert.equal(servicePages.length,35);
 assert.equal(serviceParents.length,6);
 assert.equal(casePages.length,7);
 const titles=new Set(),descriptions=new Set();
 for(const path of Object.keys(pages)){
  const p=seoForPath(path);assert.equal(p.canonical,siteUrl+path);assert.equal(p.robots,"index,follow");
  assert.ok(p.title&&p.description&&p.image&&p.heading,path);
  assert.ok(!titles.has(p.title),path);assert.ok(!descriptions.has(p.description),path);titles.add(p.title);descriptions.add(p.description);
 }
});
test("18 aliases go directly to final public destinations; admin/missing pages noindex",()=>{
 assert.equal(Object.keys(legacyRedirects).length,18);
 assert.equal(legacyRedirects["/portfolio/dkacservice.in"],"/portfolio/dkacservice");
 assert.equal(seoForPath("/PORTFOLIO/DKACSERVICE.IN/").canonical,siteUrl+"/portfolio/dkacservice");
 assert.equal(seoForPath("/portfolio/dkacserviceXin").robots,"noindex,nofollow");
 assert.equal(legacyRedirects["/about-us"],"/about");
 assert.equal(seoForPath("/ABOUT-US/").canonical,siteUrl+"/about");
 for(const [alias,route] of Object.entries(legacyRedirects)){
  assert.ok(!pages[alias]&&pages[route],alias);assert.equal(seoForPath(alias).canonical,siteUrl+route);
 }
 assert.equal(seoForPath("/CONTACT/").canonical,siteUrl+"/contact");
 for(const route of ["/admin/leads","/not-a-route","/%"]){const p=seoForPath(route);assert.equal(p.robots,"noindex,nofollow");assert.equal(p.canonical,undefined);assert.equal(schemaForPage(p),null)}
});
test("organization, page, services, case CreativeWork and hierarchical breadcrumbs use stable relationships",()=>{
 for(const path of Object.keys(pages)){
  const p=seoForPath(path),g=schemaForPage(p)["@graph"];
  assert.equal(g.filter(x=>x["@type"]==="Organization").length,1);
  assert.ok(g.find(x=>x["@type"]==="Organization").sameAs.includes("https://www.google.com/maps/place/Blorence+Design/data=!4m2!3m1!1s0x0:0xfb00939066d2c7fd"),path+" verified Google Business Profile identity");
  const expectedPageType=path==="/about"?"AboutPage":path==="/contact"?"ContactPage":p.collection?"CollectionPage":"WebPage";
  assert.equal(g.filter(x=>["WebPage","CollectionPage","AboutPage","ContactPage"].includes(x["@type"])).length,1);
  assert.equal(g.find(x=>x["@id"]===p.canonical+"#webpage")["@type"],expectedPageType,path);
  const services=g.filter(x=>x["@type"]==="Service");
  assert.equal(services.length,p.service?1:0);
  if(p.service){assert.equal(services[0].provider["@id"],siteUrl+"/#organization");assert.equal(services[0].url,p.canonical)}
  const work=g.filter(x=>x["@type"]==="CreativeWork");assert.equal(work.length,p.creativeWork?1:0);
  if(path!=="/"){
   const crumb=g.find(x=>x["@type"]==="BreadcrumbList");assert.equal(crumb.itemListElement[0].item,siteUrl+"/");assert.equal(crumb.itemListElement.at(-1).item,p.canonical);
   if(path.startsWith("/services/"))assert.deepEqual(crumb.itemListElement.map(x=>x.item),crumbsFor(path).map(x=>siteUrl+x.path));
  }
 }
});
test("all approved publication records contain substantive copy and valid canonical internal links",()=>{
 assert.deepEqual(pages["/services"].children,serviceParents.map(x=>x.path));
 for(const p of allContent){
  assert.ok(p.h1&&p.blocks.length&&p.related.length,p.path);
  const wordCount=p.blocks.filter(x=>x.type==="p"||x.type==="faq").map(x=>x.text+" "+(x.answer??"")).join(" ").split(/\s+/).length;
  assert.ok(wordCount>75,p.path);
  for(const b of p.blocks){
   assert.ok(["h2","h3","p","li","cta","faq"].includes(b.type)&&b.text,p.path);
   if(b.type==="faq")assert.ok(b.answer,p.path);
   if(b.type==="cta"&&b.href.startsWith("/"))assert.ok(pages[b.href],p.path+" "+b.href);
   if(b.type==="cta")assert.match(b.href,/^(\/|https:\/\/|mailto:)/);
  }
  for(const item of p.related)assert.ok(pages[item.path]&&item.path!==p.path,p.path+" "+item.path);
  if(p.path.startsWith("/services/")){assert.ok(p.blocks.filter(x=>x.type==="faq").length>=3,p.path);assert.ok(pages[parentFor(p.path)]);}
 }
 assert.ok(allMedia.length>=30);
});
test("generated server rules preserve API/child projects, map nested routes and direct old aliases",()=>{
 const rules=hostingerRewrite();
 for(const [alias,target] of Object.entries(legacyRedirects))assert.ok(rules.includes("RewriteRule ^"+alias.slice(1).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"/?$ "+siteUrl+target+" [R=301,L,NE,NC]"),alias);
 assert.ok(rules.includes("RewriteCond %{REQUEST_METHOD} ^(GET|HEAD)$ [NC]\nRewriteRule ^portfolio/dkacservice\\.in/?$ "+siteUrl+"/portfolio/dkacservice [R=301,L,NE,NC]"));
 assert.ok(rules.includes("RewriteRule ^(api|assets|media|etnow|profile|Profile)(/|$) - [L]"));
 assert.ok(rules.includes("RewriteRule ^services/website-development/shopify-development/?$ _route-pages/services/website-development/shopify-development.html [L,NC]"));
 assert.ok(rules.includes("RewriteRule ^admin/leads/?$ _route-pages/admin-leads.html [L,NC]"));
 assert.ok(rules.includes("ErrorDocument 404 /_route-pages/404.html"));
 assert.ok(rules.includes("RewriteRule . - [R=404,L]"));
});

test("lightweight SEO manifest matches approved content and all routes are mapped",()=>{
 assert.deepEqual(pages,buildSeoManifest());
 for(const record of allContent)assert.deepEqual(breadcrumbsForPath(record.path),crumbsFor(record.path),record.path);
 for(const path of Object.keys(pages)){assert.ok(routeEntries.some(r=>r.path===path),path);assert.notEqual(moduleForPath(path),notFoundModule,path);}
 assert.equal(moduleForPath("/CONTACT/"),moduleForPath("/contact"));
 assert.equal(moduleForPath("/about-us"),moduleForPath("/about"));
 assert.equal(moduleForPath("/portfolio/dkacservice.in"),moduleForPath("/portfolio/dkacservice"));
 assert.equal(moduleForPath("/portfolio/dkacserviceXin"),notFoundModule);
 assert.equal(moduleForPath("/shopify-development"),moduleForPath("/services/website-development/shopify-development"));
 assert.equal(moduleForPath("/services/unknown"),notFoundModule);
 assert.ok(new Set(routeEntries.filter(r=>r.path.startsWith("/services")).map(r=>r.module)).size>=7,"service clusters split");
});

test("Anonymous Shopify contribution has a nested canonical URL and no merchant identifiers",()=>{
 const path="/portfolio/automotive-shopify-store";
 const page=seoForPath(path);
 assert.equal(page.canonical,siteUrl+path);
 assert.ok(pages["/portfolio"].children.includes(path));
 const work=schemaForPage(page)["@graph"].find(x=>x["@type"]==="CreativeWork");
 assert.equal(work.about.url,undefined);
 assert.equal(work.about.publisher,undefined);
 assert.equal(work.about.name,"Automotive parts ecommerce storefront");
 assert.equal(seoForPath("/portfolio/partzrider").robots,"noindex,nofollow");
 assert.equal(work.creator,undefined,"do not claim Blorence created the external store");
 assert.ok(hostingerRewrite().includes("RewriteRule ^portfolio/automotive-shopify-store/?$ _route-pages/portfolio/automotive-shopify-store.html [L,NC]"));
});

 test("creative designer portfolio has an independent canonical React case without false artwork attribution",()=>{
 const path="/portfolio/creative-designer-portfolio";
 const page=seoForPath(path);
 assert.equal(page.canonical,siteUrl+path);assert.ok(pages["/portfolio"].children.includes(path));
 const work=schemaForPage(page)["@graph"].find(x=>x["@type"]==="CreativeWork");
 assert.equal(work.about.url,"https://srinithi.blorencedesign.com/");
 assert.equal(work.creator,undefined);assert.ok(work.name.includes("Creative Designer Portfolio"));assert.ok(!work.name.includes("Shopify"));
 });

test("global pages keep broad targeting; only the approved audit and redesign pages address Chennai intent",()=>{
 const local=seoForPath("/locations/chennai");
 assert.match(local.title,/Chennai/);
 const localService=schemaForPage(local)["@graph"].find(x=>x["@type"]==="Service");
 assert.deepEqual(localService.areaServed,{"@type":"City",name:"Chennai"});
 assert.equal(localService.name,"Web Design & Development");
 assert.equal(localService.serviceType,"Web Design & Development");
 const targeted=new Set(["/services/technical-seo/seo-audit","/services/website-development/website-redesign"]);
 for(const path of targeted){
  assert.match(pages[path].description,/Chennai/);
  assert.ok(allContent.find(p=>p.path===path).blocks.some(b=>b.type==="cta"&&b.href==="/contact"));
 }
 for(const path of ["/","/services",...servicePages.map(p=>p.path).filter(p=>!targeted.has(p))]){
  const p=pages[path];
  assert.doesNotMatch([p.title,p.description,p.heading].join(" "),/Chennai/i,path);
 }
 for(const path of ["/services","/services/website-development"]){
  assert.ok(allContent.find(p=>p.path===path).related.some(r=>r.path==="/locations/chennai"),path);
 }
});

test("homepage advertises only the existing public AI-readable guide",()=>{
 const rules=hostingerRewrite();
 assert.ok(rules.includes("  SetEnvIf Request_URI \"^/(index\\.html)?$\" BLOR_HOME_DISCOVERY"));
 assert.ok(rules.includes("    Header append Link \"<https://blorencedesign.com/llms.txt>; rel=describedby\" env=BLOR_HOME_DISCOVERY"));
 assert.equal((rules.match(/Header append Link/g)??[]).length,1);
});
