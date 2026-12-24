import website from "./content/website.json" with { type: "json" };
import uiux from "./content/uiux.json" with { type: "json" };
import branding from "./content/branding.json" with { type: "json" };
import graphic from "./content/graphic.json" with { type: "json" };
import social from "./content/social.json" with { type: "json" };
import technical from "./content/technical.json" with { type: "json" };
import homeHub from "./content/home-hub.json" with { type: "json" };
import utility from "./content/utility.json" with { type: "json" };
import cases from "./content/cases.json" with { type: "json" };
import media from "./content/media.json" with { type: "json" };

export const clusterData = [website,uiux,branding,graphic,social,technical];
export const servicePages = clusterData.flat();
export const serviceParents = clusterData.map(group=>group[0]);
export const casePages = cases;
import locations from "./content/locations.json" with { type: "json" };
export const allContent = [...homeHub,...servicePages,...utility,...cases,...locations];
export const contentByPath = Object.fromEntries(allContent.map(page=>[page.path,page]));
export const contentPaths = allContent.map(x=>x.path);
export const mediaFor = path=>media[path]??[];
export const allMedia = Object.values(media).flat();
export function clusterFor(path) {
 const i = clusterData.findIndex(group=>group.some(x=>x.path===path));
 return i<0?null:{number:i+1,parent:clusterData[i][0],pages:clusterData[i],index:clusterData[i].findIndex(x=>x.path===path)};
}
export function parentFor(path) {
 if(path==="/" || path==="/services" || path==="/portfolio")return null;
 if(path.startsWith("/portfolio/"))return "/portfolio";
 if(path.startsWith("/services/"))return path.split("/").length===3?"/services":path.slice(0,path.lastIndexOf("/"));
 return null;
}
export function crumbsFor(path) {
 const crumbs=[{path:"/",label:"Home"}];
 if(path==="/")return crumbs;
 if(path.startsWith("/services/")) {
  crumbs.push({path:"/services",label:"Services"});
  const parent=parentFor(path);
  if(parent!=="/services")crumbs.push({path:parent,label:contentByPath[parent].label});
 }
 if(path.startsWith("/portfolio/"))crumbs.push({path:"/portfolio",label:"Portfolio"});
 crumbs.push({path,label:contentByPath[path]?.label??path});
 return crumbs;
}
