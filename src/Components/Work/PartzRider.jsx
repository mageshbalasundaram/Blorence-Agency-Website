import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CaseBreadcrumb from "../CaseBreadcrumb";
import cases from "../../content/cases.json";
import storefront from "../../assets/Images/partzrider-storefront.jpg";
import collection from "../../assets/Images/partzrider-collection.jpg";
import product from "../../assets/Images/partzrider-product.jpg";
import dkfront from "../../assets/Images/dk-front.png";
import "./Dk.css";

gsap.registerPlugin(ScrollTrigger);
const path="/portfolio/partzrider";
const record=cases.find(item=>item.path===path);
const visuals={
 "Shopify theme and product discovery":{src:collection,alt:"PartzRider Shopify car parts collection with vehicle selector and product filters"},
 "Product pages and the purchase journey":{src:product,alt:"PartzRider product detail page showing product information, price, purchase buttons and compatibility assistance"},
};
const groups=[];
let group=null;
for(const block of record.blocks){
 if(block.type==="h2"){group={heading:block.text,items:[]};groups.push(group);}
 else group.items.push(block);
}
const buttonClass="button inline-flex items-center justify-center px-5 py-3 text-base rounded-full md:px-9 md:py-3";

export default function PartzRider(){
 const containerRef=useRef(null);
 useEffect(()=>{
  if(!containerRef.current||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const ctx=gsap.context(()=>{
   gsap.utils.toArray("[data-case-reveal]").forEach(el=>{
    gsap.fromTo(el,{opacity:.65,y:18},{opacity:1,y:0,duration:.8,ease:"power2.out",clearProps:"opacity,transform",scrollTrigger:{trigger:el,start:"top 94%",once:true}});
   });
  },containerRef);
  return()=>ctx.revert();
 },[]);
 return <div ref={containerRef} className="portfolio-work-container">
  <div className="portfolio-work-container-hero-text">
   <CaseBreadcrumb path={path}/>
   <h6>Shopify | Ecommerce | Selected development contribution</h6>
   <h1>{record.h1}</h1>
   <p>{record.intro}</p>
  </div>
  <div className="portfolio-work-container-main w-full">
   <div className="portfolio-work-container-hero-video">
    <img src={storefront} alt="PartzRider Shopify storefront and vehicle year, make, model and variant selector" width="1348" height="926" className="w-full h-auto rounded-t-[20px] md:rounded-t-[50px]" fetchpriority="high" decoding="async"/>
   </div>
   <div className="portfolio-work-detail">
    {groups.map(({heading,items})=><section key={heading}>
     <div className="portfolio-work-detail-text" data-case-reveal>
      <h2 className="font-medium text-xl sm:text-3xl lg:text-[2.5rem] w-full px-2.5 sm:px-5 lg:px-[50px]">{heading}</h2>
      {items.filter(b=>b.type==="p").map(b=><p key={b.text}>{b.text}</p>)}
      {heading==="The live storefront"&&<a className="text-white underline underline-offset-4 px-2.5 sm:px-5 lg:px-[50px] pb-5" href="https://partzrider.com/pages/about-us" target="_blank" rel="noopener noreferrer">Source: PartzRider's public About page ↗</a>}
     </div>
     {visuals[heading]&&<figure className="portfolio-work-detail-image" data-case-reveal>
      <img src={visuals[heading].src} alt={visuals[heading].alt} width="1348" height="926" loading="lazy" decoding="async" className="block w-full h-auto"/>
      <figcaption className="text-sm md:text-base px-4 py-3 text-center text-gray-300">Public PartzRider storefront · December 2026</figcaption>
     </figure>}
     {items.some(b=>b.type==="cta")&&<div className="flex flex-wrap justify-center gap-4 mx-4 mb-10 md:mb-20" data-case-reveal>
      {items.filter(b=>b.type==="cta").map(b=>b.href.startsWith("https://")?
       <a key={b.href} href={b.href} target="_blank" rel="noopener noreferrer" className={buttonClass}>{b.text} ↗</a>:
       <Link key={b.href} to={b.href} className={buttonClass}>{b.text} ↗</Link>)}
     </div>}
    </section>)}
   </div>
  </div>
  <div className="more-projects-container w-full max-w-[1200px] px-5 sm:px-10 my-10">
   <h2 className="text-black text-3xl sm:text-5xl font-semibold">More Projects</h2>
   <div className="more-projects grid sm:grid-cols-3 grid-cols-1 gap-4 md:gap-10 my-10">
    <div className="flex flex-col">
     <Link to="/portfolio/dkacservice" className="overflow-hidden rounded-3xl block">
      <img src={dkfront} alt="DK A/C Service business website and brand design" width="750" height="900" loading="lazy" decoding="async" className="w-full h-auto hover:scale-110 transition-all"/>
     </Link>
     <Link to="/portfolio/dkacservice" className="text-black text-2xl sm:text-3xl font-medium my-5">DK A/C Service</Link>
    </div>
    <div className="flex flex-col justify-center items-start text-black">
     <h3 className="text-2xl sm:text-3xl font-medium mb-5">Explore more of our work</h3>
     <Link to="/portfolio" className={buttonClass}>View all projects ↗</Link>
    </div>
   </div>
  </div>
 </div>;
}
