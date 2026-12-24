import {lazy} from "react";
import {moduleForPath,routeEntries,notFoundModule} from "./routeCatalog.js";

const imports=import.meta.glob([
  "./Pages/*.jsx", "!./Pages/Services.jsx", "./Pages/ServiceRoutes/*.jsx", "./Components/Work/*.jsx", "./Components/unbaising/Archived.jsx",
  "./Components/TermsAndConditions.jsx", "./Components/PrivacyPolicy.jsx", "./Components/NotFound.jsx",
]);
const requests=new Map();
function loadPage(module){
  if(!imports[module])return Promise.reject(new Error(`Missing page module: ${module}`));
  if(!requests.has(module))requests.set(module,imports[module]().catch(error=>{requests.delete(module);throw error}));
  return requests.get(module);
}
export const lazyPages=Object.fromEntries([...new Set([...routeEntries.map(entry=>entry.module),notFoundModule])].map(module=>[module,lazy(()=>loadPage(module))]));
export async function loadInitialPage(pathname){
  const module=moduleForPath(pathname);
  const {default:Component}=await loadPage(module);
  return {module,Component};
}
