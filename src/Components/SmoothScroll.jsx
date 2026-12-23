import {useEffect,useRef} from "react";
import {useLocation} from "react-router-dom";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import {gsap} from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll(){
 const {pathname,hash}=useLocation();
 const engine=useRef(null);
 useEffect(()=>{
  const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
  let lenis,tick;
  const stop=()=>{if(tick)gsap.ticker.remove(tick);if(lenis)lenis.destroy();engine.current=null;lenis=null;tick=null;};
  const start=()=>{
   stop();
   if(preference.matches)return;
   lenis=new Lenis({lerp:.105,smoothWheel:true,syncTouch:false,anchors:true,autoRaf:false});
   engine.current=lenis;
   lenis.on("scroll",ScrollTrigger.update);
   tick=t=>lenis.raf(t*1000);
   gsap.ticker.add(tick);
  };
  start();preference.addEventListener("change",start);
  return()=>{preference.removeEventListener("change",start);stop()};
 },[]);
 useEffect(()=>{
  if(!hash)engine.current?.scrollTo(0,{immediate:true,force:true});
  const frame=requestAnimationFrame(()=>ScrollTrigger.refresh());
  return()=>cancelAnimationFrame(frame);
 },[pathname,hash]);
 return null;
}
