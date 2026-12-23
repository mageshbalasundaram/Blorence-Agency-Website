import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {clusterData} from "../../contentIndex";

import "./Navigation.css"; // Importing the CSS for animations
import ContactModal from "../ContactModel";

import blorencelogo from "../../assets/Images/blorence.png";

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [show, setShow] = useState(true);
  const navRef = useRef();

  const toggleNav = () => {
    setIsOpen(!isOpen);
  };

  const closeMenu = () => {
    setIsOpen(false);
  };

  const handleClickOutside = (event) => {
    if (navRef.current && !navRef.current.contains(event.target)) {
      closeMenu();
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  let lastScrollY = typeof window !== "undefined" ? window.scrollY : 0;

  const controlNavbar = () => {
    if (window.scrollY > lastScrollY) {
      // if scroll down hide the navbar
      setShow(false);
    } else {
      // if scroll up show the navbar
      setShow(true);
    }

    lastScrollY = window.scrollY;
  };

  useEffect(() => {
    window.addEventListener("scroll", controlNavbar);
    return () => {
      window.removeEventListener("scroll", controlNavbar);
    };
  }, []);

  return (
    <nav className={` navbar ${show ? "active" : "hidden"}`}>
      <div className="navbar-container " ref={navRef}>
        <div className="logo">
          <Link to="/">
            <img
              src={blorencelogo}
              alt=" Blorence design logo | The creative design powerhouse"
            />
          </Link>
        </div>

        <div className="menu-btn">
          <div className="cta-btn">
            <ContactModal />
          </div>

          <div className="menu-con">
            <button className="toggle-nav" aria-expanded={isOpen} aria-controls="blorence-menu" onClick={toggleNav}>{isOpen ? "Close" : "Menu"}</button>

            <div id="blorence-menu" data-lenis-prevent className={`nav-menu ${isOpen ? "open" : ""}`}>
              <ul className="nav-links" onClick={e=>{if(e.target.closest("a"))closeMenu()}}>
                <li>
                  <Link to="/">Home</Link>
                </li>
                <li>
                  <Link to="/portfolio">Work</Link>
                </li>
                <li className="services-menu-item">
                  <details className="service-menu-dropdown">
                    <summary><Link to="/services" onClick={()=>closeMenu()}>Services</Link><span className="service-menu-toggle" aria-hidden="true">⌄</span><span className="sr-only">Toggle service categories</span></summary>
                    <ul className="service-menu-groups">
                      {clusterData.map(([parent,...children])=><li key={parent.path}>
                        <details className="service-menu-group">
                          <summary><Link to={parent.path} onClick={()=>closeMenu()}>{parent.label}</Link><span aria-hidden="true">⌄</span><span className="sr-only">Toggle specialist services</span></summary>
                          <ul>{children.map(child=><li key={child.path}><Link to={child.path}>{child.label}</Link></li>)}</ul>
                        </details>
                      </li>)}
                    </ul>
                  </details>
                </li>
                <li>
                  <Link to="/archive">Archive</Link>
                </li>
                <li>
                  <Link to="/about">About</Link>
                </li>
                <li>
                  <Link to="/contact">Contact</Link>
                </li>
                <li>
                  <Link to="/career">Career</Link>
                </li>
              </ul>
              <hr />
              <div className="social-links" onClick={closeMenu}>
                <a
                  href="https://www.instagram.com/blorence_design/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="instagram"
                >
                  Instagram ↗
                </a>
                <a
                  href="https://www.linkedin.com/company/blorencedesign/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="linkedin"
                >
                  LinkedIn ↗
                </a>
                <a
                  href="https://www.behance.net/blorencedesign1"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="twitter"
                >
                  Behance ↗
                </a>
              </div>
              <hr />
              <Link className="contact-button-link" to="/contact">
                <button className="contact-button" onClick={closeMenu}>
                  Contact us
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
