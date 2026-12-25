import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const base=process.argv[2];
if(!base)throw Error("Pass a local Apache test URL");
const map=JSON.parse(await readFile("dist/_agent-content/routes.json","utf8"));
const htmlAccept="text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8";
const req=(path,accept,method="GET")=>fetch(base+path,{method,headers:accept?{Accept:accept}:{},redirect:"manual"});
for(let attempt=0;attempt<20;attempt++){
 try {await req("/",htmlAccept);break;}catch(e){if(attempt===19)throw e;await new Promise(r=>setTimeout(r,500));}
}
for(const [path,route] of Object.entries(map)){
 const html=await readFile("dist/"+route.html,"utf8");
 const markdown=await readFile("dist/_agent-content/"+route.markdown,"utf8");
 // Interleave negotiated and browser visits to the exact same canonical URL.
 for(const [accept,expected,type] of [[htmlAccept,html,"text/html"],["text/markdown",markdown,"text/markdown"],[htmlAccept,html,"text/html"]]){
  const response=await req(path,accept);
  assert.equal(response.status,200,path+" "+accept);
  assert.ok(response.headers.get("content-type")?.startsWith(type),path+" type "+response.headers.get("content-type"));
  assert.match(response.headers.get("vary")??"",/(?:^|,\s*)accept(?:,|$)/i,path+" Vary");
  assert.equal(await response.text(),expected,path+" exact "+type+" representation");
  if(type==="text/markdown"){
   assert.match(response.headers.get("cache-control")??"",/no-store/i);
   assert.match(response.headers.get("content-signal")??"",/ai-train=no/);
  }
 }
}
for(const accept of ["text/markdown;q=0", "text/html,text/markdown;q=0.8","text/html,text/markdown","*/*"]){
 const response=await req("/",accept);
 assert.equal(response.status,200);
 assert.match(response.headers.get("content-type"),/^text\/html/);
 assert.ok((await response.text()).includes("<div id=\"root\">"));
}
const preferred=await req("/","text/markdown;q=1,text/html;q=0.5");
assert.match(preferred.headers.get("content-type"),/^text\/markdown/);
const head=await req("/","text/markdown","HEAD");
assert.equal(head.status,200);assert.match(head.headers.get("content-type"),/^text\/markdown/);assert.equal(await head.text(),"");
for(const path of ["/_agent-content/serve.php","/_agent-content/routes.json","/_agent-content/page-0.md","/missing-real-route","/portfolio/partzrider"]){
 const response=await req(path,"text/markdown");assert.equal(response.status,404,path);assert.doesNotMatch(response.headers.get("content-type")||"",/^text\/markdown/,path);
}
const admin=await req("/admin/leads","text/markdown");assert.equal(admin.status,200);assert.match(admin.headers.get("content-type"),/^text\/html/);assert.match(await admin.text(),/noindex,nofollow/);
const legacy=await req("/about-us?ref=qa","text/markdown");assert.equal(legacy.status,301);assert.equal(legacy.headers.get("location"),"https://blorencedesign.com/about?ref=qa");
console.log("52 canonical HTML/Markdown pairs, Vary, no-store, q-values, HEAD, legacy redirects and internal/private route isolation passed on Apache.");
