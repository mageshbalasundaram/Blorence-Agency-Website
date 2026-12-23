import test from "node:test";
import assert from "node:assert/strict";
import {readFile,stat} from "node:fs/promises";
import {pages,legacyRedirects,seoForPath,schemaForPage,siteUrl} from "../src/seo.js";
import {contentByPath,allMedia} from "../src/contentIndex.js";
import {hostingerRewrite} from "./hostinger-routing.mjs";
import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import ServiceContent from "../src/Components/service/ServiceContent.js";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#x27;"})[c]);

test("all 49 route documents contain unique metadata and real primary content before JavaScript",async()=>{
 for(const path of Object.keys(pages)){
  const html=await readFile(path==="/"? "dist/index.html":"dist/_route-pages/"+path.slice(1)+".html","utf8");
  assert.equal((html.match(/<title(?:\s|>)/g)??[]).length,1,path);
  assert.equal((html.match(/name="description"/g)??[]).length,1,path);
  assert.equal((html.match(/rel="canonical"/g)??[]).length,1,path);
  assert.equal((html.match(/<h1(?:\s|>)/g)??[]).length,1,path);
  const p=seoForPath(path),schema=html.match(/<script data-rh="true" type="application\/ld\+json">([^<]+)<\/script>/);
  assert.ok(html.includes('href="'+p.canonical.replace(/&/g,"&amp;")+'"'),path);
  assert.ok(schema,path);assert.deepEqual(JSON.parse(schema[1]),schemaForPage(p),path);
  if(contentByPath[path]){
   const content=contentByPath[path];
   assert.ok(html.includes(esc(content.h1)),path);
   if(path!=="/contact")assert.ok(html.includes(renderToStaticMarkup(React.createElement(ServiceContent,{path}))),path+" content parity");
   for(const b of content.blocks){assert.ok(html.includes(esc(b.text)),path+" "+b.text.slice(0,40));if(b.answer)assert.ok(html.includes(esc(b.answer)),path+" FAQ");}
  }else assert.ok(html.includes(path==="/privacy&policy"?"Analytics and cookies":"Governing Law"),path);
 }
 const sitemap=await readFile("dist/sitemap.xml","utf8");
 assert.equal((sitemap.match(/<loc>/g)??[]).length,49);
 for(const alias of Object.keys(legacyRedirects))assert.ok(!sitemap.includes("<loc>"+siteUrl+alias+"</loc>"),alias);
 for(const path of Object.keys(pages))assert.ok(sitemap.includes("<loc>"+(siteUrl+path).replace(/&/g,"&amp;")+"</loc>"),path);
 for(const f of ["admin-leads.html","404.html"]){const html=await readFile("dist/_route-pages/"+f,"utf8");assert.ok(html.includes('name="robots" content="noindex,nofollow"'));assert.ok(!html.includes('rel="canonical"'))}
 assert.equal(await readFile("dist/.htaccess","utf8"),hostingerRewrite());
 assert.equal(await readFile("public/.htaccess","utf8"),hostingerRewrite());
 assert.equal(await readFile("ops/seo/hostinger.htaccess","utf8"),hostingerRewrite());
 assert.equal(await readFile("dist/robots.txt","utf8"),await readFile("public/robots.txt","utf8"));
 const llms=await readFile("dist/llms.txt","utf8");for(const path of Object.keys(pages))assert.ok(llms.includes("("+siteUrl+path+")"),path);
 assert.ok(!llms.includes("/admin/"));
 for(const image of allMedia)assert.ok((await stat("dist"+image.src)).size>0,image.src);
});
