import manifest from "./seo-pages.json" with { type: "json" };
export const siteUrl="https://blorencedesign.com";
const logo="/blorence_logo.png";
const orgID=siteUrl+"/#organization";
const websiteID=siteUrl+"/#website";
// Generated from the full publication records. Global SEO and consent logic need only metadata.
export const pages=manifest;
export function breadcrumbsForPath(path){
 const result=[];let cursor=path;
 while(cursor&&cursor!=="/"&&pages[cursor]){
  result.unshift({path:cursor,label:pages[cursor].label});cursor=pages[cursor].parent;
 }
 return [{path:"/",label:"Home"},...result];
}
export const legacyRedirects={
 "/contact-us":"/contact","/our-portfolio":"/portfolio",
 "/about-us":"/about",
 "/website-development":"/services/website-development",
 "/wordpress-development":"/services/website-development/wordpress-development",
 "/shopify-development":"/services/website-development/shopify-development",
 "/react-development":"/services/website-development/react-development",
 "/technical-seo":"/services/technical-seo",
 "/dkacservice":"/portfolio/dkacservice","/portfolio/dkacservice.in":"/portfolio/dkacservice","/dswhipping":"/portfolio/dswhipping",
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
 const webpageType=path==="/about"?"AboutPage":path==="/contact"?"ContactPage":page.collection?"CollectionPage":"WebPage";
 const serviceName=path==="/locations/chennai"?"Web Design & Development":page.label;
 const graph=[
  {"@type":"Organization","@id":orgID,name:"Blorence Design",url:siteUrl+"/",logo:siteUrl+logo,
   sameAs:["https://www.linkedin.com/company/blorencedesign/","https://www.instagram.com/blorence_design/","https://www.facebook.com/blorencedesigning","https://in.pinterest.com/blorencedesign/","https://www.behance.net/blorencedesign1","https://www.google.com/maps/place/Blorence+Design/data=!4m2!3m1!1s0x0:0xfb00939066d2c7fd"],
   contactPoint:{"@type":"ContactPoint",telephone:"+91-90879-18818",email:"blorencedesign@gmail.com",contactType:"customer service"}},
  {"@type":"WebSite","@id":websiteID,name:"Blorence Design",alternateName:"Blorence",url:siteUrl+"/",publisher:{"@id":orgID}},
  {"@type":webpageType,"@id":webpageID,url:page.canonical,name:page.title,description:page.description,isPartOf:{"@id":websiteID},about:{"@id":orgID},...(page.service?{mainEntity:{"@id":page.canonical+"#service"}}:page.creativeWork?{mainEntity:{"@id":page.canonical+"#work"}}:{})}
 ];
 if(path!=="/"){
  const crumb=breadcrumbsForPath(path);
  graph.push({"@type":"BreadcrumbList","@id":page.canonical+"#breadcrumb",itemListElement:crumb.map((item,index)=>({"@type":"ListItem",position:index+1,name:item.label,item:siteUrl+item.path}))});
 }
 if(page.service)graph.push({"@type":"Service","@id":page.canonical+"#service",name:serviceName,serviceType:serviceName,description:page.description,url:page.canonical,provider:{"@id":orgID},areaServed:page.areaServed?{"@type":"City",name:page.areaServed}:[{"@type":"Country",name:"India"},"Worldwide remote projects"],mainEntityOfPage:{"@id":webpageID}});
 if(page.creativeWork)graph.push({"@type":"CreativeWork","@id":page.canonical+"#work",name:page.caseStudyOf?page.label+" development case study":page.label,url:page.canonical,description:page.description,...(page.caseStudyOf?{publisher:{"@id":orgID},about:{"@type":"WebSite",name:page.caseStudyOf.name,...(page.caseStudyOf.url?{url:page.caseStudyOf.url}:{}),...(page.caseStudyOf.publisher?{publisher:{"@type":"Organization",name:page.caseStudyOf.publisher}}:{})}}:{creator:{"@id":orgID}}),image:siteUrl+page.image,mainEntityOfPage:{"@id":webpageID}});
 if(path==="/services"||path==="/portfolio"){
  graph.push({"@type":"ItemList","@id":page.canonical+"#items",itemListElement:page.children.map((child,index)=>({"@type":"ListItem",position:index+1,name:pages[child].label,item:siteUrl+child}))});
 }
 return {"@context":"https://schema.org","@graph":graph};
}
