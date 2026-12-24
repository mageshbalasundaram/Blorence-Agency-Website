import {useEffect,useRef} from "react";
import {Link,useLocation} from "react-router-dom";
import {gsap} from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import ServiceContent from "../Components/service/ServiceContent.js";
import "../Components/service/digital-services.css";
gsap.registerPlugin(ScrollTrigger);

export default function Services({records}){
 const {pathname}=useLocation();
 const scope=useRef(null);
 useEffect(()=>{
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const ctx=gsap.context(()=>{
   gsap.utils.toArray("[data-service-reveal]").forEach(element=>{
    const type=element.getAttribute("data-service-reveal");
    gsap.fromTo(element,{opacity:type==="headline"?.6:.76,y:type==="headline"?18:12,clipPath:type==="headline"?"inset(0 0 8% 0)":"inset(0)"},{opacity:1,y:0,clipPath:"inset(0)",duration:.72,ease:"power3.out",clearProps:"opacity,transform,clipPath",scrollTrigger:{trigger:element,start:"top 94%",once:true}});
   });
   gsap.utils.toArray("[data-service-line]").forEach(el=>gsap.fromTo(el,{scaleX:.04},{scaleX:1,duration:1.05,ease:"power2.out",clearProps:"transform",scrollTrigger:{trigger:el,start:"top 92%",once:true}}));
   gsap.utils.toArray("[data-service-image]").forEach(el=>gsap.fromTo(el,{opacity:.8,y:13},{opacity:1,y:0,duration:.85,ease:"power2.out",clearProps:"opacity,transform",scrollTrigger:{trigger:el,start:"top 96%",once:true}}));
   gsap.utils.toArray(".bd-service-icon").forEach(el=>gsap.fromTo(el.querySelectorAll("[data-service-icon-stroke]"),{strokeDasharray:1,strokeDashoffset:1},{strokeDashoffset:0,duration:.7,stagger:.08,ease:"power2.out",clearProps:"strokeDasharray,strokeDashoffset",scrollTrigger:{trigger:el,start:"top 90%",once:true}}));
   gsap.utils.toArray("[data-service-showcase]").forEach(el=>{
    const key=el.getAttribute("data-service-showcase");
    const activate=()=>{scope.current?.querySelectorAll("[data-service-index]").forEach(a=>a.classList.toggle("is-active",a.getAttribute("data-service-index")===key))};
    ScrollTrigger.create({trigger:el,start:"top 55%",end:"bottom 45%",onEnter:activate,onEnterBack:activate});
   });
  },scope);
  return()=>ctx.revert();
 },[pathname]);
 const path=pathname.replace(/\/+$/,"");
 return <div ref={scope}><ServiceContent path={path} data={records.find(record=>record.path===path)} LinkComponent={Link}/></div>;
}
