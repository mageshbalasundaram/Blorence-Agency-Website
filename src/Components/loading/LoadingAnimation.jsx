import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import "./LoadingAnimation.css";
import blorencelogo from "../../assets/Images/blorence.png";

const LoadingAnimation = () => {
  const loadingScreenRef = useRef(null);
  const loadingTextRef = useRef(null);
  const logoRef = useRef(null); // Added reference for the logo
  const [loadingTime, setLoadingTime] = useState(0);

  const [isLoading, setIsLoading] = useState(()=>typeof window!=="undefined"&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches||sessionStorage.getItem("loadingAnimationShown")) {
      setIsLoading(false);
      return;
    }

    // Brief brand entrance rather than a simulated multi-second loading gate.
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onUpdate: () => setLoadingTime(Math.round(tl.progress() * 100)),
        onComplete: () => {
          document.body.style.overflow = "auto";
          sessionStorage.setItem("loadingAnimationShown", "true");
          setIsLoading(false);
        },
      });
      tl.to(logoRef.current, { opacity: 1, duration: .18, ease: "power2.out" }, 0)
        .to(loadingTextRef.current, { x: "20px", opacity: 1, duration: .22, ease: "power2.out" }, .06)
        .to(loadingScreenRef.current, { yPercent: -100, opacity: 0, duration: .35, ease: "power2.inOut" }, .38);
    }, loadingScreenRef);
    return () => ctx.revert();
  }, []);

  if (!isLoading) {
    return null;
  }

  return (
    <div className="loading-screen" ref={loadingScreenRef}>
      <div className="loading-text-container">
        <img
          src={blorencelogo}
          alt="blorence design Logo | The Creative Design Powerhouse "
          ref={logoRef}
          className="loading-logo"
          width={400}
          height={225}
        />{" "}
        {/* Added logo element */}
        <div className="loading-text" ref={loadingTextRef}>
          Blorence <br /> design
        </div>
      </div>

      <div className="loading-number ">{loadingTime}%</div>
    </div>
  );
};

export default LoadingAnimation;
