import React from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { motion, useScroll, useSpring } from "framer-motion";
import Navigation from "./Components/navigation/Navigation";
import Footer from "./Components/footer/Footer";
import LeadsAdmin from "./Pages/LeadsAdmin";
import ScrollButton from "./Components/scrollButton/ScrollButton";
import TermsAndConditions from "./Components/TermsAndConditions";
import PrivacyPolicy from "./Components/PrivacyPolicy";
import NotFound from "./Components/NotFound";
import ScrollToTop from "./Components/ScrollToTop";
import RouteSeo from "./Components/RouteSeo";
import { legacyRedirects } from "./seo";
import Services from "./Pages/Services";
import { contentPaths } from "./contentIndex";

function RedirectLegacy({to}) {
 const {search,hash}=useLocation();
 return <Navigate replace to={{pathname:to,search,hash}}/>;
}
function Shell() {
 const {pathname}=useLocation();
 const isAdmin=pathname.toLowerCase().replace(/\/+$/,"")==="/admin/leads";
 const {scrollYProgress}=useScroll();
 const scaleX=useSpring(scrollYProgress,{stiffness:100,damping:30,restDelta:.001});
 return <>
   <RouteSeo/><ScrollToTop/>
   <motion.div className="progress-bar" style={{scaleX}}/>
   <Navigation/>
   <Routes>
    {contentPaths.map(path=><Route key={path} path={path} element={<Services/>}/>)}
    {Object.entries(legacyRedirects).map(([from,to])=><Route key={from} path={from} element={<RedirectLegacy to={to}/>}/>)}
    <Route path="/admin/leads" element={<LeadsAdmin/>}/>
    <Route path="/T&C" element={<TermsAndConditions/>}/>
    <Route path="/privacy&policy" element={<PrivacyPolicy/>}/>
    <Route path="*" element={<NotFound/>}/>
   </Routes>
   {!isAdmin&&<Footer/>}<ScrollButton/>
 </>;
}
export default function App(){return <BrowserRouter><Shell/></BrowserRouter>}
