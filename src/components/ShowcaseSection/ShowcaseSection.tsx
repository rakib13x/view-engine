import { SectionHeader } from "../Core/SectionHeader";
import apartmentBuilding from "../ModelViewer/ApartmentBuilding";
import ApartmentList from "../ModelViewer/AppartmentList";
import BuildingViewer from "../ModelViewer/BuildingViewer";
import ModelViewer from "../ModelViewer/ModelViewer";

export function ShowcaseSection(): JSX.Element {
  return (
    <section className="section-padding bg-gray-50 text-black py-16">
      <SectionHeader
        eyebrow="Development companies trusted solution"
        title="Explore how our solution works"
      />
      <div className="my-20"></div>
      <div className="bg-gray-200 rounded-3xl p-2">
        <div className="flex flex-col lg:flex-row gap-2">
          {/* Left: 3D Model Viewer */}
          <div className="lg:basis-2/3 aspect-[4/3]">
            <BuildingViewer building={apartmentBuilding} />
          </div>

          {/* Right: Apartment Map & List */}
          <div className="lg:basis-1/3">
            <ApartmentList />
          </div>
        </div>
      </div>
    </section>
  );
}
