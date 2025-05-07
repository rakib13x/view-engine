import { HeroSection } from "./components/HeroSection/HeroSection";
import { ShowcaseSection } from "./components/ShowcaseSection/ShowcaseSection";
import { FeatureListSection } from "./components/FeatureListSection/FeatureListSection";
import { StatListSection } from "./components/StatListSection/StatListSection";
import { Footer } from "./components/Core/Footer";
import { NavBar } from "./components/Core/NavBar";
import FloorViewer, { Floor } from "./components/ModelViewer/CubeViewer";

const sampleFloor: Floor = {
  id: "Floor1",
  xGridAxisSize: 4,
  yGridAxisSize: 4,
  apartments: [
    { id: "L1", quadrants: [1, 2, 6] },       // L-shape
    { id: "L2", quadrants: [3, 4, 7] },     // 2x2 block
    { id: "L3", quadrants: [10, 13, 14] },     // 2x2 block
    { id: "L4", quadrants: [11, 15, 16] },     // 2x2 block
    { id: "A1", quadrants: [5, 9] },       // L-shape
    { id: "A2", quadrants: [8, 12] },       // L-shape
  ],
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
