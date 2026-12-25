import TurndownService from "turndown";
import {siteUrl} from "../src/seo.js";

// Convert the actual server-rendered public content at build time; never fetch
// arbitrary URLs, inspect private pages, or run a converter on visitor input.
export function markdownFromMarkup(page, markup) {
 const converter=new TurndownService({headingStyle:"atx",codeBlockStyle:"fenced",bulletListMarker:"-"});
 const omitted=new Set(["NAV","FOOTER","SCRIPT","STYLE","SVG","VIDEO","AUDIO","IFRAME","INPUT","TEXTAREA","SELECT","NOSCRIPT"]);
 converter.addRule("omitNonContent",{
  filter:node=>omitted.has(node.nodeName)||node.getAttribute("aria-hidden")==="true"||node.hasAttribute("hidden")||String(node.getAttribute("class")||"").split(/\s+/).includes("footer-con"),
  replacement:()=> ""
 });
 converter.addRule("absolutePublicLinks",{
  filter:node=>node.nodeName==="A"&&node.hasAttribute("href"),
  replacement:(content,node)=>{
   try{
    const link=new URL(node.getAttribute("href"),page.canonical);
    if(!["https:","http:","mailto:","tel:"].includes(link.protocol)||!content.trim())return content;
    return "["+content+"](<"+link.href.replace(/>/g,"%3E").replace(/</g,"%3C")+">)";
   }catch{return content;}
  }
 });
 // Images remain as readable, existing alt text; visual files aren't duplicated.
 converter.addRule("imageAlt",{filter:"img",replacement:(_content,node)=>node.getAttribute("alt")||""});
 const content=converter.turndown(markup).trim();
 if(!content||!/^#\s+\S/m.test(content))throw new Error("Missing Markdown page heading: "+page.canonical);
 return "Source: <"+page.canonical+">\n\n"+content+"\n\n[Contact Blorence Design](<"+siteUrl+"/contact>)\n";
}
