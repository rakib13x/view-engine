import { HeroSection } from "./components/HeroSection/HeroSection";
import { ShowcaseSection } from "./components/ShowcaseSection/ShowcaseSection";
import { FeatureListSection } from "./components/FeatureListSection/FeatureListSection";
import { StatListSection } from "./components/StatListSection/StatListSection";
import { Footer } from "./components/Core/Footer";
import { NavBar } from "./components/Core/NavBar";
import BuildingViewer from "./components/ModelViewer/BuildingViewer";
import apartmentBuilding from "./components/ModelViewer/ApartmentBuilding";

function App(): JSX.Element {
  const logo = (
    <span className="text-white font-extralight">
      True<span className="text-cyan-400 font-normal">Vision</span>
    </span>
  );
  return (
    <div className="bg-black text-white">
      <BuildingViewer
        building={apartmentBuilding}
        quadrantSize={80}
      />
      <NavBar logo={logo} links={[]} />
      <HeroSection />
      <ShowcaseSection />
      <FeatureListSection />
      <StatListSection />
      <Footer />
    </div>
  );
}

export default App;
