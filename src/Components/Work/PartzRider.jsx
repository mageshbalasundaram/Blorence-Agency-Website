import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CaseBreadcrumb from "../CaseBreadcrumb";
import cases from "../../content/cases.json";
import storefront from "../../assets/Images/partzrider-storefront.jpg";
import collection from "../../assets/Images/partzrider-collection.jpg";
import product from "../../assets/Images/partzrider-product.jpg";
import logo from "../../assets/Images/partzrider-logo.jpg";
import dkfront from "../../assets/Images/dk-front.png";
import mbfront from "../../assets/Images/mb-front.png";
import dsfront from "../../assets/Images/ds-front.png";
import "./Dk.css";
import "./PartzRider.css";

gsap.registerPlugin(ScrollTrigger);
const path="/portfolio/partzrider";
const record=cases.find(item=>item.path===path);
const [heading,scope,discovery,productCopy,websiteCopy,credit]=record.blocks;
const moreProjects=[
 {to:"/portfolio/dkacservice",image:dkfront,name:"DK A/C Service",caption:"Brand identity | Website | Business profile",alt:"DK A/C Service website and brand identity"},
 {to:"/portfolio/monkeybun",image:mbfront,name:"monkeyBun",caption:"Logo | Branding | Packaging",alt:"MonkeyBun restaurant branding"},
 {to:"/portfolio/dswhipping",image:dsfront,name:"DS Whipping",caption:"Logo | Branding | Product | Packaging",alt:"DS Whipping product brand and packaging"}
];

export default function PartzRider(){
 const containerRef=useRef(null);

 useEffect(()=>{
  if(!containerRef.current||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const ctx=gsap.context(()=>{
   // Match the original DK case's sticky hero and scroll-out treatment.
   gsap.to(".portfolio-work-container-hero-text",{
    yPercent:300,scale:0,opacity:.5,
    scrollTrigger:{trigger:containerRef.current,start:"top top",end:"center top",scrub:true}
   });
   gsap.utils.toArray("[data-case-reveal]").forEach(el=>{
    gsap.fromTo(el,{opacity:0,y:100},{
     opacity:1,y:0,duration:1,ease:"power2.out",
     scrollTrigger:{trigger:el,start:"top 80%",end:"bottom 60%",toggleActions:"play none none reverse"}
    });
   });
  },containerRef);
  return()=>ctx.revert();
 },[]);

 return (
  <div ref={containerRef} className="portfolio-work-container partzrider-case">
   <div className="portfolio-work-container-hero-text">
    <CaseBreadcrumb path={path}/>
    <h6>Shopify | Website | Ecommerce</h6>
    <h1>{record.h1}</h1>
    <p>PartzRider brings automotive parts online through a Shopify storefront, combining a large catalogue with <b>a vehicle-first shopping experience.</b></p>
   </div>
   <div className="portfolio-work-container-main w-full">
    {/* The other case studies open with a brand presentation. Use the actual
        merchant logo (not an illustrated or fabricated storefront). */}
    <div className="portfolio-work-container-hero-video partzrider-brand-hero">
     <img src={logo} alt="PartzRider brand logo" width="600" height="98" fetchpriority="high" decoding="async"/>
    </div>

    <div className="portfolio-work-detail">
     <div className="portfolio-work-detail-text">
      <h2 className="partzrider-detail-heading" data-case-reveal>{heading.text}</h2>
      <p data-case-reveal>{scope.text}</p>
     </div>
     <div className="portfolio-work-detail-image" data-case-reveal>
      <img src={collection} alt="PartzRider car parts collection showing product catalogue, filters and vehicle selector" width="1348" height="926" loading="lazy" decoding="async" className="w-full h-auto"/>
     </div>

     <div className="portfolio-work-detail-google-text">
      <p data-case-reveal>{discovery.text}</p>
     </div>
     <div className="portfolio-work-detail-google-image gap-5" data-case-reveal>
      <img src={product} alt="PartzRider Shopify product page with part information and purchase controls" width="1348" height="926" loading="lazy" decoding="async" className="w-full h-auto"/>
      <p>{productCopy.text}</p>
     </div>

     <div className="portfolio-work-detail-web-text">
      <p data-case-reveal>{websiteCopy.text}</p>
     </div>
     <div className="portfolio-work-detail-web-image">
      <div className="p-2 md:p-[50px] space-y-5 md:space-y-10 w-full" data-case-reveal>
       <a href="https://partzrider.com/" target="_blank" rel="noopener noreferrer" aria-label="Open the PartzRider storefront">
        <img src={storefront} alt="PartzRider Shopify homepage showing the store and vehicle selector" width="1348" height="926" loading="lazy" decoding="async" className="w-full h-auto rounded-[30px] md:rounded-[50px]"/>
       </a>
       <div className="partzrider-case-links">
        <a href="https://partzrider.com/" target="_blank" rel="noopener noreferrer">Visit the live Shopify store ↗</a>
        <Link to="/services/website-development/shopify-development">Explore Shopify development services ↗</Link>
       </div>
       <div className="partzrider-project-credit">{credit.text}</div>
      </div>
     </div>
    </div>

    <div className="flex">
     <Link to="/contact" className="button md:text-xl text-lg md:m-20 m-10 md:px-20 px-10 md:py-5 py-3">Start a project</Link>
    </div>
   </div>

   <div className="more-projects-container m-10">
    <div className="more-projects-title text-black text-5xl font-semibold"><h3>More Projects</h3></div>
    <div className="more-projects md:max-w-full grid sm:grid-cols-3 grid-cols-1 gap-4 md:gap-10 my-10 px-3 sm:px-10">
     {moreProjects.map(project=><div className="flex flex-col" key={project.to}>
      <Link to={project.to}>
       <div className="more-project1 overflow-hidden sm:max-w-1/3 max-w-full h-auto rounded-3xl transition-all cursor-pointer">
        <img src={project.image} alt={project.alt} width="750" height="900" loading="lazy" decoding="async" className="hover:scale-110 transition-all"/>
       </div>
      </Link>
      <Link to={project.to} className="text-black text-3xl font-medium my-5">
       {project.name}<br/><span className="block text-sm text-gray-800">{project.caption}</span>
      </Link>
     </div>)}
    </div>
   </div>
  </div>
 );
}
