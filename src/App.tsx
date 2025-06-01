import BuildingViewer from "./components/ModelViewer/BuildingViewer";
import apartmentBuilding from "./components/ModelViewer/ApartmentBuilding";
import { HeroSection } from "./components/HeroSection/HeroSection";
import { NavBar } from "./components/Core/NavBar";
import { ShowcaseSection } from "./components/ShowcaseSection/ShowcaseSection";
import { StatListSection } from "./components/StatListSection/StatListSection";
import { FeatureListSection } from "./components/FeatureListSection/FeatureListSection";
import { Footer } from "./components/Core/Footer";
function App(): JSX.Element {
  const logo = (
    <span className="text-black font-extralight tracking-wider">
      View<span className="text-cyan-500 pl-1 font-semibold">Engine</span>
    </span>
  );
  return (
    <div className="bg-black text-white">
      <NavBar
        logo={logo}
        links={[
          <a
            key="features"
            href="#features"
            className="hover:text-cyan-400 transition"
          >
            Features
          </a>,
          <a
            key="pricing"
            href="#pricing"
            className="hover:text-cyan-400 transition"
          >
            Pricing
          </a>,
          <a
            key="contact"
            href="#contact"
            className="hover:text-cyan-400 transition"
          >
            Contact
          </a>,
        ]}
      />

      <HeroSection />
      <ShowcaseSection />
      <BuildingViewer building={apartmentBuilding} />
      <FeatureListSection />
      <StatListSection />
      <Footer />
    </div>
  );
}

export default App;
