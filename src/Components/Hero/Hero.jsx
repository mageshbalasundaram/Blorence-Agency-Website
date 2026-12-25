import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";

import mobileVideo from "../../assets/Videos/blorence-intro-mobile.webm";
import desktopVideo from "../../assets/Videos/blorence-intro-desktop.webm";
import tdtag from '../../assets/Images/td-tag-poster.webp'

import { pages } from "../../seo";

import "./Hero.css";

gsap.registerPlugin(ScrollTrigger);

const Hero = () => {
  const heading = pages["/"].heading;
  const splitAt = heading.indexOf(" Development");
  const firstLine = heading.slice(0, splitAt);
  const secondLine = heading.slice(splitAt + 1);

  const reducedMotion = useReducedMotion();
  const videoContainerRef = useRef(null);
  const titleRef = useRef(null);
  const [videoSource,setVideoSource] = useState(null);
  // The server delivers the poster, not an eager video request. Load only one
  // appropriately sized copy once the video is near the viewport and the browser is idle.
  useEffect(() => {
    if (reducedMotion || !videoContainerRef.current) return;
    let idleId, timer, observer, cancelled = false;
    const ready = () => {
      if (cancelled) return;
      setVideoSource(window.matchMedia("(max-width: 640px)").matches ? mobileVideo : desktopVideo);
    };
    const schedule = () => {
      observer?.disconnect();
      if ("requestIdleCallback" in window) idleId = window.requestIdleCallback(ready, {timeout: 1800});
      else timer = window.setTimeout(ready, 150);
    };
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) schedule();
      }, {rootMargin: "100px"});
      observer.observe(videoContainerRef.current);
    } else schedule();
    return () => {
      cancelled = true;
      observer?.disconnect();
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      window.clearTimeout(timer);
    };
  }, [reducedMotion]);
  useEffect(() => {
    if (reducedMotion || !titleRef.current) return;
    const context=gsap.context(()=>{
      gsap.fromTo(titleRef.current.querySelectorAll(".hero-title-line-text"),
        {opacity:0,yPercent:105},
        {opacity:1,yPercent:0,duration:.85,stagger:.16,ease:"power3.out",clearProps:"transform,opacity"});
    },titleRef);
    return()=>context.revert();
  },[reducedMotion]);

  return (
    <div className="hero-container">
      <div className="hero">
        <h1 className="hero-title" aria-label={heading} ref={titleRef}>
          <span className="hero-title-line"><span className="hero-title-line-text">{firstLine}</span></span>
          {" "}<span className="hero-title-line"><span className="hero-title-line-text">{secondLine}</span></span>
        </h1>
        <motion.p
          className="hero-text"
          initial={reducedMotion?false:{ opacity: .65 }}
          animate={{ opacity: 1 }}
          transition={{ duration: .5, delay: .1 }}
        >
          We build business websites that help you win more enquiries, and Shopify stores that make it easier for customers to buy.
        </motion.p>
        <Link to="/portfolio">
          <motion.button
            initial={reducedMotion?false:{ opacity: .65 }}
            animate={{ opacity: 1 }}
            transition={{ duration: .5, delay: .18 }}
            className="button-2"
          >
            {" "}
            View Portfolio
          </motion.button>
        </Link>
      </div>
      <div className="full-screen-vedio">
        <div className="video-container" ref={videoContainerRef}>
          <motion.video
            initial={reducedMotion?false:{ y: 12, opacity: .85 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: .65, delay: .18 }}
            className="full-screen-video"
            width={1280}
            height={720}
            autoPlay={Boolean(videoSource) && !reducedMotion}
            loop
            muted
            playsInline
            preload="none"
            src={reducedMotion ? undefined : videoSource || undefined}
            poster={tdtag}
          >
            Your browser does not support the video tag.
          </motion.video>
        </div>
      </div>
    </div>
  );
};

export default Hero;
