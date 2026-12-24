import React, { Suspense, useEffect } from 'react';
import SmoothScroll from './Components/SmoothScroll';

import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { motion, useScroll, useSpring } from "framer-motion";
import Navigation from "./Components/navigation/Navigation";
import Footer from "./Components/footer/Footer";
import ScrollButton from "./Components/scrollButton/ScrollButton";

import LoadingAnimation from "./Components/loading/LoadingAnimation";
import ScrollToTop from "./Components/ScrollToTop";
import RouteSeo from "./Components/RouteSeo";
import PrivacyChoice from "./Components/PrivacyChoice";
import { installContactConversionTracking } from "./lib/conversionTracking";
import { legacyRedirects } from "./seo";
import { routeEntries,notFoundModule } from "./routeCatalog";
import { lazyPages } from "./routeLoaders";

class RouteErrorBoundary extends React.Component{
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  componentDidUpdate(previous){if(this.state.failed&&previous.pathname!==this.props.pathname)this.setState({failed:false});}
  render(){return this.state.failed?<div role="alert" style={{minHeight:"50vh",padding:"120px 24px",textAlign:"center"}}>This page couldn't load. <a href={window.location.href} className="underline">Reload page</a>.</div>:this.props.children;}
}
function RouteBoundary({children}){
  const {pathname}=useLocation();
  return <RouteErrorBoundary pathname={pathname}>{children}</RouteErrorBoundary>;
}

const App = ({initialPage}) => {
  const renderPage = module => {
    const Page = initialPage?.module===module ? initialPage.Component : lazyPages[module];
    return <Page/>;
  };
  useEffect(() => installContactConversionTracking(), []);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <div>
      <BrowserRouter future={{v7_startTransition:true,v7_relativeSplatPath:true}}>
        <RouteSeo />
        <ScrollToTop />
        <SmoothScroll />
        <motion.div className="progress-bar" style={{ scaleX }} />
        <LoadingAnimation />
        <Navigation />

        <RouteBoundary><Suspense fallback={<div role="status" aria-live="polite" style={{minHeight:"50vh",padding:"120px 24px",textAlign:"center"}}>Loading page…</div>}>
          <Routes>
            {routeEntries.map(({path,module})=><Route key={path} path={path} element={renderPage(module)}/>)}
            {Object.entries(legacyRedirects).map(([from,to])=><Route key={from} path={from} element={<Navigate replace to={to}/>}/>)}
            <Route path="*" element={renderPage(notFoundModule)}/>
          </Routes>
        </Suspense></RouteBoundary>
        <Footer />
        <ScrollButton />
        <PrivacyChoice />
      </BrowserRouter>
    </div>
  );
};

export default App;
