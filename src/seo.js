import { serviceContent, servicePaths } from "./serviceContent.js";
// One source of truth for public routes, server-served HTML and client navigation.
export const siteUrl = "https://blorencedesign.com";
const brand = "Blorence Design";
const logo = "/blorence_logo.png";

export const pages = {
  "/": {
    label: "Home",
    title: "Blorence Design | Web Design, Development & Branding",
    description: "Blorence Design is a Chennai-based studio for web design, WordPress, Shopify, UI/UX and branding. We work with businesses across India.",
    heading: "Blorence Design – Web Design, Development & Branding",
    image: logo,
    children: ["/services"],
  },
  "/services": {
    label: "Services", title: "Website, Shopify, React & SEO Services | Blorence",
    description: "Explore Blorence Design’s digital services: responsive websites, Shopify stores, WordPress, React UI development and technical SEO.",
    heading: "Make your digital experience work harder.", image: logo, children: servicePaths,
  },
  ...Object.fromEntries(servicePaths.map(path => {
    const {label, title, description, heading} = serviceContent[path];
    return [path, {label, title, description, heading, image: logo, parent: "/services", service: true}];
  })),
  "/portfolio": {
    label: "Portfolio",
    title: "Website & Branding Portfolio | Blorence Design",
    description: "Explore Blorence Design’s website, brand identity, packaging and social media projects, including DK A/C Service, Kaelyn Care and Monkey Bun.",
    heading: "Our Portfolio",
    image: "/dk-ad.png",
    children: ["/dkacservice", "/dswhipping", "/kaelyncare", "/theeshadresses", "/monkeybun"],
  },
  "/archive": {
    label: "Archive",
    title: "Creative Design Archive | Blorence Design",
    description: "Browse Blorence Design’s creative archive of visual identities, graphic design, packaging and conceptual artwork.",
    heading: "Our Archive",
    image: "/archived-4.png",
  },
  "/about": {
    label: "About",
    title: "About Our Chennai Design Studio | Blorence Design",
    description: "Meet the team behind Blorence Design, a creative studio working on brand identity, web design and digital experiences.",
    heading: "About Blorence Design",
    image: "/srinithi.jpg",
  },
  "/contact": {
    label: "Contact",
    title: "Contact Our Web & Branding Studio | Blorence Design",
    description: "Contact Blorence Design in Chennai to discuss your website, branding or design project. Share your project requirements with our team.",
    heading: "Contact Us",
    image: logo,
  },
  "/career": {
    label: "Careers",
    title: "Design Careers & Internships | Blorence Design",
    description: "Explore career and internship opportunities at Blorence Design and find out how to share your design portfolio with our team.",
    heading: "Join Our Creative Team",
    image: logo,
  },
  "/dkacservice": {
    label: "DK A/C Service",
    title: "DK A/C Service: Website & Brand Identity | Blorence",
    description: "View our DK A/C Service project, featuring logo design, brand identity, a responsive website and business branding.",
    heading: "DK A/C Service",
    image: "/dk-ad.png",
    parent: "/portfolio",
  },
  "/dswhipping": {
    label: "DS Whipping",
    title: "DS Whipping: Logo & Packaging Design | Blorence",
    description: "Explore the DS Whipping project, including logo development, packaging design and a distinctive visual brand identity.",
    heading: "DS Whipping",
    image: "/ds-box.png",
    parent: "/portfolio",
  },
  "/kaelyncare": {
    label: "Kaelyn Care",
    title: "Kaelyn Care: Healthcare Branding & Print | Blorence",
    description: "See the Kaelyn Care Hospital branding project, including visual identity, print materials and social media design.",
    heading: "Kaelyn Care Hospital",
    image: logo,
    parent: "/portfolio",
  },
  "/theeshadresses": {
    label: "Theesha Dresses",
    title: "Theesha Dresses: Boutique Branding | Blorence",
    description: "Explore the Theesha Dresses boutique project, with logo, packaging and visual branding designed by Blorence Design.",
    heading: "Theesha Dresses",
    image: logo,
    parent: "/portfolio",
  },
  "/monkeybun": {
    label: "Monkey Bun",
    title: "Monkey Bun: Restaurant Branding & Packaging | Blorence",
    description: "View the Monkey Bun restaurant project, featuring brand identity, logo and packaging design by Blorence Design.",
    heading: "Monkey Bun",
    image: logo,
    parent: "/portfolio",
  },
  "/T&C": {
    label: "Terms and Conditions",
    title: "Terms and Conditions | Blorence Design",
    description: "Read the terms and conditions for using the Blorence Design website.",
    heading: "Terms and Conditions",
    image: logo,
  },
  "/privacy&policy": {
    label: "Privacy Policy",
    title: "Privacy Policy | Blorence Design",
    description: "Read Blorence Design’s published website privacy policy and contact details.",
    heading: "Privacy Policy",
    image: logo,
  },
};

