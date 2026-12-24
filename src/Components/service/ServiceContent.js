import React from "react";
import {pages,breadcrumbsForPath} from "../../seo.js";
const serviceParents=pages["/services"].children.map(path=>({path,...pages[path]}));
function clusterFor(path){
 const i=serviceParents.findIndex(parent=>path===parent.path||path.startsWith(parent.path+"/"));
 if(i<0)return null;
 const parent=serviceParents[i],members=[parent,...parent.children.map(path=>({path,...pages[path]}))];
 return {number:i+1,parent,pages:members,index:members.findIndex(item=>item.path===path)};
}
import dkWebsite from "../../assets/Images/dkwebsite.png";
import creativeHero from "../../assets/Images/creative-hero.jpg";
import automotiveStorefront from "../../assets/Images/automotive-storefront-redacted.jpg";
import dkMobile from "../../assets/Images/dk-iPhone.jpg";
import theesha from "../../assets/Images/tdimage1.jpg";
import theeshaIdentity from "../../assets/Images/td-front.png";
import dsPackaging from "../../assets/Images/ds-packaging.jpg";
import dsProduct from "../../assets/Images/ds-product-1.jpg";
import kaelynSocial from "../../assets/Images/kcshowcase4.png";
import monkeyAd from "../../assets/Images/mb-ad.jpg";
import dkPerformance from "../../assets/Images/dkgperformance.png";
const h=React.createElement;
const media=[
 [{src:dkWebsite,alt:"DK A/C Service website design shown on a desktop screen",credit:"DK A/C Service · website design"},{src:dkMobile,alt:"DK A/C Service responsive mobile website mockup",credit:"DK A/C Service · responsive website"}],
 [{src:dkMobile,alt:"Mobile screen design for DK A/C Service",credit:"DK A/C Service · mobile interface"},{src:dkWebsite,alt:"Desktop website presentation for DK A/C Service",credit:"DK A/C Service · website interface"}],
 [{src:theeshaIdentity,alt:"Theesha Dresses logo and gold-and-green identity presentation",credit:"Theesha Dresses · visual identity"},{src:theesha,alt:"Theesha Dresses campaign image with its brand mark",credit:"Theesha Dresses · brand presentation"}],
 [{src:dsPackaging,alt:"Purple DS Whipping Soap product packaging dieline",credit:"DS Whipping · packaging design"},{src:dsProduct,alt:"DS Whipping Soap product packaging presentation",credit:"DS Whipping · product design"}],
 [{src:kaelynSocial,alt:"Kaelyn Care healthcare social media creative and mobile display",credit:"Kaelyn Care · social creatives"},{src:monkeyAd,alt:"MonkeyBun digital advertising artwork presentation",credit:"MonkeyBun · campaign creative"}],
 [{src:dkPerformance,alt:"DK A/C Service website performance and digital project presentation",credit:"DK A/C Service · project presentation"},{src:dkWebsite,alt:"DK A/C Service website project",credit:"DK A/C Service · website design"}],
];
const casePaths=["/portfolio/dkacservice","/portfolio/dkacservice","/portfolio/theeshadresses","/portfolio/dswhipping","/portfolio/kaelyncare","/portfolio/dkacservice"];
const imageBackgrounds=["#0a2b3c","#060808","#2f3827","#542d76","#101414","#222629"];
function mediaForCluster(group,index=0){const item=media[group][index%media[group].length];return {...item,casePath:item.src===monkeyAd?"/portfolio/monkeybun":casePaths[group],bg:imageBackgrounds[group]};}
const shortLabels=["Web development","UI/UX","Brand identity","Graphic & print","Social & motion","SEO & performance"];
const iconPaths=[
 ["M3 5h18v14H3z","M3 9h18M7 7h.01M10 7h.01M8 14l-2 2 2 2M16 14l2 2-2 2M13 13l-2 6"],
 ["M5 3h14v18H5z","M8 6h8M8 10h8v5H8zM8 18h5"],
 ["M12 2l10 10-10 10L2 12z","M12 2v20M2 12h20"],
 ["M4 7l8-4 8 4v10l-8 4-8-4z","M4 7l8 4 8-4M12 11v10"],
 ["M4 4h16v16H4z","M9 8l7 4-7 4zM2 8h2M20 16h2"],
 ["M4 20V4M4 20h16","M7 15l4-5 4 3 5-7M17 6h3v3"],
];
function Icon({index=0}){
 const paths=iconPaths[index%iconPaths.length];
 return h("svg",{className:"bd-service-icon","aria-hidden":"true",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:1.45,strokeLinecap:"round",strokeLinejoin:"round"},
  paths.map((d,i)=>h("path",{key:i,d,pathLength:1,"data-service-icon-stroke":true})));
}
function projectImage(image,{hero=false,LinkComponent}={}){
 if(!image)return null;
 const linkProps=LinkComponent?{to:image.casePath}:{href:image.casePath};
 return h("figure",{className:"bd-service-project","data-service-image":true},
  h(LinkComponent||"a",{...linkProps,className:"bd-service-project-link","aria-label":"View "+image.credit+" case study"},
   h("div",{className:"bd-service-project-frame",style:{backgroundColor:image.bg}},h("img",{src:image.src,alt:image.alt,loading:hero?"eager":"lazy",decoding:"async",fetchpriority:hero?"high":"auto"})),
   h("span",{className:"bd-service-project-caption"},h("span",null,image.credit),h("span",{className:"bd-service-image-mark","aria-hidden":"true"},"↗"))));

}
const rule=()=>h("div",{className:"bd-service-rule","data-service-line":true,"aria-hidden":"true"});
const number=i=>String(i+1).padStart(2,"0");
export default function ServiceContent({path,data,LinkComponent}) {
 if(!data)return null;
 const isHub=path==="/services",isLocation=path.startsWith("/locations/"),cluster=clusterFor(path)||(isLocation?clusterFor("/services/website-development"):null);
 const link=(href,text,className)=>href.startsWith("/")&&!href.includes("#")&&LinkComponent?h(LinkComponent,{to:href,className},text):h("a",{href,className},text);
 const crumbs=breadcrumbsForPath(path);
 const groups=[];let current={heading:null,blocks:[]};
 for(const b of data.blocks){if(b.type==="h2"){if(current.blocks.length||current.heading)groups.push(current);current={heading:b.text,blocks:[]};}else current.blocks.push(b);}
 if(current.blocks.length||current.heading)groups.push(current);
 const leading=isHub&&groups[0]?.heading===null?groups.shift():null;
 const firstHubCopy=leading?.blocks.find(b=>b.type==="p");
 const extraHubCopy=leading?.blocks.filter(b=>b.type==="p"&&b!==firstHubCopy)||[];
 const hubHeroBlocks=leading?.blocks.filter(b=>b.type!=="p"||b===firstHubCopy)||[];
 // Use the actual public Shopify project on its matching service page only.
 const shopifyPage=path.endsWith("/shopify-development");
 const wooCommercePage=path.endsWith("/woocommerce-development");
 const reactPage=path.endsWith("/react-development");
 const image=reactPage?{src:creativeHero,alt:"Creative designer React portfolio homepage",credit:"Creative designer portfolio · React development",casePath:"/portfolio/creative-designer-portfolio",bg:"#db469a"}:shopifyPage?{src:automotiveStorefront,alt:"Automotive Shopify storefront and vehicle selector",credit:"Automotive store · Shopify development",casePath:"/portfolio/automotive-shopify-store",bg:"#181819"}:wooCommercePage?mediaForCluster(3,1):cluster?mediaForCluster(cluster.number-1,cluster.number===1?1:cluster.index):null;
 function renderBlock(x,k){return x.type==="cta"?h("div",{className:"bd-service-action",key:k},link(x.href,x.text+" ↗","bd-service-cta")):h("p",{key:k},x.text);}
 const header=h("header",{className:"bd-service-hero "+(isHub?"bd-service-hub-hero":"bd-service-detail-hero")},
  h("div",{className:"bd-service-inner"},
   h("nav",{"aria-label":"Breadcrumb",className:"bd-service-crumb"},crumbs.map((item,i)=>h(React.Fragment,{key:item.path},i?h("span",{className:"bd-crumb-slash","aria-hidden":"true"}," / "):null,i===crumbs.length-1?h("span",{"aria-current":"page"},item.label):link(item.path,item.label)))),
   h("div",{className:"bd-service-heading-row"},h("p",{className:"bd-service-kicker"},"BLORENCE DESIGN / "+(isHub?"SERVICE":isLocation?"LOCATIONS":"DIGITAL SERVICES")),h("span",{className:"bd-service-kicker bd-service-index-no"},isHub?"06 CORE DISCIPLINES":isLocation?"CHENNAI":number(cluster.number-1)+" / "+number(cluster.index))),
   rule(),
   h("div",{className:"bd-service-hero-grid"},
    h("div",{className:"bd-service-hero-copy"},
     h("h1",{"data-service-reveal":"headline"},data.h1),
     !isHub&&data.intro?h("p",{className:"bd-service-lead","data-service-reveal":"copy"},data.intro):null,
     !isHub?link("/contact","Discuss your project →","bd-service-cta"):null),
    isHub?h("div",{className:"bd-service-hub-intro","data-service-reveal":"copy"},hubHeroBlocks.map(renderBlock)):projectImage(image,{hero:true,LinkComponent})
   )
  ));
 const index=isHub?h("nav",{className:"bd-service-index","aria-label":"Explore our service categories"},h("div",{className:"bd-service-inner bd-service-index-grid"},serviceParents.map((p,i)=>h("a",{href:"#discipline-"+i,key:p.path,className:"bd-service-index-item","data-service-index":i},h("span",null,number(i)),shortLabels[i],h("span",{"aria-hidden":"true"},"↘"))))):null;
 let darkAt=groups.findIndex(g=>/how|process|working|handover|delivery|approach/i.test(g.heading||"")&&!g.blocks.some(b=>b.type==="faq"));
 if(darkAt<=0)darkAt=groups.findIndex((g,i)=>i>=1&&!g.blocks.some(b=>b.type==="faq"));
 function renderGroup(g,i){
  const elements=[];let cards=[];let card=null;let faq=[];let list=[];
  const showcase=isHub&&i===0;
  const dark=!showcase&&i===darkAt;
  function flushCard(){if(card){cards.push(card);card=null}}
  function flushCards(){flushCard();if(cards.length){
   if(showcase){
    elements.push(h("div",{className:"bd-service-showcases",key:"showcase"+elements.length},cards.map((c,k)=>{
     const target=c.blocks.find(b=>b.type==="cta"&&b.href.startsWith("/services/"))?.href;
     const cat=target?clusterFor(target):null;const catIndex=cat?cat.number-1:k;
     return h("article",{className:"bd-service-showcase",id:"discipline-"+catIndex,key:k,"data-service-showcase":catIndex},
      h("div",{className:"bd-service-showcase-copy"},
       h("div",{className:"bd-service-card-meta"},h(Icon,{index:catIndex}),h("span",null,"0"+(catIndex+1)+" / 06")),
       h("h3",{"data-service-reveal":"headline"},c.title),
       h("div",{className:"bd-service-showcase-content","data-service-reveal":"copy"},c.blocks.map(renderBlock)),
       target?h("div",{className:"bd-service-tags"},(clusterFor(target)?.pages.slice(1,4)||[]).map(p=>h(React.Fragment,{key:p.path},link(p.path,p.label,"bd-service-tag")))):null),
      projectImage(mediaForCluster(catIndex%media.length,catIndex===0?1:0),{LinkComponent}));
    })));
   }else{
    elements.push(h("div",{className:"bd-service-grid",key:"cards"+elements.length},cards.map((c,k)=>h("article",{className:"bd-service-card",key:k,"data-service-reveal":"card"},
     h("div",{className:"bd-service-card-meta"},h(Icon,{index:(cluster?.number??1)-1+k}),h("span",null,number(k))),
     h("h3",null,c.title),c.blocks.map(renderBlock)))));
   }
   cards=[];
  }}
  function flushFaq(){if(faq.length){elements.push(h("div",{className:"bd-service-faq",key:"faq"+elements.length},faq.map((x,k)=>h("details",{key:k,open:k===0?true:undefined},h("summary",null,h("span",null,x.text),h("span",{className:"bd-service-faq-plus","aria-hidden":"true"},"+")),h("p",null,x.answer)))));faq=[]}}
  function flushList(){if(list.length){elements.push(h("ul",{className:"bd-service-steps",key:"list"+elements.length},list.map((x,k)=>h("li",{key:k},x.text))));list=[]}}
  for(const b of g.blocks){
   if(b.type==="h3"){flushFaq();flushList();flushCard();card={title:b.text,blocks:[]};continue}
   if(b.type==="faq"){flushCards();flushList();faq.push(b);continue}
   if(b.type==="li"){flushCards();flushFaq();list.push(b);continue}
   if(card){card.blocks.push(b);continue}
   flushCards();flushFaq();flushList();elements.push(renderBlock(b,elements.length));
  }
  flushCards();flushFaq();flushList();
  const faqGroup=g.blocks.some(b=>b.type==="faq");
  return h("section",{key:i,className:"bd-service-band "+(showcase?"bd-service-band-showcase":dark?"bd-service-band-dark":faqGroup?"bd-service-band-faq":i%2===0?"bd-service-band-light":"bd-service-band-green")},
   h("div",{className:"bd-service-inner"},
    h("div",{className:"bd-service-band-heading"},h("span",{className:"bd-service-section-num"},number(i)),g.heading?h("h2",{"data-service-reveal":"headline"},g.heading):null),
    rule(),h("div",{className:"bd-service-section-content"},showcase?extraHubCopy.map((b,k)=>h("p",{key:"hubintro"+k,className:"bd-service-showcase-intro","data-service-reveal":"copy"},b.text)):null,elements)));
 }
 const related=h("section",{className:"bd-service-band bd-service-band-light bd-service-related"},h("div",{className:"bd-service-inner"},h("div",{className:"bd-service-band-heading"},h("span",{className:"bd-service-section-num"},"↗"),h("h2",{"data-service-reveal":"headline"},"Related services and work")),rule(),
  h("div",{className:"bd-service-grid"},data.related.map((r,i)=>h("article",{key:i,className:"bd-service-card bd-service-related-card","data-service-reveal":"card"},h(Icon,{index:(cluster?.number??1)-1+i}),h("h3",null,link(r.path,r.label+" ↗")))))));
 const closing=h("section",{className:"bd-service-band bd-service-band-dark bd-service-end"},h("div",{className:"bd-service-inner"},rule(),h("div",{className:"bd-service-end-grid"},h("h2",{"data-service-reveal":"headline"},"Let's build the right solution."),h("div",{"data-service-reveal":"copy"},h("p",null,"Share your goals and project requirements."),link("/contact","Start a conversation →","bd-service-cta")," ",link("/portfolio","Explore our work ↗","bd-service-cta")))));
 return h("main",{className:"bd-service-page", "data-service-page":isHub?"hub":"detail"},header,index,groups.map(renderGroup),related,closing);
}
