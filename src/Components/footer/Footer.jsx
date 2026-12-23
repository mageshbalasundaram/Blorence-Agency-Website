import React from "react";
import {Link} from "react-router-dom";
import {serviceParents} from "../../contentIndex";
import "./Footer.css";
const navigation=[["Home","/"],["Work","/portfolio"],["Archive","/archive"],["About","/about"],["Contact","/contact"],["Careers","/career"]];
const social=[["Instagram","https://www.instagram.com/blorence_design/"],["Behance","https://www.behance.net/blorencedesign1"],["LinkedIn","https://www.linkedin.com/company/blorencedesign/"],["YouTube","https://www.youtube.com/@BlorenceDesign"],["Pinterest","https://in.pinterest.com/blorencedesign/"],["X","https://x.com/Blorencedesign"],["Facebook","https://www.facebook.com/blorencedesigning"]];
export default function Footer(){return <footer className="bd-footer"><div className="bd-footer-inner">
 <div className="bd-footer-hero"><p>The creative design powerhouse.</p><Link to="/contact">Let's create something together ↗</Link></div>
 <div className="bd-footer-grid"><div><h2>Explore</h2><ul>{navigation.map(([label,path])=><li key={path}><Link to={path}>{label}</Link></li>)}</ul></div>
 <div><h2><Link to="/services">Services</Link></h2><ul>{serviceParents.map(p=><li key={p.path}><Link to={p.path}>{p.label}</Link></li>)}</ul></div>
 <div><h2>Say hello</h2><a href="mailto:blorencedesign@gmail.com">blorencedesign@gmail.com</a><p>Based in India. Remote enquiries welcome.</p><h2>Find us</h2><ul className="bd-footer-social">{social.map(([label,url])=><li key={label}><a href={url} target="_blank" rel="noopener noreferrer">{label} ↗</a></li>)}</ul></div></div>
 <Link className="bd-footer-wordmark" to="/" aria-label="Blorence Design home">Blorence</Link>
 <div className="bd-footer-bottom"><p>© {new Date().getFullYear()} Blorence. All rights reserved.</p><div><Link to="/T&C">Terms and Conditions</Link><Link to="/privacy&policy">Privacy Policy</Link></div></div>
 </div></footer>}
