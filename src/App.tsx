import BuildingViewer from "./components/ModelViewer/BuildingViewer";
import apartmentBuilding from "./components/ModelViewer/ApartmentBuilding";
function App(): JSX.Element {
  // const logo = (
  //   <span className="text-white font-extralight tracking-wider">
  //     Clean<span className="text-cyan-400 font-normal">View</span>
  //   </span>
  // );
  return (
    <div className="bg-black text-white">
      <BuildingViewer building={apartmentBuilding}/>
    </div>
  );
}

export default App;
