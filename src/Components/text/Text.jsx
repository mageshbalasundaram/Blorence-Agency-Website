import "./text.css";
import { Fragment,useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const Text = () => {
  const [scrollPos, setScrollPos] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrollPos(window.pageYOffset);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const textRef = useRef(null);

  useEffect(() => {
    if(!textRef.current||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const ctx=gsap.context(()=>{
      gsap.from(textRef.current.querySelectorAll(".char1"),{
        scrollTrigger:{trigger:textRef.current,start:"top 90%",end:"top 50%",scrub:true,markers:false},opacity:.2,stagger:.5,
      });
    },textRef.current);
    return ()=>ctx.revert();
  }, []);

  return (
    <>
      <div className="text-fill-container ">
        <div className="text-fill"> 
          <div className="text-fill-container-title">
            <h2>Your website is often where a potential customer decides whether to do business with you.</h2>
            <h6>Who we are.</h6>
          </div>
          <p ref={textRef}>
            {"At Blorence, we bring design, development and brand strategy together. We create websites that communicate your value, showcase your products and services, and guide visitors towards taking action. From an enquiry-focused B2B website to a Shopify store, every experience is designed around your customers.".split(" ").map((word,i)=><Fragment key={i}>{i>0&&" "}<span className="char1">{word}</span></Fragment>)}
          </p>
        </div>
      </div>

      <div aria-hidden="true" className="horizontal-scroll-container item-center flex w-full justify-center pb-[30px] overflow-hidden ">
        <div
          className="horizontal-scroll inline-block items-center text-3xl md:text-9xl whitespace-nowrap text-white bg-[#04437a] py-[10px] md:py-[20px]"
          style={{ transform: `translateX(-${scrollPos}px)` }}
        >
          <span className="text1 ">
            Blorence design → Blorence design → Blorence design → Blorence
            design →Blorence design → Blorence design → Blorence design
            →Blorence design → Blorence design → Blorence design → Blorence
            design → Blorence design → Blorence design → Blorence design → 
          </span>
        </div>
      </div>
    </>
  );
};

export default Text;
