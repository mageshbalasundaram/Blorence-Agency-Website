import ReactDOM from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import App from "./App.jsx";
import {loadInitialPage} from "./routeLoaders.js";
import "./index.css";
import React from "react";

// Keep readable, styled prerendered HTML in place until the requested route is ready.
loadInitialPage(window.location.pathname).then(initialPage=>{
  ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
      <HelmetProvider><App initialPage={initialPage}/></HelmetProvider>
    </React.StrictMode>
  );
}).catch(error=>{
  // The static page and ordinary links remain available if a route download fails.
  console.error("Blorence page initialization failed",error);
  const root=document.getElementById("root");
  if(!root?.textContent?.trim()){
    const message=document.createElement("p");message.setAttribute("role","alert");
    const retry=document.createElement("a");retry.href=window.location.href;retry.textContent="Reload the page";
    message.append("This page could not load. ",retry);root?.append(message);
  }
});
