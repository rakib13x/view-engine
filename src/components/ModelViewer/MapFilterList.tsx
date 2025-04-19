import { ChevronDownIcon, SlidersHorizontalIcon } from "lucide-react";

export function MapFilters(): JSX.Element {
  return (
    <div className="flex space-x-2 items-center">
      {/* Filters Button */}
      <button className="flex items-center justify-center space-x-1 px-3 py-1.5 bg-on-surface-container rounded-full text-sm">
        <SlidersHorizontalIcon size={15} strokeWidth={2}/>
        <div className="-mt-0.5">Filters</div>
      </button>

      {/* Select Dropdown */}
      <button className="flex items-center justify-center space-x-1 px-3 py-1.5 bg-on-surface-container rounded-full text-sm">
        <select className="-mt-0.5 bg-transparent appearance-none">
          <option>Available</option>
          <option>Sold</option>
        </select>
        <ChevronDownIcon size={15} strokeWidth={2}/>
      </button>
    </div>
  );
}

export default MapFilters;
