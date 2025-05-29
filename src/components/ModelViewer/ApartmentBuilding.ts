import Building from "../../entities/Building";
import Floor from "../../entities/Floor";


const height = 30;
const xGridAxisSize = 13;
const yGridAxisSize = 23;

const floor1: Floor = {
  id: "Floor1",
  floorIndex: 0,
  xGridAxisSize: xGridAxisSize,
  yGridAxisSize: yGridAxisSize,
  height: height,
  apartments: [
    {
      id: "A1",
      quadrants: [
        1, 2, 3, 4, 5, 11, 12, 13, 14, 15, 21, 22, 23, 24, 25, 31, 32, 33, 34,
        35, 41, 42, 43, 44, 45, 51, 52, 53, 54, 55, 61, 62, 63, 64, 65,
      ],
    },
    {
      id: "A2",
      quadrants: [
        101, 102, 103, 104, 105, 111, 112, 113, 114, 115, 121, 122, 123, 124,
        125, 131, 132, 133, 134, 135, 141, 142, 143, 144, 145, 151, 152, 153,
        154, 155,
      ],
    },
  ],
};

const floor2: Floor = {
  id: "Floor2",
  floorIndex: 1,
  xGridAxisSize: xGridAxisSize,
  yGridAxisSize: yGridAxisSize,
  height: height,
  apartments: [
    {
      id: "A1", // Left section (columns 1-5)
      quadrants: [
        1, 2, 3, 4, 5, 11, 12, 13, 14, 15, 21, 22, 23, 24, 25, 31, 32, 33, 34,
        35, 41, 42, 43, 44, 45, 51, 52, 53, 54, 55, 61, 62, 63, 64, 65,
      ],
    },
    {
      id: "A3", // Middle section (columns 6-10)
      quadrants: [
        6, 7, 8, 9, 10, 16, 17, 18, 19, 20, 26, 27, 28, 29, 30, 36, 37, 38, 39,
        40, 46, 47, 48, 49, 50, 56, 57, 58, 59, 60, 66, 67, 68, 69, 70,
      ],
    },
    {
      id: "A2", // Far right section (columns 81-85 pattern)
      quadrants: [
        81, 82, 83, 84, 85, 91, 92, 93, 94, 95, 101, 102, 103, 104, 105, 111,
        112, 113, 114, 115, 121, 122, 123, 124, 125, 131, 132, 133, 134, 135,
        141, 142, 143, 144, 145, 151, 152, 153, 154, 155,
      ],
    },
    {
      id: "A4", // New right-center section (columns 86-90 pattern)
      quadrants: [
        86, 87, 88, 89, 90, 96, 97, 98, 99, 100, 106, 107, 108, 109, 110, 116,
        117, 118, 119, 120, 126, 127, 128, 129, 130, 136, 137, 138, 139, 140,
        146, 147, 148, 149, 150, 156, 157, 158, 159, 160,
      ],
    },
  ],
};

const floor3: Floor = {
  id: "Floor3",
  floorIndex: 2,
  xGridAxisSize: xGridAxisSize,
  yGridAxisSize: yGridAxisSize,
  height: height,
  apartments: [
    {
      id: "A1", // Left section (columns 1-5)
      quadrants: [
        1, 2, 3, 4, 5, 11, 12, 13, 14, 15, 21, 22, 23, 24, 25, 31, 32, 33, 34,
        35, 41, 42, 43, 44, 45, 51, 52, 53, 54, 55, 61, 62, 63, 64, 65,
      ],
    },
    {
      id: "A3", // Middle section (columns 6-10)
      quadrants: [
        6, 7, 8, 9, 10, 16, 17, 18, 19, 20, 26, 27, 28, 29, 30, 36, 37, 38, 39,
        40, 46, 47, 48, 49, 50, 56, 57, 58, 59, 60, 66, 67, 68, 69, 70,
      ],
    },
    {
      id: "A2", // Far right section (columns 81-85 pattern)
      quadrants: [
        81, 82, 83, 84, 85, 91, 92, 93, 94, 95, 101, 102, 103, 104, 105, 111,
        112, 113, 114, 115, 121, 122, 123, 124, 125, 131, 132, 133, 134, 135,
        141, 142, 143, 144, 145, 151, 152, 153, 154, 155,
      ],
    },
    {
      id: "A4", // New right-center section (columns 86-90 pattern)
      quadrants: [
        86, 87, 88, 89, 90, 96, 97, 98, 99, 100, 106, 107, 108, 109, 110, 116,
        117, 118, 119, 120, 126, 127, 128, 129, 130, 136, 137, 138, 139, 140,
        146, 147, 148, 149, 150, 156, 157, 158, 159, 160,
      ],
    },
  ],
};

