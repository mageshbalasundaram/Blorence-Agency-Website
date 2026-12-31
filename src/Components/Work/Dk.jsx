import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import CaseBreadcrumb from "../CaseBreadcrumb";

import "./Dk.css";
import gsap from "gsap"; // <-- import GSAP
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dkintro from "../../assets/Videos/intro.webm";
import dkfourlogo from "../../assets/Images/dk-four-logo.png";
import dktshirt from "../../assets/Images/dk-tshirt-design.png";
import dkcap from "../../assets/Images/Cap.png";
import dklogoanimation from "../../assets/Videos/dk-logo-animation.webm";
import dkbcard from "../../assets/Images/dkbcard.jpg";
import dkbrandcolors from "../../assets/Videos/dkbrandcolors.webm";
import dkbanner from "../../assets/Images/dkbanner.jpg";
import dkgperformance from "../../assets/Images/dkgperformance.png";
import dkiphone from "../../assets/Images/dk-iPhone.jpg";
import dkwebsite from "../../assets/Images/dkwebsite.png";
import dkad from "../../assets/Images/dk-ad.png";

import dkfourlogos from "../../assets/Images/dk-four-logo-small.png";
import dktshirts from "../../assets/Images/dk-tshirt-design-small.png";
import dkcaps from "../../assets/Images/Cap-small.png";
import dkbcards from "../../assets/Images/dkbcard-small.png";
import dkbanners from "../../assets/Images/dkbanner-small.png";
import dkgperformances from "../../assets/Images/dkgperformance-small.png";
import dkiphones from "../../assets/Images/dk-iPhone-small.png";
import dkads from "../../assets/Images/dk-ad-small.png";

import dkwebresponsive from "../../assets/Videos/dk-web-responsive.webm";



import dsfront from "../../assets/Images/ds-front.png";
import mbfront from "../../assets/Images/mb-front.png";
import tdfront from "../../assets/Images/td-front.png";
import kcfront from "../../assets/Images/kc-front.png";

gsap.registerPlugin(ScrollTrigger);

