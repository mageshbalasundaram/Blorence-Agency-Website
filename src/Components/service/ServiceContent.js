import React from "react";
import {contentByPath, clusterFor, crumbsFor, mediaFor, casePages, serviceParents} from "../../contentIndex.js";
const h=React.createElement;
const svg=(tag,props,...children)=>h(tag,props,...children);
const vectorParts = [
 [svg("rect",{key:"a",x:50,y:60,width:252,height:164,rx:14,fill:"#fff",stroke:"#04437a",strokeWidth:5}),svg("path",{key:"b",d:"M50 96H302 M75 77h12m12 0h12m12 0h12",stroke:"#04437a",strokeWidth:5,strokeLinecap:"round"}),svg("rect",{key:"c",x:72,y:119,width:142,height:84,rx:9,fill:"#84c620"}),svg("rect",{key:"d",x:230,y:116,width:96,height:142,rx:14,fill:"#04437a",stroke:"white",strokeWidth:5}),svg("rect",{key:"e",x:243,y:136,width:70,height:78,rx:7,fill:"#e8fec7"}),svg("path",{key:"f",d:"M91 142h93m-93 19h55m-55 19h76 M251 230h54",stroke:"#04437a",strokeWidth:5,strokeLinecap:"round"})],
 [svg("rect",{key:"a",x:35,y:63,width:296,height:190,rx:20,fill:"#fff",stroke:"#04437a",strokeWidth:4}),svg("rect",{key:"b",x:52,y:80,width:102,height:155,rx:12,fill:"#04437a"}),svg("rect",{key:"c",x:172,y:80,width:141,height:70,rx:10,fill:"#84c620"}),svg("rect",{key:"d",x:172,y:167,width:65,height:68,rx:10,fill:"#d6ebff"}),svg("rect",{key:"e",x:248,y:167,width:65,height:68,rx:10,fill:"#1182df"}),svg("path",{key:"f",d:"M69 105h65M69 128h43M69 151h53 M188 106h92m-92 16h53",stroke:"#e8fec7",strokeWidth:5,strokeLinecap:"round"})],
 [svg("circle",{key:"a",cx:180,cy:150,r:106,fill:"#fff",stroke:"#04437a",strokeWidth:4}),svg("circle",{key:"b",cx:180,cy:150,r:69,fill:"#84c620"}),svg("circle",{key:"c",cx:180,cy:150,r:44,fill:"#04437a"}),svg("path",{key:"d",d:"M70 150H290M180 41V259",stroke:"#04437a",strokeWidth:2,strokeDasharray:"8 8"}),svg("path",{key:"e",d:"M180 105l39 70h-78z",fill:"white"}),svg("rect",{key:"f",x:252,y:199,width:75,height:50,rx:9,fill:"#1182df"})],
 [svg("rect",{key:"a",x:76,y:49,width:190,height:213,rx:6,fill:"#fff",stroke:"#04437a",strokeWidth:4,transform:"rotate(-8 76 49)"}),svg("rect",{key:"b",x:111,y:58,width:182,height:202,rx:7,fill:"#04437a",transform:"rotate(8 111 58)"}),svg("rect",{key:"c",x:133,y:91,width:133,height:95,rx:4,fill:"#84c620",transform:"rotate(8 133 91)"}),svg("path",{key:"d",d:"M134 199l106 16M132 215l75 12",stroke:"#fff",strokeWidth:5,strokeLinecap:"round"}),svg("circle",{key:"e",cx:96,cy:219,r:32,fill:"#1182df",stroke:"#fff",strokeWidth:4})],
 [svg("rect",{key:"a",x:50,y:47,width:135,height:218,rx:25,fill:"#04437a",stroke:"#fff",strokeWidth:5}),svg("rect",{key:"b",x:68,y:72,width:99,height:146,rx:12,fill:"#e8fec7"}),svg("path",{key:"c",d:"M105 116l38 24-38 24z",fill:"#04437a"}),svg("rect",{key:"d",x:201,y:83,width:112,height:112,rx:18,fill:"#84c620",stroke:"#04437a",strokeWidth:4}),svg("path",{key:"e",d:"M229 139h56m-28-28v56",stroke:"#04437a",strokeWidth:6,strokeLinecap:"round"}),svg("path",{key:"f",d:"M210 225h95",stroke:"#1182df",strokeWidth:12,strokeLinecap:"round"})],
 [svg("rect",{key:"a",x:42,y:55,width:280,height:205,rx:18,fill:"#fff",stroke:"#04437a",strokeWidth:4}),svg("path",{key:"b",d:"M76 216h213M76 216V88",stroke:"#04437a",strokeWidth:4,strokeLinecap:"round"}),svg("rect",{key:"c",x:91,y:160,width:32,height:56,rx:5,fill:"#d6ebff"}),svg("rect",{key:"d",x:139,y:129,width:32,height:87,rx:5,fill:"#1182df"}),svg("rect",{key:"e",x:187,y:110,width:32,height:106,rx:5,fill:"#84c620"}),svg("path",{key:"f",d:"M96 149l58-41 49 12 65-47m-35 1h35v35",stroke:"#04437a",strokeWidth:5,strokeLinecap:"round",strokeLinejoin:"round",fill:"none"})]
];
export function ServiceArt({path,compact=false}) {
 const cluster=clusterFor(path);const kind=cluster?cluster.number-1:path==="/services"?1:path==="/about"?2:path==="/career"?4:0;const n=cluster?cluster.index:0;
 return h("div",{className:"bd-art"+(compact?" bd-art-small":""), "aria-hidden":true},
  svg("svg",{viewBox:"0 0 360 310",role:"presentation",focusable:"false"},
  svg("circle",{cx:180,cy:155,r:132,fill:n%2?"#d7eaff":"#c7eea0"}),
  svg("circle",{cx:180,cy:155,r:145,fill:"none",stroke:"#04437a",strokeOpacity:".19",strokeDasharray:"4 10"}),
  svg("g",{className:"bd-art-motif",transform:n%2?"translate(360 0) scale(-1 1)":undefined},...vectorParts[kind]),
  svg("circle",{cx:32+((n*29)%65),cy:35,r:11,fill:"#1182df"}),
  svg("circle",{cx:324-((n*17)%70),cy:277,r:7,fill:"#84c620"}),
  svg("path",{d:"M316 42h22m-11-11v22M31 253h18m-9-9v18",stroke:"#04437a",strokeWidth:3,strokeLinecap:"round"})),
  cluster&&h("span",{className:"bd-art-code"},String(cluster.number).padStart(2,"0")+" / "+String(n).padStart(2,"0")));
}
const isLocal=href=>typeof href==="string"&&href.startsWith("/");
const link=(href,text,cls,LinkComponent)=>isLocal(href)&&LinkComponent?h(LinkComponent,{to:href,className:cls},text):h("a",{href,className:cls},text);
export function ImageCard({image,eager=false}){return h("img",{src:image.src,alt:image.alt,width:image.width,height:image.height,loading:eager?"eager":"lazy",decoding:"async",className:"bd-media-image"});}
const mediaFeature=path=>mediaFor(path)[0];
export function Breadcrumb({path,LinkComponent}) {
 return h("nav",{"aria-label":"Breadcrumb",className:"bd-breadcrumb"},h("ol",null,crumbsFor(path).map((c,i,a)=>h("li",{key:c.path},i===a.length-1?h("span",{"aria-current":"page"},c.label):link(c.path,c.label,"",LinkComponent)))));
}
function parseBlocks(page){
 let start=0;const lead=[];
 while(start<page.blocks.length && ["p","cta"].includes(page.blocks[start].type))lead.push(page.blocks[start++]);
 const sections=[];let section=null,card=null;
 for(const block of page.blocks.slice(start)){
  if(block.type==="h2"){section={title:block.text,items:[]};sections.push(section);card=null;continue;}
  if(!section){section={title:null,items:[]};sections.push(section);}
  if(block.type==="h3"){card={type:"card",title:block.text,items:[]};section.items.push(card);continue;}
  if(card && (block.type==="p"||(block.type==="cta"&&!card.items.some(b=>b.type==="cta"))))card.items.push(block);else{card=null;section.items.push(block)}
 }
 return {lead,sections};
}
function plainBlock(block,LinkComponent,key) {
 if(block.type==="p")return h("p",{key},block.text);
 if(block.type==="cta")return h("p",{key,className:"bd-link-row"},link(block.href,block.text+" ↗","bd-inline-link",LinkComponent));
 if(block.type==="faq")return h("details",{key,className:"bd-faq"},h("summary",null,block.text),h("p",null,block.answer));
 return null;
}
function findCardPath(card,page){
 const explicit=card.items.find(b=>b.type==="cta"&&isLocal(b.href))?.href;
 if(explicit)return explicit;
 if(page.path==="/portfolio") {
 const text=card.title.toLowerCase().replace(/[^a-z0-9]/g,"");
 return casePages.find(p=>{const q=p.label.toLowerCase().replace(/[^a-z0-9]/g,"");return text.includes(q)||q.includes(text)})?.path;
 }
 return null;
}
function Card({card,page,LinkComponent,index}){
 const target=findCardPath(card,page);
 const media=target?.startsWith("/portfolio/")?mediaFeature(target):null;
 const art=target?.startsWith("/services/")&&target.split("/").length===3;
 const cardLink=target && !card.items.some(b=>b.type==="cta"&&b.href===target);
 return h("article",{className:"bd-card"+(media?" bd-card-media":"")+(art?" bd-card-art":"")},
  media&&link(target,h(ImageCard,{image:media}),"bd-card-image",LinkComponent),
  art&&link(target,h(ServiceArt,{path:target,compact:true}),"bd-card-vector",LinkComponent),
  h("div",{className:"bd-card-inner"},h("span",{className:"bd-card-number","aria-hidden":true},String(index+1).padStart(2,"0")),
  h("h3",null,cardLink?link(target,card.title,"",LinkComponent):card.title),
  ...card.items.map((b,i)=>plainBlock(b,LinkComponent,i)),
  cardLink&&link(target,"View project ↗","bd-inline-link",LinkComponent)));
}
function Sections({page,LinkComponent}){
 const {sections}=parseBlocks(page);
 return h("div",{className:"bd-content-sections"},sections.map((s,index)=>{
 const cards=s.items.filter(x=>x.type==="card");
 const faqs=s.items.filter(x=>x.type==="faq");
 // Maintain source order for paragraphs and CTAs; group only consecutive cards.
 const grouped=[];let pending=[];
 function flush(){if(pending.length){grouped.push({type:"grid",cards:pending});pending=[]}}
 for(const item of s.items){if(item.type==="card")pending.push(item);else{flush();grouped.push(item)}}flush();
 return h("section",{key:index,className:"bd-section"+(faqs.length?" bd-section-faq":"")+(index===sections.length-1&&s.items.some(x=>x.type==="cta")?" bd-section-last":""),"data-reveal":""},
 s.title&&h("div",{className:"bd-section-heading"},h("span",{className:"bd-section-number","aria-hidden":true},String(index+1).padStart(2,"0")),h("h2",null,s.title)),
 h("div",{className:"bd-section-body"},grouped.map((item,i)=>item.type==="grid"?h("div",{key:i,className:"bd-card-grid"},item.cards.map((card,j)=>h(Card,{key:j,card,page,LinkComponent,index:j}))):plainBlock(item,LinkComponent,i))));
 }));
}
function Gallery({path,skipFirst=false}) {
 const images=mediaFor(path).slice(skipFirst?1:0);
 if(!images.length)return null;
 return h("section",{className:"bd-gallery bd-section","data-reveal":""},h("div",{className:"bd-section-heading"},h("span",{className:"bd-section-number","aria-hidden":true},"↘"),h("h2",null,path==="/archive"?"Archive gallery":path==="/about"?"The people behind the work":"Project gallery")),
 h("div",{className:"bd-media-grid"},images.map(image=>h("figure",{key:image.src},h(ImageCard,{image}),h("figcaption",null,image.alt)))));
}
function Related({page,LinkComponent}){
 if(!page.related?.length)return null;
 return h("section",{className:"bd-related bd-section","data-reveal":""},h("div",{className:"bd-section-heading"},h("span",{className:"bd-section-number","aria-hidden":true},"↗"),h("h2",null,"Discover related pages")),h("ul",null,page.related.map(({path,label})=>h("li",{key:path},link(path,label+" ↗","",LinkComponent)))));
}
export default function ServiceContent({path,LinkComponent,children}){
 const page=contentByPath[path];
 if(!page)return null;
 const {lead}=parseBlocks(page);
 const cluster=clusterFor(path);
 const heroImage=(path.startsWith("/portfolio/")||path==="/career")?mediaFeature(path):null;
 const isHome=path==="/";
 const gallery=path.startsWith("/portfolio/")||path==="/archive"||path==="/about";
 return h("main",{className:"bd-page bd-service-page"+(isHome?" bd-home":"")+(path.startsWith("/portfolio/")?" bd-case":"")+(cluster?" bd-cluster-"+cluster.number:"")},
 h("header",{className:"bd-page-hero"},path!=="/"&&h(Breadcrumb,{path,LinkComponent}),
 h("div",{className:"bd-hero-grid"},
 h("div",{className:"bd-hero-copy"},
 h("p",{className:"bd-eyebrow"},cluster?"Blorence Design / "+cluster.parent.label:"Blorence Design / "+page.label),
 h("h1",null,page.h1),
 page.intro&&h("p",{className:"bd-lead"},page.intro),
 ...lead.map((b,i)=>plainBlock(b,LinkComponent,"lead-"+i)),
 !lead.some(b=>b.type==="cta")&&h("div",{className:"bd-hero-actions"},link(path==="/contact"?"#enquiry":"/contact",path==="/contact"?"Open enquiry form ↓":"Discuss your project →","bd-primary",LinkComponent),link("mailto:blorencedesign@gmail.com","Email us ↗","bd-inline-link",LinkComponent))),
 h("div",{className:"bd-hero-visual"},heroImage?h("div",{className:"bd-case-image"},h(ImageCard,{image:heroImage,eager:true})):h(ServiceArt,{path}),h("div",{className:"bd-art-caption"},h("span",null,cluster?cluster.parent.label:"The creative design powerhouse"),h("span",null,"BLORENCE / "+(cluster?String(cluster.number).padStart(2,"0"):"STUDIO")))))),
 children,
 isHome&&h("section",{className:"bd-reel bd-section","data-reveal":""},h("h2",null,"The Blorence design reel"),h("video",{controls:true,playsInline:true,preload:"none",poster:"/blorence_logo.png",width:1280,height:720},h("source",{src:"/media/blorence-intro.webm",type:"video/webm"}),"Your browser does not support this video.")),
 h(Sections,{page,LinkComponent}),gallery&&h(Gallery,{path,skipFirst:path.startsWith("/portfolio/")}),h(Related,{page,LinkComponent}));
}
