import MapFilterList from "./MapFilterList";
import { initialUnits, UnitList } from "./UnitList";

export function ApartmentList(): JSX.Element {
  return (
    <div className="bg-[#ffffffa1] rounded-2xl w-full p-4 space-y-4 h-full">
      <div className="flex flex-col w-full items-start">
        <h3 className="text-xl font-light tracking-wide">Complex Name</h3>
        <div className="my-2"></div>
        <div className="flex flex-row justify-between w-full h-full items-center">
          <p className="text-black text-sm">
            {initialUnits.length} <span className="font-extralight">Units</span>
          </p>
          <MapFilterList />
        </div>
      </div>
      <div className="flex flex-row-reverse lg:flex-row gap-4">
        <UnitList />
      </div>
    </div>
  );
}

export default ApartmentList;
