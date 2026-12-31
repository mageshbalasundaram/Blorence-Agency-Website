import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import "./service.css";

import { Link } from "react-router-dom";

import social from "../../assets/Images/social.png";
import brand from "../../assets/Images/brand.png";
import packaging from "../../assets/Images/package.png";
import motion from "../../assets/Images/motion.png";
import web from "../../assets/Images/website.png";

gsap.registerPlugin(ScrollTrigger);

const services = [
  { name: "Branding", image: brand, path: "/services/branding-brand-identity", description: "Build an identity that customers recognise and trust." },
  { name: "Website", image: web, path: "/services/website-development", description: "Develop business websites and Shopify stores around your customers’ buying journey." },
  { name: "Motion", image: motion, path: "/services/social-media-motion-design", description: "Bring your brand and digital experiences to life." },
  { name: "Social Media", image: social, path: "/services/social-media-motion-design/social-media-creatives", description: "Create consistent, engaging content for your audience." },
  { name: "Packaging", image: packaging, path: "/services/graphic-print-design/packaging-design", description: "Make your products stand out, online and on the shelf." },
];

const Service = () => {
  const previewRef = useRef(null);
  const wordsRef = useRef([]);
  const [scrollIndex, setScrollIndex] = useState(null);
  const [hoverIndex, setHoverIndex] = useState(null);
  const [focusIndex, setFocusIndex] = useState(null);
  const activeIndex = hoverIndex ?? focusIndex ?? scrollIndex;

  // A single cursor preview follows the active link, not the scroll container.
  // Pointer coordinates are viewport-relative, matching position: fixed.
  function movePreview(event) {
    if (event.pointerType !== "mouse" || !previewRef.current) return;
    const preview = previewRef.current;
    const { width, height } = preview.getBoundingClientRect();
    const margin = 12;
    const x = Math.max(margin, Math.min(event.clientX + 22, window.innerWidth - width - margin));
    const y = Math.max(margin, Math.min(event.clientY + 18, window.innerHeight - height - margin));
    preview.style.transform = `translate3d(${x}px,${y}px,0)`;
  }

  useEffect(() => {
    const rows = wordsRef.current.filter(Boolean);
    if (!rows.length) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      // Select one closest row at a time. Independent enter/leave tweens
      // previously competed and could make all five links nearly invisible.
      let frame = 0;
      const update = () => {
        frame = 0;
        const height = window.innerHeight;
        const first = rows[0].getBoundingClientRect();
        const last = rows.at(-1).getBoundingClientRect();
        if (first.top > height * .75 || last.bottom < height * .25) {
          setScrollIndex(null);
          return;
        }
        const target = height * .48;
        let closest = 0;
        let distance = Infinity;
        rows.forEach((row, index) => {
          const rect = row.getBoundingClientRect();
          const next = Math.abs(rect.top + rect.height / 2 - target);
          if (next < distance) { distance = next; closest = index; }
        });
        setScrollIndex(closest);
      };
      // Lenis interpolates native scrolling; one rAF reads the final row geometry
      // even after a fast scroll or viewport resize, without stale trigger progress.
      const schedule = () => {
        if (!frame) frame = requestAnimationFrame(update);
      };
      const onScroll = () => {
        // Scrolling a stationary cursor across rows is not deliberate hover.
        setHoverIndex(null);
        schedule();
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", schedule, { passive: true });
      ScrollTrigger.addEventListener("refresh", schedule);
      schedule();
      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", schedule);
        ScrollTrigger.removeEventListener("refresh", schedule);
      };
    });
    return () => media.revert();
  }, []);

  return (
    <div id="service">
      <div className="service-section ">
        <div className="service-text-title">
          <h4>Our services</h4>
          <p>Everything your brand needs to grow online.</p>
        </div>

        <div className="service-container" data-highlighted={activeIndex !== null}>
          {services.map((service, index) => (
            <div
              key={service.name}
              className="service-word"
              data-active={activeIndex === index}
              ref={el => { wordsRef.current[index] = el; }}
            >
              <Link
                className="service-link"
                to={service.path}
                aria-label={service.name}
                aria-describedby={`home-service-desc-${index}`}
                onPointerMove={event => {
                  if (event.pointerType === "mouse" && window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) {
                    movePreview(event);
                    setHoverIndex(index);
                  }
                }}
                onPointerLeave={() => setHoverIndex(null)}
                onFocus={() => setFocusIndex(index)}
                onBlur={() => setFocusIndex(null)}
              >
                <span className="service-name">{service.name}</span>
                <span className="service-description" id={`home-service-desc-${index}`}>{service.description}</span>
              </Link>
            </div>
          ))}
          <div ref={previewRef} className="service-preview" data-visible={hoverIndex !== null} aria-hidden="true">
            {hoverIndex !== null && <img src={services[hoverIndex].image} alt="" />}
          </div>

          <div className="service-word-more w-full ">
            <div className="px-[20px] md:px-[50px] py-[30px] md:py-[50px] bg-[#04437a] text-white rounded-[30px] md:rounded-[50px] text-left mt-5 w-full ">
              <h6 className="text-2xl sm:text-5xl mb-5">
                And a whole lot more....
              </h6>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 sm:text-3xl gap-4 w-full">
                <div className="space-y-2">
                  <p>Illustration</p>
                  <p>Branding</p>
                  <p><Link className="underline underline-offset-4" to="/services/ui-ux-product-design">Product Design</Link></p>
                  <p>Webflow</p>
                  <p><Link className="underline underline-offset-4" to="/services/website-development/wordpress-development">WordPress</Link></p>
                  <p>Consulting</p>
                  <p><Link className="underline underline-offset-4" to="/services/graphic-print-design">Graphic Design</Link></p>
                </div>
                <div className="space-y-2">
                  <p><Link className="underline underline-offset-4" to="/services/ui-ux-product-design">UI/UX</Link></p>
                  <p><Link className="underline underline-offset-4" to="/services/website-development/react-development">React development</Link></p>
                  <p><Link className="underline underline-offset-4" to="/services/website-development">Web design</Link></p>
                  <p><Link className="underline underline-offset-4" to="/services/website-development/website-redesign">Website redesign</Link></p>
                  <p>Iconography</p>
                  <p>Print Design</p>
                  <p>Packaging</p>
                  <p>Naming</p>
                </div>
                <div className="space-y-2">
                  <p>Social Media</p>
                  <p>Infographics</p>
                  <p>Characters</p>
                  <p>Posters</p>
                  <p>Email Newsletters</p>
                  <p>Banners</p>
                </div>
                <div className="space-y-2">
                  <p>T-shirt & Merch</p>
                  <p>eBook and Courses</p>
                  <p>Accessibility</p>
                  <p><Link className="underline underline-offset-4" to="/services/website-development/shopify-development">Shopify</Link></p>
                  <p><Link className="underline underline-offset-4" to="/services/technical-seo">Technical SEO</Link></p>
                  <p><Link className="underline underline-offset-4" to="/services/technical-seo/seo-audit">SEO audits</Link></p>
                  <p>Typography</p>

                  <p>
                    <a
                      href="https://api.whatsapp.com/send?phone=919087918818&text=Hello%2C%20Blorence%20Design!%0AI%20am%20here%20for%20business.%20Let%27s%20talk%3F"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#84c620]"
                    >
                      Don't see it? <span className="font-bold">Ask us</span>
                    </a>
                  </p>
                </div>
              </div>
              <p className="mt-6 text-base sm:text-xl">Based in Chennai, working with teams everywhere. <Link className="underline underline-offset-4" to="/locations/chennai">Explore our Chennai web design services ↗</Link></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Service;
