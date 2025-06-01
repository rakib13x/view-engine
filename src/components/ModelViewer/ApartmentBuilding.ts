import Building from "../../entities/Building";
import Floor from "../../entities/Floor";

const height = 0.5;
const xGridAxisSize = 8;
const yGridAxisSize = 10;

// Helper: generate an array [1, 2, 3, …, totalCells]
const totalCells = xGridAxisSize * yGridAxisSize;
const allQuadrants = Array.from({ length: totalCells }, (_, i) => i + 1);

const floor1: Floor = {
  id: "Floor1",
  floorIndex: 0,
  xGridAxisSize,
  yGridAxisSize,
  height: height * 1.35,
  apartments: [
    {
      id: "A1",
      quadrants: allQuadrants,
    },
  ],
};

const floor2: Floor = {
  id: "Floor2",
  floorIndex: 1,
  xGridAxisSize,
  yGridAxisSize,
  height,
  apartments: [
    {
      id: "A1",
      quadrants: allQuadrants,
    },
  ],
};

const floor3: Floor = {
  id: "Floor3",
  floorIndex: 2,
  xGridAxisSize,
  yGridAxisSize,
  height,
  apartments: [
    {
      id: "A1",
      quadrants: allQuadrants,
    },
  ],
};

const floor4: Floor = {
  id: "Floor4",
  floorIndex: 3,
  xGridAxisSize,
  yGridAxisSize,
  height,
  apartments: [
    {
      id: "A1",
      quadrants: allQuadrants,
    },
  ],
};

const floor5: Floor = {
  id: "Floor5",
  floorIndex: 4,
  xGridAxisSize,
  yGridAxisSize,
  height,
  apartments: [
    {
      id: "A1",
      quadrants: allQuadrants,
    },
  ],
};

const floor6: Floor = {
  id: "Floor6",
  floorIndex: 5,
  xGridAxisSize,
  yGridAxisSize,
  height,
  apartments: [
    {
      id: "A1",
      quadrants: allQuadrants,
    },
  ],
};

const apartmentBuilding: Building = {
  id: "ApartmentBuilding",
  name: "Apartment Building",
  floors: [floor1, floor2, floor3, floor4, floor5, floor6],
};

export default apartmentBuilding;
