import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {MemoryRouter} from "react-router-dom";
import Navigation from "./Components/navigation/Navigation";
import Footer from "./Components/footer/Footer";
import Home from "./Pages/Home";
import About from "./Pages/AboutUs";
import Portfolio from "./Pages/Portfolio";
import Contact from "./Pages/ContactUs";
import Career from "./Pages/Career";
import Archive from "./Components/unbaising/Archived";
import Dk from "./Components/Work/Dk";
import Ds from "./Components/Work/Ds";
import Kaelyn from "./Components/Work/Kaelyn";
import Thessa from "./Components/Work/Thessa";
import Monkeybun from "./Components/Work/Monkeybun";
import AutomotiveShopify from "./Components/Work/AutomotiveShopify";
import CreativePortfolio from "./Components/Work/CreativePortfolio";
import Terms from "./Components/TermsAndConditions";
import Privacy from "./Components/PrivacyPolicy";
import Services from "./Pages/Services";
import {contentByPath} from "./contentIndex.js";
const original={"/":Home,"/about":About,"/portfolio":Portfolio,"/contact":Contact,"/career":Career,"/archive":Archive,"/portfolio/dkacservice":Dk,"/portfolio/dswhipping":Ds,"/portfolio/kaelyncare":Kaelyn,"/portfolio/theeshadresses":Thessa,"/portfolio/monkeybun":Monkeybun,"/portfolio/automotive-shopify-store":AutomotiveShopify,"/portfolio/creative-designer-portfolio":CreativePortfolio,"/T&C":Terms,"/privacy&policy":Privacy};
export function renderPage(path){
 const Page=original[path];
 // The loading overlay is a client animation, not part of the readable page.
 let output=renderToStaticMarkup(<MemoryRouter initialEntries={[path]}><Navigation/>{Page?<Page/>:<Services records={[contentByPath[path]]}/>}<Footer/></MemoryRouter>);
 // A JavaScript-disabled form must not submit sensitive input as URL parameters.
 if(path==="/contact")output=output.replace(/<form\b/g,"<div").replace(/<\/form>/g,"</div>")+'<noscript><p>Enable JavaScript to send the enquiry form, or email <a href="mailto:blorencedesign@gmail.com">blorencedesign@gmail.com</a>.</p></noscript>';
 return output;
}
