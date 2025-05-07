import { HeroSection } from "./components/HeroSection/HeroSection";
import { ShowcaseSection } from "./components/ShowcaseSection/ShowcaseSection";
import { FeatureListSection } from "./components/FeatureListSection/FeatureListSection";
import { StatListSection } from "./components/StatListSection/StatListSection";
import { Footer } from "./components/Core/Footer";
import { NavBar } from "./components/Core/NavBar";
import FloorViewer, { Floor } from "./components/ModelViewer/CubeViewer";

const sampleFloor: Floor = {
  id: 'Floor1',
  xGridAxisSize: 4,
  yGridAxisSize: 3,
  apartments: [
    { id: 'A1', xStart: 1, xEnd: 3, yStart: 1, yEnd: 2 },
    { id: 'A2', xStart: 3, xEnd: 5, yStart: 1, yEnd: 2 },
    // …
  ]
};



function App(): JSX.Element {
  const logo = (
    <span className="text-white font-extralight">
      True<span className="text-cyan-400 font-normal">Vision</span>
    </span>
  );
  return (
    <div className="bg-black text-white">
      <FloorViewer floor={sampleFloor}/>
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
