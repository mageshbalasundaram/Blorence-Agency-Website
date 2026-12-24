import React, {useEffect,useRef} from "react";
import {Link} from "react-router-dom";
import gsap from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import CaseBreadcrumb from "../CaseBreadcrumb";
import cases from "../../content/cases.json";
import hero from "../../assets/Images/creative-hero.jpg";
import gallery from "../../assets/Images/creative-gallery.jpg";
import interaction from "../../assets/Images/creative-interaction.jpg";
import mobile from "../../assets/Images/creative-mobile.jpg";
import dkfront from "../../assets/Images/dk-front.png";
import mbfront from "../../assets/Images/mb-front.png";
import automotive from "../../assets/Images/automotive-storefront-redacted.jpg";
import "./Dk.css";
import "./CreativePortfolio.css";

gsap.registerPlugin(ScrollTrigger);
const path="/portfolio/creative-designer-portfolio";
const record=cases.find(item=>item.path===path);
const [heading,scope,galleryCopy,motionCopy,responsiveCopy,credit]=record.blocks;
const moreProjects=[
 {to:"/portfolio/dkacservice",image:dkfront,name:"DK A/C Service",caption:"Brand identity | Website | Business profile",alt:"DK A/C Service website and brand identity"},
 {to:"/portfolio/automotive-shopify-store",image:automotive,name:"Automotive Parts Shopify Store",caption:"Shopify | Website | Ecommerce",alt:"Automotive Shopify storefront"},
 {to:"/portfolio/monkeybun",image:mbfront,name:"monkeyBun",caption:"Logo | Branding | Packaging",alt:"MonkeyBun restaurant branding"}
];
export default function CreativePortfolio(){
 const containerRef=useRef(null);
 useEffect(()=>{
  if(!containerRef.current||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const ctx=gsap.context(()=>{
   gsap.to(".portfolio-work-container-hero-text",{yPercent:300,scale:0,opacity:.5,ease:"none",scrollTrigger:{trigger:containerRef.current,start:"top top",end:()=>"+="+Math.round(window.innerHeight*(window.innerWidth<=1024?2.2:4)),scrub:true,invalidateOnRefresh:true}});
   gsap.utils.toArray("[data-case-reveal]").forEach(el=>gsap.fromTo(el,{opacity:0,y:100},{opacity:1,y:0,duration:1,ease:"power2.out",scrollTrigger:{trigger:el,start:"top 80%",end:"bottom 60%",toggleActions:"play none none reverse"}}));
  },containerRef);
  return()=>ctx.revert();
 },[]);
 return <div ref={containerRef} className="portfolio-work-container creative-portfolio-case">
  <div className="portfolio-work-container-hero-text">
   <CaseBreadcrumb path={path}/>
   <h6>UI/UX | React | Tailwind CSS | Motion</h6>
   <h1>{record.h1}</h1>
   <p>A responsive creative portfolio that brings graphic design work to life with <b>a bold visual identity, interactive storytelling and custom animation.</b></p>
  </div>
  <div className="portfolio-work-container-main w-full">
   <div className="portfolio-work-container-hero-video creative-case-hero">
    <img src={hero} alt="Srinithi creative designer portfolio desktop homepage" width="1348" height="926" fetchpriority="high" decoding="async"/>
   </div>
   <div className="portfolio-work-detail">
    <div className="portfolio-work-detail-text">
     <h2 className="creative-case-heading" data-case-reveal>{heading.text}</h2>
     <p data-case-reveal>{scope.text}</p>
    </div>
    <div className="portfolio-work-detail-image" data-case-reveal>
     <img src={gallery} alt="Creative portfolio industry navigation and artwork gallery" width="1348" height="926" loading="lazy" decoding="async" className="w-full h-auto"/>
    </div>
    <div className="portfolio-work-detail-google-text"><p data-case-reveal>{galleryCopy.text}</p></div>
    <div className="portfolio-work-detail-google-image gap-5" data-case-reveal>
     <img src={interaction} alt="Physics-based draggable word tiles and services section" width="1348" height="926" loading="lazy" decoding="async" className="w-full h-auto"/>
     <p>{motionCopy.text}</p>
    </div>
    <div className="portfolio-work-detail-web-text"><p data-case-reveal>{responsiveCopy.text}</p></div>
    <div className="portfolio-work-detail-web-image">
     <div className="p-2 md:p-[50px] space-y-5 md:space-y-10 w-full" data-case-reveal>
      <a className="creative-responsive-visual" href="https://srinithi.blorencedesign.com/" target="_blank" rel="noopener noreferrer" aria-label="Open the creative designer portfolio">
       <img src={hero} alt="Desktop homepage of the creative designer portfolio" width="1348" height="926" loading="lazy" decoding="async"/>
       <img src={mobile} alt="Mobile homepage of the creative designer portfolio" width="390" height="844" loading="lazy" decoding="async"/>
      </a>
      <div className="creative-case-links">
       <a href="https://srinithi.blorencedesign.com/" target="_blank" rel="noopener noreferrer">Visit the creative portfolio ↗</a>
       <Link to="/services/website-development/react-development">Explore React development services ↗</Link>
       <Link to="/services/ui-ux-product-design">Explore UI/UX design services ↗</Link>
      </div>
      <div className="creative-case-credit">{credit.text}</div>
     </div>
    </div>
   </div>
   <div className="flex"><Link to="/contact" className="button md:text-xl text-lg md:m-20 m-10 md:px-20 px-10 md:py-5 py-3">Start a project</Link></div>
  </div>
  <div className="more-projects-container m-10">
   <div className="more-projects-title text-black text-5xl font-semibold"><h3>More Projects</h3></div>
   <div className="more-projects md:max-w-full grid sm:grid-cols-3 grid-cols-1 gap-4 md:gap-10 my-10 px-3 sm:px-10">
    {moreProjects.map(project=><div className="flex flex-col" key={project.to}>
     <Link to={project.to}><div className="more-project1 overflow-hidden sm:max-w-1/3 max-w-full h-auto rounded-3xl transition-all cursor-pointer"><img src={project.image} alt={project.alt} loading="lazy" decoding="async" className="hover:scale-110 transition-all w-full aspect-[5/6] object-cover"/></div></Link>
     <Link to={project.to} className="text-black text-3xl font-medium my-5">{project.name}<br/><span className="block text-sm text-gray-800">{project.caption}</span></Link>
    </div>)}
   </div>
  </div>
 </div>;
}