const floor4: Floor = {
  id: "Floor4",
  floorIndex: 3,
  xGridAxisSize: xGridAxisSize,
  yGridAxisSize: yGridAxisSize,
  height: height,
  apartments: [
    {
      id: "A1", // Left section (columns 1-5)
      quadrants: [
        1, 2, 3, 4, 5, 11, 12, 13, 14, 15, 21, 22, 23, 24, 25, 31, 32, 33, 34,
        35, 41, 42, 43, 44, 45, 51, 52, 53, 54, 55, 61, 62, 63, 64, 65,
      ],
    },
    {
      id: "A3", // Middle section (columns 6-10)
      quadrants: [
        6, 7, 8, 9, 10, 16, 17, 18, 19, 20, 26, 27, 28, 29, 30, 36, 37, 38, 39,
        40, 46, 47, 48, 49, 50, 56, 57, 58, 59, 60, 66, 67, 68, 69, 70,
      ],
    },
    {
      id: "A2", // Far right section (columns 81-85 pattern)
      quadrants: [
        81, 82, 83, 84, 85, 91, 92, 93, 94, 95, 101, 102, 103, 104, 105, 111,
        112, 113, 114, 115, 121, 122, 123, 124, 125, 131, 132, 133, 134, 135,
        141, 142, 143, 144, 145, 151, 152, 153, 154, 155,
      ],
    },
    {
      id: "A4", // New right-center section (columns 86-90 pattern)
      quadrants: [
        86, 87, 88, 89, 90, 96, 97, 98, 99, 100, 106, 107, 108, 109, 110, 116,
        117, 118, 119, 120, 126, 127, 128, 129, 130, 136, 137, 138, 139, 140,
        146, 147, 148, 149, 150, 156, 157, 158, 159, 160,
      ],
    },
  ],
};

const floor5: Floor = {
  id: "Floor5",
  floorIndex: 4,
  xGridAxisSize: xGridAxisSize,
  yGridAxisSize: yGridAxisSize,
  height: height,
  apartments: [
    {
      id: "A1", // Left section (columns 1-5)
      quadrants: [
        1, 2, 3, 4, 5, 11, 12, 13, 14, 15, 21, 22, 23, 24, 25, 31, 32, 33, 34,
        35, 41, 42, 43, 44, 45, 51, 52, 53, 54, 55, 61, 62, 63, 64, 65,
      ],
    },
    {
      id: "A3", // Middle section (columns 6-10)
      quadrants: [
        6, 7, 8, 9, 10, 16, 17, 18, 19, 20, 26, 27, 28, 29, 30, 36, 37, 38, 39,
        40, 46, 47, 48, 49, 50, 56, 57, 58, 59, 60, 66, 67, 68, 69, 70,
      ],
    },
    {
      id: "A2", // Far right section (columns 81-85 pattern)
      quadrants: [
        81, 82, 83, 84, 85, 91, 92, 93, 94, 95, 101, 102, 103, 104, 105, 111,
        112, 113, 114, 115, 121, 122, 123, 124, 125, 131, 132, 133, 134, 135,
        141, 142, 143, 144, 145, 151, 152, 153, 154, 155,
      ],
    },
    {
      id: "A4", // New right-center section (columns 86-90 pattern)
      quadrants: [
        86, 87, 88, 89, 90, 96, 97, 98, 99, 100, 106, 107, 108, 109, 110, 116,
        117, 118, 119, 120, 126, 127, 128, 129, 130, 136, 137, 138, 139, 140,
        146, 147, 148, 149, 150, 156, 157, 158, 159, 160,
      ],
    },
  ],
};

console.log(floor1, floor2, floor3, floor4, floor5);
const apartmentBuilding: Building = {
  id: "ApartmentBuilding",
  name: "Apartment Building",
  floors: [floor1, floor2, floor3, floor4, floor5],
};

export default apartmentBuilding;
