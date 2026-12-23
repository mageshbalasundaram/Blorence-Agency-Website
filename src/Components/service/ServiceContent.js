import React from "react";
import { serviceContent, servicePaths } from "../../serviceContent.js";
const h = React.createElement;
const anchor = (href, text, className) => h("a", {href, className}, text);
const rows = (text, index) => h("li", {key:index}, text);

export default function ServiceContent({path, LinkComponent}) {
  const service = serviceContent[path];
  const link = (href, text, className) => LinkComponent
    ? h(LinkComponent, {to:href, className}, text)
    : anchor(href, text, className);
  const cards = paths => h("div", {className:"bd-service-grid"}, paths.map(p => {
    const data = serviceContent[p];
    return h("article", {className:"bd-service-card", key:p},
      h("h3", null, link(p, data.label + " ↗")),
      h("p", null, data.description));
  }));
  const header = h("header", {className:"bd-service-hero"},
    h("nav", {"aria-label":"Breadcrumb", className:"bd-service-crumb"}, link("/", "Home"), " / ", service ? link("/services", "Services") : "Services", service ? " / " + service.label : ""),
    h("p", {className:"bd-service-kicker"}, "BLORENCE DESIGN / DIGITAL SERVICES"),
    h("h1", null, service?.heading || "Make your digital experience work harder."),
    h("p", {className:"bd-service-lead"}, service?.intro || "From a brand's first website to an established store or custom frontend, we help plan, design, develop and improve digital experiences. Based in Chennai, we work with businesses across India."),
    link("/contact","Discuss your project →","bd-service-cta"));
  const cta = h("section", {className:"bd-service-end"}, h("h2",null,"Let's build the right solution."), h("p",null,"Tell us what you want to achieve, your current website if you have one, and any timeline or platform requirements."), link("/contact","Start a conversation →","bd-service-cta"), " ", link("/portfolio","Explore our work ↗","bd-service-text-link"));
  if (!service) return h("main",{className:"bd-service-page"},header,h("section",null,h("h2",null,"Explore our digital services"),cards(servicePaths)),cta);
  return h("main",{className:"bd-service-page"},header,
    h("section",{className:"bd-service-fit"},h("h2",null,"Who it's for"),h("p",null,service.ideal)),
    h("section",null,h("h2",null,"What we can help with"),h("div",{className:"bd-service-grid"},service.deliverables.map(([title,description])=>h("article",{key:title,className:"bd-service-card"},h("h3",null,title),h("p",null,description))))),
    h("section",null,h("h2",null,"How we approach the work"),h("ol",{className:"bd-service-steps"},service.steps.map(rows))),
    service.example && h("section",{className:"bd-service-fit"},h("h2",null,"See our work"),h("p",null,service.example.text),link(service.example.path,service.example.label+" ↗","bd-service-text-link")),
    h("section",null,h("h2",null,"Frequently asked questions"),h("div",{className:"bd-service-faq"},service.questions.map(([q,a])=>h("details",{key:q,open:true},h("summary",null,q),h("p",null,a))))),
    h("section",null,h("h2",null,"Related services"),cards(service.related)),
    cta);
}
