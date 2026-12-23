import {useEffect,useRef} from "react";
import {Link,useLocation} from "react-router-dom";
import {gsap} from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import ServiceContent from "../Components/service/ServiceContent.js";
import "../Components/service/digital-services.css";
gsap.registerPlugin(ScrollTrigger);

export default function Services(){
 const {pathname}=useLocation();
 const scope=useRef(null);
 useEffect(()=>{
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const ctx=gsap.context(()=>{
   gsap.utils.toArray("[data-service-reveal]").forEach(element=>{
    gsap.fromTo(element,{opacity:.75,y:8},{opacity:1,y:0,duration:.55,ease:"power2.out",scrollTrigger:{trigger:element,start:"top 92%",once:true}});
   });
  },scope);
  return()=>ctx.revert();
 },[pathname]);
 return <div ref={scope}><ServiceContent path={pathname.replace(/\/+$/,"")} LinkComponent={Link}/></div>;
}
