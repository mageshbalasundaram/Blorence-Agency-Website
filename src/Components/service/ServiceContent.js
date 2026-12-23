import React from "react";
import {contentByPath,crumbsFor} from "../../contentIndex.js";
const h=React.createElement;
export default function ServiceContent({path,LinkComponent}) {
 const data=contentByPath[path]; if(!data)return null;
 const link=(href,text,className)=>href.startsWith("/")&&LinkComponent?h(LinkComponent,{to:href,className},text):h("a",{href,className},text);
 const crumbs=crumbsFor(path);
 const header=h("header",{className:"bd-service-hero"},
  h("nav",{"aria-label":"Breadcrumb",className:"bd-service-crumb"},crumbs.map((item,i)=>h(React.Fragment,{key:item.path},i?" / ":null,i===crumbs.length-1?item.label:link(item.path,item.label)))),
  h("p",{className:"bd-service-kicker"},"BLORENCE DESIGN / DIGITAL SERVICES"),
  h("h1",{"data-service-reveal":true},data.h1),
  data.intro?h("p",{className:"bd-service-lead","data-service-reveal":true},data.intro):null,
  link("/contact","Discuss your project →","bd-service-cta")
 );
 const groups=[];let current={heading:null,blocks:[]};
 for(const b of data.blocks){if(b.type==="h2"){if(current.blocks.length||current.heading)groups.push(current);current={heading:b.text,blocks:[]};} else current.blocks.push(b)}
 if(current.blocks.length||current.heading)groups.push(current);
 function renderGroup(g,i){
  const elements=[];let cards=[];let card=null;let faq=[];let list=[];
  function flushCard(){if(card){cards.push(card);card=null}}
  function flushCards(){flushCard();if(cards.length){elements.push(h("div",{className:"bd-service-grid",key:"cards"+elements.length},cards.map((c,k)=>h("article",{className:"bd-service-card",key:k,"data-service-reveal":true},h("h3",null,c.title),c.blocks.map((x,n)=>renderBlock(x,n))))));cards=[]}}
  function flushFaq(){if(faq.length){elements.push(h("div",{className:"bd-service-faq",key:"faq"+elements.length},faq.map((x,k)=>h("details",{key:k,open:true},h("summary",null,x.text),h("p",null,x.answer)))));faq=[]}}
  function flushList(){if(list.length){elements.push(h("ul",{className:"bd-service-steps",key:"list"+elements.length},list.map((x,k)=>h("li",{key:k},x.text))));list=[]}}
  function renderBlock(x,k){return x.type==="cta"?h("p",{key:k},link(x.href,x.text+" ↗","bd-service-text-link")):h("p",{key:k},x.text);}
  for(const b of g.blocks){
   if(b.type==="h3"){flushFaq();flushList();flushCard();card={title:b.text,blocks:[]};continue}
   if(b.type==="faq"){flushCards();flushList();faq.push(b);continue}
   if(b.type==="li"){flushCards();flushFaq();list.push(b);continue}
   if(card){card.blocks.push(b);continue}
   flushCards();flushFaq();flushList();elements.push(renderBlock(b,elements.length));
  }
  flushCards();flushFaq();flushList();
  return h("section",{key:i,className:"bd-service-fit"},g.heading?h("h2",{"data-service-reveal":true},g.heading):null,elements);
 }
 return h("main",{className:"bd-service-page"},header,groups.map(renderGroup),
  h("section",null,h("h2",{"data-service-reveal":true},"Related services and work"),h("div",{className:"bd-service-grid"},data.related.map((r,i)=>h("article",{key:i,className:"bd-service-card"},h("h3",null,link(r.path,r.label+" ↗")))))),
  h("section",{className:"bd-service-end"},h("h2",null,"Let's build the right solution."),h("p",null,"Share your goals and project requirements."),link("/contact","Start a conversation →","bd-service-cta")," ",link("/portfolio","Explore our work ↗","bd-service-text-link"))
 );
}
