import "./about.css";
import React, { useEffect } from "react";
import Whowe from "../who/Whowe";
import Calltoaction from "../cta/Calltoaction";
import { useSpring, animated } from "react-spring";

const About = () => {
  const [{ offset }, set] = useSpring(() => ({ offset: 0 }));

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const handleScroll = () => set({ offset: window.scrollY || 0 });
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [set]);

  return (
    <div className="about-page">
      <div className="about-page-container">
        <div className="aboutPage-hero-container">
          <div className="aboutPage-hero-title"><h5>About us.</h5></div>
          <animated.div className="aboutPage-hero-text"
            style={{ transform: offset.to(o => `translateY(${o * 0.2}px)`) }}>
            <h1>A creative design and development team that brings ideas to life.</h1>
          </animated.div>
        </div>
        <div className="aboutPage-second-container">
          <div className="aboutPage-second-text">
            <p>Blorence is an independent creative studio combining website development, brand identity, product design and digital communications.</p>
          </div>
        </div>
        <div className="aboutPage-fourth-container">
          <div className="aboutPage-fourth-text">
            <p>Founded in Tamil Nadu, India, we collaborate with local businesses and welcome remote project enquiries from international teams.</p>
          </div>
        </div>
        <div className="about-founder-wrap">
          <section className="aboutPage-third-container about-founder-section" aria-labelledby="about-founder-heading">
            <p className="about-founder-eyebrow">Our philosophy</p>
            <div className="about-founder-intro">
              <h2 id="about-founder-heading">Founder-led.<span>Design-driven.</span></h2>
              <div className="about-founder-copy">
                <p>Blorence Design was founded by two creatives with a shared vision: to help businesses grow through thoughtful design and reliable technology.</p>
                <p>We bring design and development together to create business websites, Shopify stores and digital experiences that are built around real business goals. Every project is approached with creativity, attention to detail and transparent communication.</p>
              </div>
            </div>
          </section>
          <section className="aboutPage-sixth-container about-founder-note" aria-labelledby="about-founder-note-title">
            <h2 id="about-founder-note-title">A note from our founder</h2>
            <div>
              <blockquote>We believe great work begins with understanding the people and businesses behind it. Our aim is to build lasting relationships, create meaningful digital experiences and deliver work we’re proud of.</blockquote>
              <p className="about-founder-credit">Founder, Blorence Design</p>
            </div>
          </section>
        </div>
        <div className="awards mt-[150px] py-[50px] px-[15px] md:py-20 flex flex-col justify-center items-center bg-[#04437a] text-white">
          <h3 className="text-[16px] uppercase"> <a href="https://www.blorencedesign.com/">Blorence Design</a> x <a href="https://www.designrush.com/" target="_blank" rel="noopener noreferrer">DesignRush</a>
          </h3>
          <h2 className="text-[40px] text-center leading-[46px] py-[10px]">Award-Winning Designs</h2>
          <p className=" w-full md:w-[65%] text-center text-[20px]">We’re proud to announce that our MonkeyBun Packaging Design has been handpicked by DesignRush, a leading platform celebrating top global designs! Being recognized alongside brands like Prada and Fenty is a testament to our dedication to creativity and innovation. </p>
          <div className="flex justify-center gap-2 py-5 text-[14px] md:text-[16px]"><button ><a href="https://www.designrush.com/best-designs/websites/food-beverage">See Us on DesignRush</a></button><button className="btn"><a href="/portfolio/monkeybun">View our work</a></button></div>

        </div>


        <div className="aboutPage-seventh-container">
          <Whowe anonymousFounders />
        </div>
        <div className="aboutPage-eighth-container">
          <Calltoaction />
        </div>
      </div>
    </div>
  );
};

export default About;