const Dk = () => {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx=gsap.context(()=>{
    const elements = gsap.utils.toArray(".portfolio-work-container-hero-text");
    gsap.to(elements, {
      yPercent: 300,
      scale: 0,
      opacity: 0.5,

      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top",
        end: "center top",
        scrub: true,
      },
    });
    },containerRef.current);
    return ()=>ctx.revert();
  }, []);

  const textRefs = useRef([]);

  useEffect(() => {
    if (!containerRef.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx=gsap.context(()=>{
    textRefs.current.filter(Boolean).forEach((text) => {
      gsap.fromTo(
        text,
        { opacity: 0, y: 100 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          scrollTrigger: {
            trigger: text,
            start: "top 80%",
            end: "bottom 60%",
            toggleActions: "play none none reverse",
          },
        },
      );
    });
    },containerRef.current);
    return ()=>ctx.revert();
  }, []);

  const imageRefs = useRef([]);

  useEffect(() => {
    if (!containerRef.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx=gsap.context(()=>{
    imageRefs.current.filter(Boolean).forEach((text) => {
      gsap.fromTo(
        text,
        { opacity: 0, x: 100 },
        {
          opacity: 1,
          x: 0,

          duration: 1,

          scrollTrigger: {
            trigger: text,
            start: "top 80%",
            end: "bottom 60%",
            toggleActions: "play none none reverse",
          },
        },
      );
    });
    },containerRef.current);
    return ()=>ctx.revert();
  }, []);

  return (
    <>


      <div ref={containerRef} className="portfolio-work-container">
        <div className="portfolio-work-container-hero-text">
          <CaseBreadcrumb path="/portfolio/dkacservice"/>
          <h6> Branding | Website | G business</h6>
          <h1 className="!text-[clamp(2.4rem,7vw,7rem)] !leading-[1.05] pr-4 md:pr-12">DK A/C Service: website &amp; branding</h1>
          <p>{"DK A/C Service provides air-conditioning service at customers’ doors. Our website and brand identity project connects online discovery with "}<b>{"the customer experience."}</b></p>
        </div>
        <div className="portfolio-work-container-main">
          <div className="portfolio-work-container-hero-video">
            <video autoPlay muted loop loading="lazy" poster={dkbcard}>
              <source src={dkintro} type="video/webm" loading="lazy" />
              Your browser does not support the video tag.
            </video>
          </div>

          <div className="portfolio-work-detail ">
            <div className="portfolio-work-detail-text">
              <h5 ref={(el) => (textRefs.current[0] = el)}>
                What we did for the brand DK.
              </h5>
              <p ref={(el) => (textRefs.current[1] = el)}>{"The objective was to express quality, professionalism and service through a recognisable identity, adaptable across workwear, signage, business cards, advertising and the website."}</p>
            </div>
            <div
              className="portfolio-work-detail-image "
              ref={(el) => (textRefs.current[2] = el)}
            >
              <img
                src={dkfourlogos}
                srcSet={`${dkfourlogos} 480w, ${dkfourlogo} 1200w`}
                sizes="(max-width: 600px) 480px, (max-width: 1200px) 1200px"

                loading="lazy"
                alt="Four variations of the DK A/C Service logo"
                type="image"
              />

              <div className="w-full bg-[#f0c85b]">
                <img
                  src={dktshirts}
                   srcSet={`${dktshirts} 480w, ${dktshirt} 1200w`}
                sizes="(max-width: 600px) 480px, (max-width: 1200px) 1200px"
                  loading="lazy"
                  className="w-full"
                
                  alt="DK A/C Service branded T-shirt design"
                  ref={(el) => (imageRefs.current[0] = el)}
                />
                <img
                  src={dkcaps}
                  loading="lazy"
                  className="w-full"
                  
                  srcSet={`${dkcaps} 480w, ${dkcap} 1200w`}
                  sizes="(max-width: 600px) 480px, (max-width: 1200px) 1200px"
                 
                  alt="DK A/C Service branded cap design"
                  ref={(el) => (imageRefs.current[1] = el)}
                />
              </div>
              <div
                className="w-full flex "
                ref={(el) => (textRefs.current[3] = el)}
              >
                <video autoPlay muted loop loading="lazy">
                  <source
                    src={dklogoanimation}
                    loading="lazy"
                    type="video/webm"
                  />
                  Your browser does not support the video tag.
                </video>
              </div>
              <img
                src={dkbcards}
                
                srcSet={`${dkbcards} 480w, ${dkbcard} 1200w`}
                sizes="(max-width: 600px) 480px, (max-width: 1200px) 1200px"
                className="b-card "
                loading="lazy"
                alt="DK A/C Service business card design"
                type="image"
              />

              <div
                className="portfolio-work-detail-video"
                ref={(el) => (textRefs.current[4] = el)}
              >
                <video autoPlay muted loop loading="lazy">
                  <source
                    src={dkbrandcolors}
                    loading="lazy"
                    type="video/webm"
                  />
                  Your browser does not support the video tag.
                </video>
              </div>
            </div>

            <div className="portfolio-work-detail-google-text">
              <p ref={(el) => (textRefs.current[5] = el)}>{"We created visual assets for the business profile and advertisements, giving the company a consistent identity across its online service information."}</p>
              <p className="my-10" ref={(el) => (textRefs.current[6] = el)}>{"Clear contact details, accurate service information and a consistent business profile support "}<b>local discovery.</b></p>
            </div>
            <div
              className="portfolio-work-detail-google-image gap-5"
              ref={(el) => (textRefs.current[7] = el)}
            >
              <img
                src={dkgperformances}
                srcSet={`${dkgperformances} 480w, ${dkgperformance} 1200w`}
                sizes="(max-width: 600px) 480px, (max-width: 1200px) 1200px"

                loading="lazy"
                alt="DK A/C Service Google Business Profile performance screenshot"
                type="image"
              />
              <p className="">{"The billboard layout highlights the core services in a clear, readable format."}</p>
              <img
                src={dkad}
                
                srcSet={`${dkads} 480w, ${dkad} 1200w`}
                sizes="(max-width: 600px) 480px, (max-width: 1200px) 1200px"
                loading="lazy"
                className="my-10"
                alt="DK A/C Service advertisement artwork"
                type="image"
              />

              <img
                src={dkbanners}
                
                srcSet={`${dkbanners} 480w, ${dkbanner} 1200w`}
                sizes="(max-width: 600px) 480px, (max-width: 1200px) 1200px"
                loading="lazy"
                className="my-10"
                alt="DK A/C Service billboard design"
                type="image"
              />
            </div>

            <div className="portfolio-work-detail-web-text">
              <p ref={(el) => (textRefs.current[8] = el)}>{"The responsive website presentation uses the brand identity across desktop and mobile, with clear service information and a practical enquiry journey."}</p>
            </div>
            <div
              className="portfolio-work-detail-web-image"
              ref={(el) => (textRefs.current[9] = el)}
            >
              <img
                src={dkiphones}
                
                srcSet={`${dkiphones} 480w, ${dkiphone} 1200w`}
                sizes="(max-width: 600px) 480px, (max-width: 1200px) 1200px"
                loading="lazy"
                alt="DK A/C Service website on mobile phones"
                type="image"
              />
              <div className="p-2 md:p-[50px]  space-y-5 md:space-y-14">
                <a href="https://dkacservice.in/" target="_blank"
                  rel="noopener noreferrer">
                <img
                  src={dkwebsite}
                  loading="lazy"
                  className="  rounded-[30px] md:rounded-[50px]"
                  alt="DK A/C Service website desktop presentation"
                  type="image"
                /></a>

                <video
                  loop
                  autoPlay
                  muted
                  loading="lazy"
                  className="rounded-[30px] md:rounded-[50px]"
                >
                  <source src={dkwebresponsive} type="video/webm" />
                  Your browser does not support the video tag.
                </video>
              </div>
            </div>
          </div>
          <div className="mx-10 md:mx-20 mt-8 text-black flex flex-wrap gap-x-6 gap-y-3 text-lg">
            <Link className="underline underline-offset-4" to="/services/website-development/website-redesign">Explore website redesign ↗</Link>
            <Link className="underline underline-offset-4" to="/services/technical-seo/seo-audit">Explore technical SEO audits ↗</Link>
          </div>
          <div className="flex">
            <Link to="/contact">
              <button className="button md:text-xl text-lg md:m-20 m-10 md:px-20 px-10 md:py-5  py-3 ">
                Start a project
              </button>
            </Link>
          </div>
        </div>

        <div className="more-projects-container m-10">
          <div className="more-projects-title text-black text-5xl font-semibold">
            <h3>More Projects</h3>
          </div>

          <div className="more-projects md:max-w-full grid sm:grid-cols-3 grid-cols-1 gap-4 md:gap-10 my-10 px-3 sm:px-10">
            <div className="flex flex-col">
              <Link to="/portfolio/monkeybun">
                <div className="more-project1 overflow-hidden sm:max-w-1/3  max-w-full h-auto rounded-3xl transition-all cursor-pointer ">
                  <img
                    src={mbfront}
                    alt="MonkeyBun restaurant branding project cover"
                    loading="lazy"
                    className="hover:scale-110  transition-all"
                    type="image"
                  />
                </div>
              </Link>
              <Link
                to="/portfolio/monkeybun"
                className="text-black text-3xl font-medium my-5  "
              >
                monkeyBun
                <br />
                <h6 className="text-sm text-gray-800">
                  Logo | Branding | Packaging{" "}
                </h6>
              </Link>
            </div>

            <div className="flex flex-col">
              <Link to="/portfolio/kaelyncare">
                <div className="more-project1 overflow-hidden sm:max-w-1/3  max-w-full h-auto rounded-3xl transition-all cursor-pointer">
                  <img
                    src={kcfront}
                    loading="lazy"
                    alt="Kaelyn Care healthcare branding project cover"
                    className="hover:scale-110  transition-all"
                    type="image"
                  />
                </div>
              </Link>
              <Link
                to="/portfolio/kaelyncare"
                className="text-black text-3xl font-medium my-5  "
              >
                Kaelyn Care Hospital <br />
                <h6 className="text-sm text-gray-800">
                  Social media Design | Brand identity | Print media
                </h6>{" "}
              </Link>
            </div>
            <div className="flex flex-col">
              <Link to="/portfolio/dswhipping">
                <div className="more-project1 overflow-hidden sm:max-w-1/3  max-w-full h-auto rounded-3xl transition-all cursor-pointer">
                  <img
                    src={dsfront}
                    loading="lazy"
                    alt="DS Whipping Soap packaging project cover"
                    className="hover:scale-110  transition-all"
                    type="image"
                  />
                </div>
              </Link>
              <Link
                to="/portfolio/dswhipping"
                className="text-black text-3xl font-medium my-5"
              >
                {" "}
                DS Whipping <br />
                <h6 className="text-sm text-gray-800">
                  Logo | Branding | Product | Packaging{" "}
                </h6>{" "}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Dk;
