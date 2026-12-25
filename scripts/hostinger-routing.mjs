import { pages,legacyRedirects,siteUrl } from "../src/seo.js";
import {writeFile} from "node:fs/promises";
import {pathToFileURL} from "node:url";
const routeRegex=path=>path.slice(1).replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
const get="RewriteCond %{REQUEST_METHOD} ^(GET|HEAD)$ [NC]";
export function hostingerRewrite(){
 const publicPattern="^/(?:"+Object.keys(pages).filter(p=>p!=="/").map(routeRegex).join("|")+")?$";
 const lines=["# Public homepage discovery only; this does not advertise private tools or APIs.","<IfModule mod_setenvif.c>","  SetEnvIf Request_URI \"^/(index\\.html)?$\" BLOR_HOME_DISCOVERY","  <IfModule mod_headers.c>","    Header append Link \"<https://blorencedesign.com/llms.txt>; rel=describedby\" env=BLOR_HOME_DISCOVERY","  </IfModule>","</IfModule>","RewriteEngine On","RewriteBase /","# Retired client-identifying case and media must never be served.", "RewriteRule ^(?:portfolio/partzrider(?:/|$)|(?:assets|media)/partzrider[-._].*|assets/PartzRider[-._].*) - [R=404,L,NC]", "# Retire unredacted case visuals from the immediately preceding release.","RewriteRule ^media/automotive-(storefront|collection|product)\\.jpg$ - [R=404,L,NC]","RewriteRule ^assets/automotive-(?:collection-B4O9YB-F|product-B2_pU8JD|storefront-CqvATyXM)\\.jpg$ - [R=404,L,NC]","# Old public aliases: one direct permanent redirect, retaining the query string."];
 lines.unshift("# Public representation negotiation varies on Accept; static assets and child projects are untouched.","<IfModule mod_setenvif.c>",'  SetEnvIf Request_URI "'+publicPattern+'" BLOR_PUBLIC_MARKDOWN',"<IfModule mod_headers.c>","    Header append Vary Accept env=BLOR_PUBLIC_MARKDOWN","    Header append Vary Accept env=REDIRECT_BLOR_PUBLIC_MARKDOWN","</IfModule>","</IfModule>");
 for(const [from,to] of Object.entries(legacyRedirects))lines.push(get,"RewriteRule ^"+routeRegex(from)+"/?$ "+siteUrl+to+" [R=301,L,NE,NC]");
 lines.push(get,"RewriteCond %{THE_REQUEST} \\s/+index\\.html(?:[?\\s]) [NC]","RewriteRule ^index\\.html$ "+siteUrl+"/ [R=301,L,NE]");
 lines.push("# Redirect trailing slash or noncanonical casing only for public GET/HEAD navigation.");
 for(const path of Object.keys(pages).filter(p=>p!=="/")){
  lines.push(get,"RewriteCond %{REQUEST_URI} !^/"+routeRegex(path)+"$","RewriteRule ^"+routeRegex(path)+"/?$ "+siteUrl+path+" [R=301,L,NE,NC]");
 }
 lines.push("# Canonical hostname, never for form POSTs.","RewriteCond %{HTTP_HOST} ^www[.]blorencedesign[.]com$ [NC]",get,"RewriteRule ^ "+siteUrl+"%{REQUEST_URI} [R=301,L,NE]",
 "# Markdown resources are internal. PHP also validates the original request against the public allowlist.","RewriteRule ^_agent-content/(?!serve\\.php$) - [R=404,L,NC]","RewriteRule ^_agent-content/serve\\.php$ - [L,NC]","# Only exact canonical public GET/HEAD URLs with an explicit Markdown media type.","RewriteCond %{REQUEST_METHOD} ^(GET|HEAD)$ [NC]","RewriteCond %{HTTP_ACCEPT} (^|,[[:space:]]*)text/markdown([[:space:]]*;|[[:space:]]*,|[[:space:]]*$) [NC]","RewriteRule "+publicPattern.replace("^/","^")+" _agent-content/serve.php [L]",
 "# Preserve existing real resources, API and unrelated child projects.","RewriteRule ^(api|assets|media|etnow|profile|Profile)(/|$) - [L]","RewriteRule ^index\\.html$ - [L]",
 "# Internal route documents must not be separately indexable.","RewriteCond %{THE_REQUEST} \\s/+_route-pages/ [NC]","RewriteRule ^_route-pages/(?!404\\.html$) - [R=404,L]","RewriteRule ^_route-pages/ - [L]",
 "RewriteCond %{REQUEST_FILENAME} -f [OR]","RewriteCond %{REQUEST_FILENAME} -d","RewriteRule ^ - [L]","# Public React routes: serve their static output at the canonical URL.");
 for(const path of Object.keys(pages).filter(p=>p!=="/"))lines.push("RewriteRule ^"+routeRegex(path)+"/?$ _route-pages/"+path.slice(1)+".html [L,NC]");
 lines.push("RewriteRule ^admin/leads/?$ _route-pages/admin-leads.html [L,NC]","# Unknown paths return the actual 404 status.","ErrorDocument 404 /_route-pages/404.html","RewriteRule . - [R=404,L]");
 return lines.join("\n")+"\n";
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 for(const path of ["public/.htaccess","ops/seo/hostinger.htaccess"])await writeFile(path,hostingerRewrite());
}
