import { Helmet } from "react-helmet-async";

import Drag from "../Components/drag/Drag";
import Whowe from "../Components/who/Whowe";
import Service from "../Components/service/Service";
import Text from "../Components/text/Text";
import Calltoaction from "../Components/cta/Calltoaction";
import Hero from "../Components/Hero/Hero";

const Home = () => {
  return (
    <div>
      <Helmet>
        <title>Blorence Design | Web Design, Development &amp; Branding</title>
        <meta
          name="description"
          content="Blorence Design is a Chennai-based studio for web design, WordPress, Shopify, UI/UX and branding. We work with businesses across India."
        />
        <link
          rel="canonical"
          href="https://blorencedesign.com/"
        />
        <meta property="og:title" content="Blorence Design | Web Design, Development &amp; Branding" />
        <meta
          property="og:description"
          content="Blorence Design is a Chennai-based studio for web design, WordPress, Shopify, UI/UX and branding. We work with businesses across India."
        />
        <meta
          property="og:image"
          content="https://blorencedesign.com/blorence_logo.png"
        />
        <meta property="og:url" content="https://blorencedesign.com/" />

      </Helmet>

      <Hero />
      <Text />
      <Drag />
      <Service />
      <Whowe />
      <Calltoaction />
    </div>
  );
};

export default Home;
