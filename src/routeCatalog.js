import {pages, legacyRedirects} from "./seo.js";

const serviceModules={
 "/services":"./Pages/ServiceRoutes/ServiceHub.jsx",
 "/services/website-development":"./Pages/ServiceRoutes/Website.jsx",
 "/services/ui-ux-product-design":"./Pages/ServiceRoutes/UiUx.jsx",
 "/services/branding-brand-identity":"./Pages/ServiceRoutes/Branding.jsx",
 "/services/graphic-print-design":"./Pages/ServiceRoutes/Graphic.jsx",
 "/services/social-media-motion-design":"./Pages/ServiceRoutes/Social.jsx",
 "/services/technical-seo":"./Pages/ServiceRoutes/Technical.jsx",
};
export const notFoundModule = "./Components/NotFound.jsx";
export const routeEntries = [
  {path:"/", module:"./Pages/Home.jsx"},
  ...Object.keys(pages).filter(path=>path==="/services"||path.startsWith("/services/")).map(path=>({path,module:serviceModules[path.split("/").slice(0,3).join("/")]})),
  {path:"/locations/chennai", module:"./Pages/ServiceRoutes/Chennai.jsx"},
  {path:"/portfolio", module:"./Pages/Portfolio.jsx"},
  {path:"/career", module:"./Pages/Career.jsx"},
  {path:"/contact", module:"./Pages/ContactUs.jsx"},
  {path:"/admin/leads", module:"./Pages/LeadsAdmin.jsx"},
  {path:"/archive", module:"./Components/unbaising/Archived.jsx"},
  {path:"/about", module:"./Pages/AboutUs.jsx"},
  {path:"/portfolio/dkacservice", module:"./Components/Work/Dk.jsx"},
  {path:"/portfolio/dswhipping", module:"./Components/Work/Ds.jsx"},
  {path:"/portfolio/kaelyncare", module:"./Components/Work/Kaelyn.jsx"},
  {path:"/portfolio/theeshadresses", module:"./Components/Work/Thessa.jsx"},
  {path:"/portfolio/monkeybun", module:"./Components/Work/Monkeybun.jsx"},
  {path:"/portfolio/automotive-shopify-store", module:"./Components/Work/AutomotiveShopify.jsx"},
  {path:"/portfolio/creative-designer-portfolio", module:"./Components/Work/CreativePortfolio.jsx"},
  {path:"/T&C", module:"./Components/TermsAndConditions.jsx"},
  {path:"/privacy&policy", module:"./Components/PrivacyPolicy.jsx"},
];
const byPath = new Map(routeEntries.map(entry=>[entry.path.toLowerCase(),entry.module]));
export function moduleForPath(pathname){
  let path=pathname.replace(/\/+$/,"")||"/";
  try{path=decodeURIComponent(path)}catch{}
  path=path.toLowerCase();
  return byPath.get((legacyRedirects[path]||path).toLowerCase())||notFoundModule;
}