export const legacyRedirects = {
  "/contact-us": "/contact",
  "/our-portfolio": "/portfolio",
  "/work-monkeybun": "/monkeybun",
  "/work-theesha-dresses": "/theeshadresses",
  "/work-dswhipping": "/dswhipping",
  "/work-kaelyncare": "/kaelyncare",
};

const routeLookup = new Map(Object.keys(pages).map((path) => [path.toLowerCase(), path]));
for (const [from, to] of Object.entries(legacyRedirects)) routeLookup.set(from, to);

export function seoForPath(pathname) {
  const normalized = pathname.replace(/\/+$/, "") || "/";
  let decoded = normalized;
  try { decoded = decodeURIComponent(normalized); } catch { /* Invalid URL: noindex. */ }
  const canonicalPath = routeLookup.get(decoded.toLowerCase());
  if (canonicalPath) {
    return { ...pages[canonicalPath], canonicalPath, canonical: siteUrl + canonicalPath, robots: "index,follow" };
  }
  if (decoded.toLowerCase() === "/admin/leads") {
    return { title: "Private Leads | Blorence Design", description: null, robots: "noindex,nofollow" };
  }
  return { title: "Page Not Found | Blorence Design", description: null, robots: "noindex,nofollow" };
}

export function schemaForPage(page) {
  if (!page.canonicalPath) return null;
  const orgID = siteUrl + "/#organization";
  const websiteID = siteUrl + "/#website";
  const graph = [
    {
      "@type": "Organization", "@id": orgID,
      name: brand, url: siteUrl + "/", logo: siteUrl + logo,
      sameAs: [
        "https://www.linkedin.com/company/blorencedesign/",
        "https://www.instagram.com/blorence_design/",
        "https://www.facebook.com/blorencedesigning",
        "https://in.pinterest.com/blorencedesign/",
        "https://www.behance.net/blorencedesign1",
      ],
      contactPoint: { "@type": "ContactPoint", telephone: "+91-90879-18818", contactType: "customer service" },
    },
    { "@type": "WebSite", "@id": websiteID, name: brand, alternateName: "Blorence", url: siteUrl + "/", publisher: { "@id": orgID } },
    {
      "@type": "WebPage", "@id": page.canonical + "#webpage",
      url: page.canonical, name: page.title, description: page.description,
      isPartOf: { "@id": websiteID }, about: { "@id": orgID },
    },
  ];
  if (page.canonicalPath === "/") {
    for (const [slug, name] of [
      ["website", "Website design and development"], ["branding", "Branding"],
      ["motion", "Motion design"], ["social-media", "Social media design"], ["packaging", "Packaging design"],
    ]) {
      graph.push({
        "@type": "Service", "@id": siteUrl + "/#service-" + slug,
        name, serviceType: name, url: siteUrl + "/#service",
        provider: { "@id": orgID }, areaServed: { "@type": "Country", name: "India" },
      });
    }
  } else {
    const paths = ["/", ...(page.parent ? [page.parent] : []), page.canonicalPath];
    graph.push({
      "@type": "BreadcrumbList", "@id": page.canonical + "#breadcrumb",
      itemListElement: paths.map((path, i) => ({
        "@type": "ListItem", position: i + 1, name: pages[path].label, item: siteUrl + path,
      })),
    });
  }
  if (page.service) {
    graph.push({
      "@type": "Service", "@id": page.canonical + "#service",
      name: page.label, serviceType: page.label, description: page.description,
      url: page.canonical, provider: {"@id": orgID},
      areaServed: {"@type": "Country", name: "India"},
      mainEntityOfPage: {"@id": page.canonical + "#webpage"},
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}
