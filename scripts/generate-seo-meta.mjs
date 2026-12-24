import {allContent,servicePages,serviceParents,casePages,mediaFor,parentFor} from "../src/contentIndex.js";
import {writeFile} from "node:fs/promises";
import {pathToFileURL} from "node:url";
const logo="/blorence_logo.png";
const legal={
 "/T&C":{label:"Terms and Conditions",title:"Terms and Conditions | Blorence Design",description:"Read the terms and conditions for using the Blorence Design website.",heading:"Terms and Conditions",image:logo},
 "/privacy&policy":{label:"Privacy Policy",title:"Privacy Policy | Blorence Design",description:"Read Blorence Design’s privacy notice, including enquiry handling, Google Analytics, cookies and privacy contact details.",heading:"Privacy Policy",image:logo}
};
export function buildSeoManifest(){return {
 ...Object.fromEntries(allContent.map(p=>[p.path,{
  label:p.label,title:p.title,description:p.description,heading:p.h1,
  image:p.path.startsWith("/portfolio/")?(mediaFor(p.path)[0]?.src??logo):p.path==="/about"?"/srinithi.jpg":logo,
  parent:parentFor(p.path),service:p.path.startsWith("/services/")||Boolean(p.areaServed),
  ...(p.areaServed?{areaServed:p.areaServed}:{}),
  collection:p.path==="/services"||p.path==="/portfolio"||p.path==="/archive",
  creativeWork:p.path.startsWith("/portfolio/"),
  ...(p.caseStudyOf?{caseStudyOf:p.caseStudyOf}:{}),
  children:p.path==="/" ? ["/services","/portfolio","/about","/contact"] : p.path==="/services"?serviceParents.map(x=>x.path):p.path==="/portfolio"?casePages.map(x=>x.path):servicePages.filter(x=>parentFor(x.path)===p.path).map(x=>x.path),
 }])),
 ...legal,
};}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){await writeFile(new URL("../src/seo-pages.json",import.meta.url),JSON.stringify(buildSeoManifest(),null,2)+"\n");}
