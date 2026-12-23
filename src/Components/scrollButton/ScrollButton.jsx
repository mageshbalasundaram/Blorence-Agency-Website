import React, { useState, useEffect } from "react";
import "./ScrollButton.css";

const ScrollButton = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.body.scrollHeight - window.innerHeight;
    const scrollPercent = docHeight > 0 ? Math.min(100,Math.max(0,(scrollTop / docHeight) * 100)) : 0;

    setProgress(scrollPercent);

    if (scrollTop > 100) {
      setIsScrolled(true);
    } else {
      setIsScrolled(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="scroll-button-container">
      <button type="button" aria-label="Scroll to top"
        className={`scroll-button ${isScrolled ? "scrolled" : ""}`}
        onClick={scrollToTop}
        style={{
          background: `conic-gradient(#84c620 ${progress}%, #000 ${progress}%)`,
        }}
      >
        <span className="scroll-text">
          {isScrolled ? "Go to Top" : "Scroll to Explore"}
        </span>
      </button>
    </div>
  );
};

export default ScrollButton;
