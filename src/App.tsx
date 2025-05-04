import { HeroSection } from "./components/HeroSection/HeroSection";
import { ShowcaseSection } from "./components/ShowcaseSection/ShowcaseSection";
import { FeatureListSection } from "./components/FeatureListSection/FeatureListSection";
import { StatListSection } from "./components/StatListSection/StatListSection";
import { Footer } from "./components/Core/Footer";
import { NavBar } from "./components/Core/NavBar";
import CubeViewer from "./components/ModelViewer/CubeViewer";

function App(): JSX.Element {
  const logo = (
    <span className="text-white font-extralight">
      True<span className="text-cyan-400 font-normal">Vision</span>
    </span>
  );
  return (
    <div className="bg-black text-white">
      <CubeViewer
        sides={[1, 2, 3, 4, 5, 6]}
        initialActiveSide={6}
        sensitivity={0.1}
        speed={2}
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
