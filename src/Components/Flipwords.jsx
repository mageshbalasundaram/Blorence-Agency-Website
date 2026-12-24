import React, { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import {useReducedMotion} from "framer-motion";
import "./Flipwords.css"; 
const FlipWords = ({ words, interval = 2000 }) => {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const wordRef = useRef(null);
  const reducedMotion=useReducedMotion();

  useEffect(() => {
    if(reducedMotion || words.length < 2)return;
    const flipInterval = setInterval(() => {
      setCurrentWordIndex((prevIndex) => (prevIndex + 1) % words.length);
    }, interval);

    return () => clearInterval(flipInterval);
  }, [words.length, interval, reducedMotion]);

  useEffect(() => {
  if (!wordRef.current || reducedMotion) return;

  const ctx = gsap.context(() => {
    gsap.fromTo(
      ".char",
      {
        opacity: .4,
        y: 14,
      },
      {
        opacity: 1,
        y: 0,
        duration: .65,
        stagger: .035,
        ease: "power2.out",
        clearProps:"opacity,transform",
      }
    );
  }, wordRef);

  return () => ctx.revert();
}, [currentWordIndex,reducedMotion]);
  const getWordWithSpans = (word) => {
    return word.split("").map((char, index) => (
      <span key={index} className="char">
        {char}
      </span>
    ));
  };

  return (
    <span className="flip-container">
      <span className="flip-word" ref={wordRef}>
        {getWordWithSpans(words[currentWordIndex])}
      </span>
    </span>
  );
};

export default FlipWords;
