import React, { useEffect } from 'react';
import SmoothScroll from './Components/SmoothScroll';

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { motion, useScroll, useSpring } from "framer-motion";
import Home from "./Pages/Home";
import AboutUs from "./Pages/AboutUs";
import Career from "./Pages/Career";
import Navigation from "./Components/navigation/Navigation";
import Footer from "./Components/footer/Footer";
import Portfolio from "./Pages/Portfolio";
import ContactUs from "./Pages/ContactUs";
import LeadsAdmin from "./Pages/LeadsAdmin";
import DynamicImages from "./Components/unbaising/Archived";
import ScrollButton from "./Components/scrollButton/ScrollButton";
import Dk from "./Components/Work/Dk";
import Ds from "./Components/Work/Ds";
import Kaelyn from "./Components/Work/Kaelyn";
import Thessa from "./Components/Work/Thessa";
import Monkeybun from "./Components/Work/Monkeybun";
import TermsAndConditions from "./Components/TermsAndConditions";
import PrivacyPolicy from "./Components/PrivacyPolicy";

import NotFound from "./Components/NotFound";
import LoadingAnimation from "./Components/loading/LoadingAnimation";
import ScrollToTop from "./Components/ScrollToTop";
import RouteSeo from "./Components/RouteSeo";
import PrivacyChoice from "./Components/PrivacyChoice";
import { installContactConversionTracking } from "./lib/conversionTracking";
import { legacyRedirects } from "./seo";
import Services from "./Pages/Services";
import { serviceParents,servicePages } from "./contentIndex";

const App = () => {
  useEffect(() => installContactConversionTracking(), []);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <div>
      <BrowserRouter>
        <RouteSeo />
        <ScrollToTop />
        <SmoothScroll />
        <motion.div className="progress-bar" style={{ scaleX }} />
        <LoadingAnimation />
        <Navigation />

        <Routes>
          {["/services", ...servicePages.map(page=>page.path)].map(path => <Route key={path} path={path} element={<Services />} />)}
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/career" element={<Career />} />
          <Route path="/contact" element={<ContactUs />} />
          {Object.entries(legacyRedirects).map(([from, to]) => (
            <Route key={from} path={from} element={<Navigate replace to={to} />} />
          ))}
          <Route path="/admin/leads" element={<LeadsAdmin />} />
          <Route path="/archive" element={<DynamicImages />} />
          <Route exact path="/" element={<Home />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/portfolio/dkacservice" element={<Dk />} />
          <Route path="/portfolio/dswhipping" element={<Ds />} />
          <Route path="/portfolio/kaelyncare" element={<Kaelyn />} />
          <Route path="/portfolio/theeshadresses" element={<Thessa />} />
          <Route path="/portfolio/monkeybun" element={<Monkeybun />} />
          <Route path="/T&C" element={<TermsAndConditions />} />
          <Route path="/privacy&policy" element={<PrivacyPolicy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Footer />
        <ScrollButton />
        <PrivacyChoice />
      </BrowserRouter>
    </div>
  );
};

export default App;
