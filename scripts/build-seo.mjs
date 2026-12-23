import { readFile, writeFile, mkdir,copyFile,mkdtemp,rm } from "node:fs/promises";
import { join,dirname } from "node:path";
import { pathToFileURL } from "node:url";
import { pages, seoForPath, schemaForPage, siteUrl } from "../src/seo.js";
import { contentByPath,allMedia,serviceParents } from "../src/contentIndex.js";
import {hostingerRewrite} from "./hostinger-routing.mjs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {transform} from "esbuild";
import ServiceContent from "../src/Components/service/ServiceContent.js";
const h=React.createElement,dist="dist";
const template=await readFile(join(dist,"index.html"),"utf8");
const marker=/<!-- route-seo:start -->[\s\S]*?<!-- route-seo:end -->/;
if(!marker.test(template))throw new Error("Missing SEO marker in built index");
const esc=value=>String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
const meta=(name,content,property=false)=>'<meta data-rh="true" '+(property?"property":"name")+'="'+name+'" content="'+esc(content)+'">';
const json=value=>JSON.stringify(value).replace(/</g,"\\u003c");
const nav=["/","/services","/portfolio","/about","/contact","/career"];
const temporary=await mkdtemp(join(process.cwd(),".legal-render-"));
try{
 const legal={};
 for(const [path,name] of [["/T&C","TermsAndConditions"],["/privacy&policy","PrivacyPolicy"]]){
  const source=await readFile("src/Components/"+name+".jsx","utf8");
  const compiled=await transform(source,{loader:"jsx",jsx:"automatic",format:"esm"});
  const target=join(temporary,name+".mjs");await writeFile(target,compiled.code);
  legal[path]=(await import(pathToFileURL(target).href)).default;
 }
 function staticNav(){return h("nav",{className:"bd-static-nav","aria-label":"Main navigation"},h("a",{href:"/","aria-label":"Blorence Design home"},h("img",{src:"/blorence_logo.png",alt:"Blorence Design",width:70,height:70})),h("div",null,nav.slice(1).map(path=>h("a",{key:path,href:path},pages[path].label))))}
 function createDocument(path){
  const p=seoForPath(path);
  const tags=['<title data-rh="true">'+esc(p.title)+'</title>',meta("robots",p.robots)];
  if(p.canonical)tags.push(meta("description",p.description),'<link data-rh="true" rel="canonical" href="'+esc(p.canonical)+'">',meta("og:title",p.title,true),meta("og:description",p.description,true),meta("og:image",siteUrl+p.image,true),meta("og:url",p.canonical,true),meta("twitter:title",p.title),meta("twitter:description",p.description),meta("twitter:image",siteUrl+p.image),'<script data-rh="true" type="application/ld+json">'+json(schemaForPage(p))+'</script>');
  const document=template.replace(marker,()=>tags.join("\n    "));
  if(contentByPath[path]||legal[path]){
   const fallbackContact=path==="/contact"?h("section",{className:"bd-section",id:"enquiry"},h("h2",null,"Send us an enquiry"),h("p",null,"Enable JavaScript for the enquiry form, or email "),h("a",{href:"mailto:blorencedesign@gmail.com"},"blorencedesign@gmail.com")):null;
   const content=contentByPath[path]?h(ServiceContent,{path},fallbackContact):h(legal[path]);
   // Render the same content components and route headings for visitors with or without JS.
   // The interactive contact form is replaced by a truthful email fallback without JavaScript.
   const markup=renderToStaticMarkup(h(React.Fragment,null,staticNav(),content,h("footer",{className:"bd-static-nav"},h("div",null,h("a",{href:"/services"},"Services"),h("a",{href:"/portfolio"},"Portfolio"),h("a",{href:"/T&C"},"Terms and Conditions"),h("a",{href:"/privacy&policy"},"Privacy Policy")),h("a",{href:"mailto:blorencedesign@gmail.com"},"Email Blorence Design"))));
   return document.replace('<div id="root"></div>',()=>'<div id="root">'+markup+'</div>');
  }
  return document.replace("</body>",'<noscript><main><h1>'+esc(p.title)+'</h1><p><a href="/">Return to the homepage</a></p></main></noscript></body>');
 }
 for(const path of Object.keys(pages)){
  const target=path==="/"?join(dist,"index.html"):join(dist,"_route-pages",path.slice(1)+".html");
  await mkdir(dirname(target),{recursive:true});await writeFile(target,createDocument(path));
 }
 await writeFile(join(dist,"_route-pages","admin-leads.html"),createDocument("/admin/leads"));
 await writeFile(join(dist,"_route-pages","404.html"),createDocument("/not-found"));
 const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+Object.keys(pages).map(path=>"  <url><loc>"+esc(siteUrl+path)+"</loc></url>").join("\n")+"\n</urlset>\n";
 await writeFile(join(dist,"sitemap.xml"),sitemap);
 await writeFile(join(dist,".htaccess"),hostingerRewrite());
 const llms="# Blorence Design\n\n> India-based creative and web development studio. We welcome local and international remote project enquiries.\n\n## Main pages\n"+Object.keys(pages).filter(path=>!path.startsWith("/services/")&&!path.startsWith("/portfolio/")).map(path=>"- ["+pages[path].label+"]("+siteUrl+path+"): "+pages[path].description).join("\n")+"\n\n## Services\n"+serviceParents.map(parent=>"\n### "+parent.label+"\n"+[parent.path,...pages[parent.path].children].map(path=>"- ["+pages[path].label+"]("+siteUrl+path+"): "+pages[path].description).join("\n")).join("\n")+"\n\n## Portfolio projects\n"+pages["/portfolio"].children.map(path=>"- ["+pages[path].label+"]("+siteUrl+path+"): "+pages[path].description).join("\n")+"\n";
 await writeFile(join(dist,"llms.txt"),llms);
 await mkdir(join(dist,"media"),{recursive:true});
 for(const image of allMedia)await copyFile(image.source,join(dist,image.src));
 await copyFile("src/assets/Videos/blorence-intro.webm",join(dist,"media/blorence-intro.webm"));
 console.log("Built "+Object.keys(pages).length+" canonical route documents, sitemap, llms.txt, redirects and "+allMedia.length+" existing images.");
}finally{await rm(temporary,{recursive:true,force:true})}
