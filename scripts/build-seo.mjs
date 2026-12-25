import { readFile, writeFile, mkdir,copyFile } from "node:fs/promises";
import { join,dirname } from "node:path";
import { pages, seoForPath, schemaForPage, siteUrl } from "../src/seo.js";
import { allMedia,serviceParents } from "../src/contentIndex.js";
import {hostingerRewrite} from "./hostinger-routing.mjs";
import {moduleForPath} from "../src/routeCatalog.js";
import {markdownFromMarkup} from "./markdown-content.mjs";
process.env.NODE_ENV="production";
const {renderPage}=await import("../.ssr-build/entry-server.js");
const dist="dist";
const markdownPages=new Map();
const template=await readFile(join(dist,"index.html"),"utf8");
const manifest=JSON.parse(await readFile(join(dist,".vite/manifest.json"),"utf8"));
function routePreloads(path,document){
 const key="src/"+moduleForPath(path).slice(2);
 if(!manifest[key])throw new Error("Missing route entry in Vite manifest: "+key);
 const files=new Set(),seen=new Set();
 function visit(name){if(seen.has(name))return;seen.add(name);const entry=manifest[name];if(!entry)throw new Error("Missing module: "+name);(entry.imports||[]).forEach(visit);if(entry.file.endsWith(".js"))files.add(entry.file);}
 visit(key);
 const hints=[...files].filter(file=>!document.includes('href="/'+file+'"')&&!document.includes('src="/'+file+'"')).map(file=>'<link rel="modulepreload" crossorigin href="/'+file+'">');
 return document.replace("</head>",()=>hints.join("\n    ")+"\n  </head>");
}

const marker=/<!-- route-seo:start -->[\s\S]*?<!-- route-seo:end -->/;
if(!marker.test(template))throw new Error("Missing SEO marker in built index");
const esc=value=>String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
const meta=(name,content,property=false)=>'<meta data-rh="true" '+(property?"property":"name")+'="'+name+'" content="'+esc(content)+'">';
const json=value=>JSON.stringify(value).replace(/</g,"\\u003c");
 function createDocument(path){
  const p=seoForPath(path);
  const tags=['<title data-rh="true">'+esc(p.title)+'</title>',meta("robots",p.robots)];
  if(p.canonical)tags.push(meta("description",p.description),'<link data-rh="true" rel="canonical" href="'+esc(p.canonical)+'">',meta("og:title",p.title,true),meta("og:description",p.description,true),meta("og:image",siteUrl+p.image,true),meta("og:url",p.canonical,true),meta("twitter:title",p.title),meta("twitter:description",p.description),meta("twitter:image",siteUrl+p.image),'<script data-rh="true" type="application/ld+json">'+json(schemaForPage(p))+'</script>');
  const document=template.replace(marker,()=>tags.join("\n    "));
  const unhinted=pages[path]?document:document.replace(/<!-- analytics-head:start -->[\s\S]*?<!-- analytics-head:end -->/,'').replace(/<!-- analytics-body:start -->[\s\S]*?<!-- analytics-body:end -->/,'');
  const pageDocument=routePreloads(path,unhinted);
  if(pages[path]){
   // Same React components as the interactive site, including the original legacy designs.
   const markup=renderPage(path);
   markdownPages.set(path,markdownFromMarkup(p,markup));
   let pageWithHints=pageDocument;
   if(path==="/"){
    const video=markup.match(/<video\b[^>]*class="full-screen-video"[^>]*>/)?.[0];
    const poster=video?.match(/\bposter="([^"]+)"/)?.[1];
    if(!poster||!poster.startsWith("/assets/"))throw new Error("Missing rendered home hero poster");
    pageWithHints=pageWithHints.replace("</head>",()=>'<link rel="preload" as="image" href="'+esc(poster)+'" fetchpriority="high">\n  </head>');
   }
   return pageWithHints.replace('<div id="root"></div>',()=>'<div id="root">'+markup+'</div>');
  }
  return pageDocument.replace("</body>",'<noscript><main><h1>'+esc(p.title)+'</h1><p><a href="/">Return to the homepage</a></p></main></noscript></body>');
 }
 for(const path of Object.keys(pages)){
  const target=path==="/"?join(dist,"index.html"):join(dist,"_route-pages",path.slice(1)+".html");
  await mkdir(dirname(target),{recursive:true});await writeFile(target,createDocument(path));
 }
 const mdDir=join(dist,"_agent-content");
 await mkdir(mdDir,{recursive:true});
 const mdRoutes={};
 for(const [path,markdown] of markdownPages){
  const name="page-"+Object.keys(mdRoutes).length+".md";
  mdRoutes[path]={markdown:name,html:path==="/"? "index.html":"_route-pages/"+path.slice(1)+".html",canonical:siteUrl+path};
  await writeFile(join(mdDir,name),markdown);
 }
 await writeFile(join(mdDir,"routes.json"),JSON.stringify(mdRoutes));
 await writeFile(join(dist,"_route-pages","admin-leads.html"),createDocument("/admin/leads"));
 await writeFile(join(dist,"_route-pages","404.html"),createDocument("/not-found"));
 const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+Object.keys(pages).map(path=>"  <url><loc>"+esc(siteUrl+path)+"</loc></url>").join("\n")+"\n</urlset>\n";
 await writeFile(join(dist,"sitemap.xml"),sitemap);
 await writeFile(join(dist,".htaccess"),hostingerRewrite());
 const llms="# Blorence Design\n\n> India-based creative and web development studio. We welcome local and international remote project enquiries.\n\n## Main pages\n"+Object.keys(pages).filter(path=>!path.startsWith("/services/")&&!path.startsWith("/portfolio/")).map(path=>"- ["+pages[path].label+"]("+siteUrl+path+"): "+pages[path].description).join("\n")+"\n\n## Services\n"+serviceParents.map(parent=>"\n### "+parent.label+"\n"+[parent.path,...pages[parent.path].children].map(path=>"- ["+pages[path].label+"]("+siteUrl+path+"): "+pages[path].description).join("\n")).join("\n")+"\n\n## Portfolio projects\n"+pages["/portfolio"].children.map(path=>"- ["+pages[path].label+"]("+siteUrl+path+"): "+pages[path].description).join("\n")+"\n";
 await writeFile(join(dist,"llms.txt"),llms);
 await mkdir(join(dist,"media"),{recursive:true});
 for(const image of allMedia.filter(image=>Object.values(pages).some(page=>page.image===image.src)))await copyFile(image.source,join(dist,image.src));
 console.log("Built "+Object.keys(pages).length+" canonical route documents, sitemap, llms.txt, redirects and original visual components.");
