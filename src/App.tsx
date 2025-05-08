import { HeroSection } from "./components/HeroSection/HeroSection";
import { ShowcaseSection } from "./components/ShowcaseSection/ShowcaseSection";
import { FeatureListSection } from "./components/FeatureListSection/FeatureListSection";
import { StatListSection } from "./components/StatListSection/StatListSection";
import { Footer } from "./components/Core/Footer";
import { NavBar } from "./components/Core/NavBar";
import FloorViewer, { Floor } from "./components/ModelViewer/CubeViewer";

const complexFloor: Floor = {
  id: "Floor2",
  xGridAxisSize: 6,
  yGridAxisSize: 6,
  apartments: [
    { id: "T1", quadrants: [1, 2, 3, 8] },             // T-shape
    { id: "L1", quadrants: [7, 13, 14] },              // L-shape
    { id: "R1", quadrants: [4, 5, 6, 10, 11, 12] },     // 2x3 rectangle
    { id: "L2", quadrants: [19, 20, 26] },             // L-shape
    { id: "Z1", quadrants: [15, 16, 21, 22] },         // 2x2 block
    { id: "T2", quadrants: [23, 24, 25, 18] },         // T-shape
    { id: "I1", quadrants: [27, 33] },                 // 1x2 vertical
    { id: "I2", quadrants: [28, 29] },                 // 1x2 horizontal
    { id: "S1", quadrants: [31, 32, 37, 38] },         // 2x2 block
    { id: "U1", quadrants: [34, 35, 36, 40] },         // U-shaped layout
    { id: "L3", quadrants: [41, 42, 48] },             // L-shape
    { id: "T3", quadrants: [43, 44, 45, 39] },         // T-shape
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
      <FloorViewer floors={[complexFloor, complexFloor, complexFloor, complexFloor, complexFloor]}/>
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
