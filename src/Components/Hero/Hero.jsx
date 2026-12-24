"useClient";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";

import blorenceintro from "../../assets/Videos/blorence-intro.webm";
import tdtag from '../../assets/Images/td-tag.png'

import FlipWords from "../Flipwords";
import { contentByPath } from "../../contentIndex";

import "./Hero.css";

gsap.registerPlugin(ScrollTrigger);

const Hero = () => {
  const heading = contentByPath["/"].h1;
  const splitAt = heading.lastIndexOf(" ");
  const firstLine = heading.slice(0, splitAt);
  const words = [heading.slice(splitAt + 1)];

  const reducedMotion = useReducedMotion();
  const videoContainerRef = useRef(null);
  const titleRef = useRef(null);
  useEffect(() => {
    if (reducedMotion || !titleRef.current) return;
    const context=gsap.context(()=>{
      gsap.fromTo(titleRef.current.querySelectorAll(".char"),
        {opacity:.45,y:14},
        {opacity:1,y:0,duration:.7,stagger:.03,ease:"power2.out",clearProps:"transform,opacity"});
    },titleRef);
    return()=>context.revert();
  },[reducedMotion]);

  return (
    <div className="hero-container">
      <div className="hero">
        <h1 className="hero-title" aria-label={heading}>
          <span ref={titleRef}>{firstLine.split("").map((char,index)=><span className="char" key={index}>{char===" "?"\u00a0":char}</span>)}</span>
          {" "}<br />
          <FlipWords words={words} interval={2000} />
        </h1>
        <motion.p
          className="hero-text"
          initial={reducedMotion?false:{ opacity: .65 }}
          animate={{ opacity: 1 }}
          transition={{ duration: .5, delay: .1 }}
        >
          Creative design and web development for brands and growing businesses in India and beyond.
        </motion.p>
        <Link to="/portfolio">
          <motion.button
            initial={reducedMotion?false:{ opacity: .65 }}
            animate={{ opacity: 1 }}
            transition={{ duration: .5, delay: .18 }}
            className="button-2"
          >
            {" "}
            View portfolio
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
            autoPlay
            loop
            muted
            poster={tdtag}
          >
            <source src={blorenceintro} loading="lazy" type="video/webm" />
            Your browser does not support the video tag.
          </motion.video>
        </div>
      </div>
    </div>
  );
};

export default Hero;
