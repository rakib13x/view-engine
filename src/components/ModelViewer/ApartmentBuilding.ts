import Building from "../../entities/Building";
import Floor from "../../entities/Floor";

const floor1: Floor = {
  id: "Floor1",
  floorIndex: 0,
  xGridAxisSize: 6,
  yGridAxisSize: 6,
  height: 40,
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

// const floor2: Floor = {
//   id: "Floor2",
//   floorIndex: 1,
//   xGridAxisSize: 6,
//   yGridAxisSize: 6,
//   height: 40,
//   apartments: [
//     { id: "T1", quadrants: [1, 2, 3, 8] },             // T-shape
//     { id: "L1", quadrants: [7, 13, 14] },              // L-shape
//     { id: "R1", quadrants: [4, 5, 6, 10, 11, 12] },     // 2x3 rectangle
//     { id: "L2", quadrants: [19, 20, 26] },             // L-shape
//     { id: "Z1", quadrants: [15, 16, 21, 22] },         // 2x2 block
//     { id: "T2", quadrants: [23, 24, 25, 18] },         // T-shape
//     { id: "I1", quadrants: [27, 33] },                 // 1x2 vertical
//     { id: "I2", quadrants: [28, 29] },                 // 1x2 horizontal
//     { id: "S1", quadrants: [31, 32, 37, 38] },         // 2x2 block
//     { id: "U1", quadrants: [34, 35, 36, 40] },         // U-shaped layout
//     { id: "L3", quadrants: [41, 42, 48] },             // L-shape
//     { id: "T3", quadrants: [43, 44, 45, 39] },         // T-shape
//   ],
// };

// const floor3: Floor = {
//   id: "Floor3",
//   floorIndex: 2,
//   xGridAxisSize: 6,
//   yGridAxisSize: 6,
//   height: 40,
//   apartments: [
//     { id: "T1", quadrants: [1, 2, 3, 8] },             // T-shape
//     { id: "L1", quadrants: [7, 13, 14] },              // L-shape
//     { id: "R1", quadrants: [4, 5, 6, 10, 11, 12] },     // 2x3 rectangle
//     { id: "L2", quadrants: [19, 20, 26] },             // L-shape
//     { id: "Z1", quadrants: [15, 16, 21, 22] },         // 2x2 block
//     { id: "T2", quadrants: [23, 24, 25, 18] },         // T-shape
//     { id: "I1", quadrants: [27, 33] },                 // 1x2 vertical
//     { id: "I2", quadrants: [28, 29] },                 // 1x2 horizontal
//     { id: "S1", quadrants: [31, 32, 37, 38] },         // 2x2 block
//     { id: "U1", quadrants: [34, 35, 36, 40] },         // U-shaped layout
//     { id: "L3", quadrants: [41, 42, 48] },             // L-shape
//     { id: "T3", quadrants: [43, 44, 45, 39] },         // T-shape
//   ],
// };

// const floor4: Floor = {
//   id: "Floor4",
//   floorIndex: 3,
//   xGridAxisSize: 6,
//   yGridAxisSize: 6,
//   height: 40,
//   apartments: [
//     { id: "T1", quadrants: [1, 2, 3, 8] },             // T-shape
//     { id: "L1", quadrants: [7, 13, 14] },              // L-shape
//     { id: "R1", quadrants: [4, 5, 6, 10, 11, 12] },     // 2x3 rectangle
//     { id: "L2", quadrants: [19, 20, 26] },             // L-shape
//     { id: "Z1", quadrants: [15, 16, 21, 22] },         // 2x2 block
//     { id: "T2", quadrants: [23, 24, 25, 18] },         // T-shape
//     { id: "I1", quadrants: [27, 33] },                 // 1x2 vertical
//     { id: "I2", quadrants: [28, 29] },                 // 1x2 horizontal
//     { id: "S1", quadrants: [31, 32, 37, 38] },         // 2x2 block
//     { id: "U1", quadrants: [34, 35, 36, 40] },         // U-shaped layout
//     { id: "L3", quadrants: [41, 42, 48] },             // L-shape
//     { id: "T3", quadrants: [43, 44, 45, 39] },         // T-shape
//   ],
// };

// const floor5: Floor = {
//   id: "Floor5",
//   floorIndex: 4,
//   xGridAxisSize: 6,
//   yGridAxisSize: 6,
//   height: 40,
//   apartments: [
//     { id: "T1", quadrants: [1, 2, 3, 8] },             // T-shape
//     { id: "L1", quadrants: [7, 13, 14] },              // L-shape
//     { id: "R1", quadrants: [4, 5, 6, 10, 11, 12] },     // 2x3 rectangle
//     { id: "L2", quadrants: [19, 20, 26] },             // L-shape
//     { id: "Z1", quadrants: [15, 16, 21, 22] },         // 2x2 block
//     { id: "T2", quadrants: [23, 24, 25, 18] },         // T-shape
//     { id: "I1", quadrants: [27, 33] },                 // 1x2 vertical
//     { id: "I2", quadrants: [28, 29] },                 // 1x2 horizontal
//     { id: "S1", quadrants: [31, 32, 37, 38] },         // 2x2 block
//     { id: "U1", quadrants: [34, 35, 36, 40] },         // U-shaped layout
//     { id: "L3", quadrants: [41, 42, 48] },             // L-shape
//     { id: "T3", quadrants: [43, 44, 45, 39] },         // T-shape
//   ],
// };

const apartmentBuilding: Building = {
    id: "ApartmentBuilding",
    name: "Apartment Building",
    floors: [floor1],
}

export default apartmentBuilding;