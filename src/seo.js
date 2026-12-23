import { allContent,contentByPath,servicePages,serviceParents,casePages,mediaFor,parentFor,crumbsFor } from "./contentIndex.js";
export const siteUrl="https://blorencedesign.com";
const logo="/blorence_logo.png";
const orgID=siteUrl+"/#organization";
const websiteID=siteUrl+"/#website";
const legal={
 "/T&C":{label:"Terms and Conditions",title:"Terms and Conditions | Blorence Design",description:"Read the terms and conditions for using the Blorence Design website.",heading:"Terms and Conditions",image:logo},
 "/privacy&policy":{label:"Privacy Policy",title:"Privacy Policy | Blorence Design",description:"Read Blorence Design’s privacy notice, including enquiry handling, Google Analytics, cookies and privacy contact details.",heading:"Privacy Policy",image:logo}
};
export const pages={
 ...Object.fromEntries(allContent.map(p=>[p.path,{
  label:p.label,title:p.title,description:p.description,heading:p.h1,
  image:p.path.startsWith("/portfolio/")?(mediaFor(p.path)[0]?.src??logo):p.path==="/about"?"/srinithi.jpg":logo,
  parent:parentFor(p.path),service:p.path.startsWith("/services/"),
  collection:p.path==="/services"||p.path==="/portfolio"||p.path==="/archive",
  creativeWork:p.path.startsWith("/portfolio/"),
  children:p.path==="/" ? ["/services","/portfolio","/about","/contact"] : p.path==="/services"?serviceParents.map(x=>x.path):p.path==="/portfolio"?casePages.map(x=>x.path):servicePages.filter(x=>parentFor(x.path)===p.path).map(x=>x.path),
 }])),
 ...legal,
};
export const legacyRedirects={
 "/contact-us":"/contact","/our-portfolio":"/portfolio",
 "/website-development":"/services/website-development",
 "/wordpress-development":"/services/website-development/wordpress-development",
 "/shopify-development":"/services/website-development/shopify-development",
 "/react-development":"/services/website-development/react-development",
 "/technical-seo":"/services/technical-seo",
 "/dkacservice":"/portfolio/dkacservice","/dswhipping":"/portfolio/dswhipping",
 "/kaelyncare":"/portfolio/kaelyncare","/theeshadresses":"/portfolio/theeshadresses","/monkeybun":"/portfolio/monkeybun",
 "/work-monkeybun":"/portfolio/monkeybun","/work-theesha-dresses":"/portfolio/theeshadresses",
 "/work-dswhipping":"/portfolio/dswhipping","/work-kaelyncare":"/portfolio/kaelyncare"
};
const lookup=new Map(Object.keys(pages).map(path=>[path.toLowerCase(),path]));
for(const [from,to] of Object.entries(legacyRedirects))lookup.set(from,to);
export function seoForPath(pathname){
 const normalized=pathname.replace(/\/+$/,"")||"/";let decoded=normalized;
 try{decoded=decodeURIComponent(normalized)}catch{}
 const canonicalPath=lookup.get(decoded.toLowerCase());
 if(canonicalPath)return {...pages[canonicalPath],canonicalPath,canonical:siteUrl+canonicalPath,robots:"index,follow"};
 if(decoded.toLowerCase()==="/admin/leads")return {title:"Private Leads | Blorence Design",description:null,robots:"noindex,nofollow"};
 return {title:"Page Not Found | Blorence Design",description:null,robots:"noindex,nofollow"};
}
export function schemaForPage(page){
 if(!page.canonicalPath)return null;
 const path=page.canonicalPath;
 const webpageID=page.canonical+"#webpage";
 const graph=[
  {"@type":"Organization","@id":orgID,name:"Blorence Design",url:siteUrl+"/",logo:siteUrl+logo,
   sameAs:["https://www.linkedin.com/company/blorencedesign/","https://www.instagram.com/blorence_design/","https://www.facebook.com/blorencedesigning","https://in.pinterest.com/blorencedesign/","https://www.behance.net/blorencedesign1"],
   contactPoint:{"@type":"ContactPoint",telephone:"+91-90879-18818",email:"blorencedesign@gmail.com",contactType:"customer service"}},
  {"@type":"WebSite","@id":websiteID,name:"Blorence Design",alternateName:"Blorence",url:siteUrl+"/",publisher:{"@id":orgID}},
  {"@type":page.collection?"CollectionPage":"WebPage","@id":webpageID,url:page.canonical,name:page.title,description:page.description,isPartOf:{"@id":websiteID},about:{"@id":orgID},...(page.service?{mainEntity:{"@id":page.canonical+"#service"}}:page.creativeWork?{mainEntity:{"@id":page.canonical+"#work"}}:{})}
 ];
 if(path!=="/"){
  const crumb=contentByPath[path]?crumbsFor(path):[{path:"/",label:"Home"},{path,label:page.label}];
  graph.push({"@type":"BreadcrumbList","@id":page.canonical+"#breadcrumb",itemListElement:crumb.map((item,index)=>({"@type":"ListItem",position:index+1,name:item.label,item:siteUrl+item.path}))});
 }
 if(page.service)graph.push({"@type":"Service","@id":page.canonical+"#service",name:page.label,serviceType:page.label,description:page.description,url:page.canonical,provider:{"@id":orgID},areaServed:[{"@type":"Country",name:"India"},"International remote projects"],mainEntityOfPage:{"@id":webpageID}});
 if(page.creativeWork)graph.push({"@type":"CreativeWork","@id":page.canonical+"#work",name:page.label,url:page.canonical,description:page.description,creator:{"@id":orgID},image:siteUrl+page.image,mainEntityOfPage:{"@id":webpageID}});
 if(path==="/services"||path==="/portfolio"){
  graph.push({"@type":"ItemList","@id":page.canonical+"#items",itemListElement:page.children.map((child,index)=>({"@type":"ListItem",position:index+1,name:pages[child].label,item:siteUrl+child}))});
 }
 return {"@context":"https://schema.org","@graph":graph};
}
