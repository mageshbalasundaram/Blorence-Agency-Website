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
            <h2>Wait wait you must know one thing</h2>
            <h6>Who we are.</h6>
          </div>
          <p ref={textRef}>
            {"Blorence is a creative design powerhouse that brings thoughtful brand identity, responsive websites and digital experiences together. We turn ideas into work that feels right and works for people.".split(" ").map((word,i)=><Fragment key={i}>{i>0&&" "}<span className="char1">{word}</span></Fragment>)}
          </p>
        </div>
      </div>

      <div className="horizontal-scroll-container item-center flex w-full justify-center pb-[30px] overflow-hidden ">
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
