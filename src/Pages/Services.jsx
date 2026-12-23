import { useEffect } from "react";
import { Link,useLocation } from "react-router-dom";
import ServiceContent from "../Components/service/ServiceContent.js";
import ContactForm from "../Components/Form";
import "../Components/service/digital-services.css";

export default function Services() {
 const {pathname}=useLocation();
 const path=pathname.toLowerCase().replace(/\/+$/,"")||"/";
 useEffect(()=>{
   if(window.matchMedia("(prefers-reduced-motion: reduce)").matches||!window.IntersectionObserver)return;
   const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add("bd-visible");observer.unobserve(e.target)}})},{threshold:.12});
   document.querySelectorAll(".bd-page [data-reveal]").forEach(e=>observer.observe(e));
   return ()=>observer.disconnect();
 },[path]);
 return <ServiceContent path={path} LinkComponent={Link}>{path==="/contact"&&<div id="enquiry" className="bd-embedded-form"><ContactForm embedded /></div>}</ServiceContent>;
}
