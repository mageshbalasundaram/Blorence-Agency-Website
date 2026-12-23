
import Drag from "../Components/drag/Drag";
import Whowe from "../Components/who/Whowe";
import Service from "../Components/service/Service";
import Text from "../Components/text/Text";
import Calltoaction from "../Components/cta/Calltoaction";
import Hero from "../Components/Hero/Hero";

const Home = () => {
  return (
    <div>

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
