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
// A page-specific visual mark (not a client logo or screenshot) within each
// cluster illustration. Each specialist has a distinct relevant icon.
const specialistGlyphs={
 "wordpress-development":"M3 5h18v14H3z M3 9h18 M7 13h4m2 0h4m-10 3h10",
 "shopify-development":"M5 9h14l2 12H3z M9 9V6a3 3 0 0 1 6 0v3",
 "woocommerce-development":"M3 4h3l2 11h11l2-8H7 M10 20h.1m7 0h.1",
 "react-development":"M12 12h.1 M3 12c0-4 18-4 18 0s-18 4-18 0 M8 4c4-2 12 14 8 16S4 6 8 4 M16 4c-4-2-12 14-8 16S20 6 16 4",
 "animated-websites":"M3 8h6m-6 4h4m-4 4h6 M11 5l10 7-10 7z",
 "website-redesign":"M4 7h14l-3-3m3 3-3 3 M20 17H6l3-3m-3 3 3 3 M4 11v2m16-2v2",
 "landing-pages":"M12 3a9 9 0 1 0 9 9 M12 7a5 5 0 1 0 5 5 M12 12l8-8m-4 0h4v4",
 "website-maintenance":"M14 6a5 5 0 0 0-7 6l-4 4 5 5 4-4a5 5 0 0 0 6-7l-3 3-3-3z",
 "website-ui-ux":"M3 4h18v16H3z M3 8h18 M7 11h6v6H7m8-6h3m-3 3h3m-3 3h3",
 "mobile-app-design":"M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2 M10 18h4",
 "dashboard-design":"M3 4h18v16H3z M3 9h18 M7 17v-4m5 4v-6m5 6v-3",
 "design-systems":"M3 3h8v8H3z M13 3h8v8h-8z M3 13h8v8H3z M13 13h8v8h-8z",
 "prototyping":"M3 4h7v6H3z M14 14h7v6h-7z M10 7h5v7m-3-3 3 3 3-3",
 "logo-design":"M12 3l9 17H3z M12 9v5m-3 4h6",
 "brand-guidelines":"M3 5h8v14H3z M13 5h8v14h-8 M6 8h2m-2 3h2m5 2h5m-5 3h5",
 "rebranding":"M4 4v7h7 M4 11a8 8 0 1 1 1 7 M20 20v-7h-7",
 "packaging-design":"M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10",
 "brochure-catalogue-design":"M3 5h7l2 2 2-2h7v14h-7l-2 2-2-2H3z M12 7v14 M6 8h3m-3 3h3m6-3h3m-3 3h3",
 "poster-print-ad-design":"M5 3h14v18H5z M8 7h8v6H8z M8 16h8m-8 2h5",
 "business-stationery":"M3 5h18v10H3z M6 9h6m-6 3h4 M7 15v4h14v-4",
 "presentation-design":"M3 4h18v12H3z M12 16v5m-5 0h10 M7 12l4-4 3 3 3-4",
 "social-media-creatives":"M4 4h16v16H4z M7 7h10v8H7z M7 17h4m2 0h4",
 "ad-creatives":"M4 7h10l6-4v18l-6-4H4z M7 17v4m7-14v10",
 "motion-graphics":"M3 5h18v14H3z M9 9l7 3-7 3z M6 3h12m-12 18h12",
 "seo-audit":"M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M15 15l6 6 M7 10l2 2 4-5",
 "website-speed-optimization":"M4 18a8 8 0 1 1 16 0 M12 17l4-7 M7 13l-1-1m6-4v2m5 3 1-1",
 "structured-data-schema":"M9 4H7v6l-3 2 3 2v6h2 M15 4h2v6l3 2-3 2v6h-2 M12 8v8",
 "crawlability-indexing":"M3 4h7v6H3z M14 4h7v6h-7z M9 15h6v6H9z M6 10v3h12v-3 M12 13v2",
 "seo-migration":"M3 6h15l-4-3m4 3-4 3 M21 18H6l4-3m-4 3 4 3 M3 10v4m18-4v4"
};
export function ServiceArt({path,compact=false}) {
 const cluster=clusterFor(path);const kind=cluster?cluster.number-1:path==="/services"?1:path==="/about"?2:path==="/career"?4:0;const n=cluster?cluster.index:0;const glyph=specialistGlyphs[path.split("/").at(-1)];
 return h("div",{className:"bd-art"+(compact?" bd-art-small":""), "aria-hidden":true},
  svg("svg",{viewBox:"0 0 360 310",role:"presentation",focusable:"false"},
  svg("circle",{cx:180,cy:155,r:132,fill:n%2?"#d7eaff":"#c7eea0"}),
  svg("circle",{cx:180,cy:155,r:145,fill:"none",stroke:"#04437a",strokeOpacity:".19",strokeDasharray:"4 10"}),
  svg("g",{className:"bd-art-motif",transform:n%2?"translate(360 0) scale(-1 1)":undefined},...vectorParts[kind]),
  svg("circle",{cx:32+((n*29)%65),cy:35,r:11,fill:"#1182df"}),
  svg("circle",{cx:324-((n*17)%70),cy:277,r:7,fill:"#84c620"}),
  glyph&&svg("g",{transform:"translate(276 16)"},svg("rect",{x:0,y:0,width:60,height:60,rx:15,fill:"#04437a",stroke:"#fff",strokeWidth:3}),svg("path",{d:glyph,transform:"translate(12 12) scale(1.5)",fill:"none",stroke:"#e8fec7",strokeWidth:1.55,strokeLinecap:"round",strokeLinejoin:"round"})),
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
 return h("section",{key:index,id:page.path==="/"&&s.title==="What we do"?"service":undefined,className:"bd-section"+(faqs.length?" bd-section-faq":"")+(index===sections.length-1&&s.items.some(x=>x.type==="cta")?" bd-section-last":""),"data-reveal":""},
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
