import Building from "../../entities/Building";
import Floor from "../../entities/Floor";
import { FloorData } from "./Overlay";

/**
 * We no longer use "quadrants" to define each apartment. Instead, each apartment
 * is described by a 2D polygon (outline) in grid‐coordinate space.  When fed into
 * the Overlay3D component (which multiplies each x/y by `cellSize` and then
 * extrudes by `height`), these outlines will produce L-, +-, dented-, or any
 * arbitrary‐shape footprints without interior grid lines.
 *
 * Below, xGridAxisSize = 8 and yGridAxisSize = 10 are still the underlying
 * building grid, but we write each apartment's outline "by hand" as a rectangle
 * corresponding to the same 3×3 splits used previously—just without computing
 * them at runtime.
 *
 * Block sizes (in cells):
 *   xBlockSizes = [3, 3, 2]   →  x ranges:  [0→3), [3→6), [6→8)
 *   yBlockSizes = [4, 3, 3]   →  y ranges:  [0→4), [4→7), [7→10)
 *
 * Apartments A1 through A9 map to those 3×3 blocks—skipping A5, which is the
 * center block row=1, col=1.  Each outline is given in grid‐units; Overlay3D
 * will multiply by `cellSize` when placing them.
 */

const xGridAxisSize = 8;
const yGridAxisSize = 10;
const baseHeight = 0.46;

// Manually‐defined outlines for each apartment (grid‐units).
// A1, A2, A3 belong to blockRow = 0 (y in [0,4))
// A4,   (skip A5), A6 belong to blockRow = 1 (y in [4,7))
// A7, A8, A9 belong to blockRow = 2 (y in [7,10))
//
// x‐intervals: blockCol=0 → x in [0,3);  blockCol=1 → x in [3,6);  blockCol=2 → x in [6,8)
//
// We list each rectangle's four corners in (x,y), in either clockwise or ccw order.
//
// For L-shapes or +-shapes, you could list more than four corners—here each block
// happens to be a simple rectangle, so it's just four points.
const apartmentLastFloor = {
  A1: [
    { x: 0, y: 0 },
    { x: 2.6, y: 0 },
    { x: 2.6, y: 3.7 },
    { x: 0, y: 3.7 },
  ],
  // A2: [
  //   { x: 3, y: 0 },
  //   { x: 6, y: 0 },
  //   { x: 6, y: 4 },
  //   { x: 3, y: 4 },
  // ],
  // A3: [
  //   { x: 6, y: 0 },
  //   { x: 8, y: 0 },
  //   { x: 8, y: 4 },
  //   { x: 6, y: 4 },
  // ],
  // A4: [
  //   { x: 0, y: 4 },
  //   { x: 3, y: 4 },
  //   { x: 3, y: 7 },
  //   { x: 0, y: 7 },
  // ],
  // A5 is the center block—skip it.
};

const apartmentFirstFloor = {
  A1: [
    { x: 0, y: 0 },
    { x: 3, y: 0 },
    { x: 3, y: 4 },
    { x: 0, y: 4 },
  ],
  A2: [
    { x: 3, y: 0 },
    { x: 6, y: 0 },
    { x: 6, y: 4 },
    { x: 3, y: 4 },
  ],
  A3: [
    { x: 6, y: 0 },
    { x: 8, y: 0 },
    { x: 8, y: 4 },
    { x: 6, y: 4 },
  ],
  A4: [
    { x: 0, y: 4 },
    { x: 3, y: 4 },
    { x: 3, y: 7 },
    { x: 0, y: 7 },
  ],
  // A5 is the center block—skip it.
  A6: [
    { x: 6, y: 4 },
    { x: 8, y: 4 },
    { x: 8, y: 7 },
    { x: 6, y: 7 },
  ],
  A7: [
    { x: 0, y: 7 },
    { x: 3, y: 7 },
    { x: 3, y: 10 },
    { x: 0, y: 10 },
  ],
  A8: [
    { x: 3, y: 7 },
    { x: 6, y: 7 },
    { x: 6, y: 10 },
    { x: 3, y: 10 },
  ],
  A9: [
    { x: 6, y: 7 },
    { x: 8, y: 7 },
    { x: 8, y: 10 },
    { x: 6, y: 10 },
  ],
};

const apartmentFootprints = {
  A1: [
    { x: 0, y: 0 },
    { x: 3, y: 0 },
    { x: 3, y: 4 },
    { x: 0, y: 4 },
  ],
  A2: [
    { x: 3, y: 0 },
    { x: 6, y: 0 },
    { x: 6, y: 4 },
    { x: 3, y: 4 },
  ],
  A3: [
    { x: 6, y: 0 },
    { x: 8, y: 0 },
    { x: 8, y: 4 },
    { x: 6, y: 4 },
  ],
  A4: [
    { x: 0, y: 4 },
    { x: 3, y: 4 },
    { x: 3, y: 7 },
    { x: 0, y: 7 },
  ],
  // A5 is the center block—skip it.
  A6: [
    { x: 6, y: 4 },
    { x: 8, y: 4 },
    { x: 8, y: 7 },
    { x: 6, y: 7 },
  ],
  A7: [
    { x: 0, y: 7 },
    { x: 3, y: 7 },
    { x: 3, y: 10 },
    { x: 0, y: 10 },
  ],
  A8: [
    { x: 3, y: 7 },
    { x: 6, y: 7 },
    { x: 6, y: 10 },
    { x: 3, y: 10 },
  ],
  A9: [
    { x: 6, y: 7 },
    { x: 8, y: 7 },
    { x: 8, y: 10 },
    { x: 6, y: 10 },
  ],
};

const apartmentBuilding: Building = {
  id: "ApartmentBuilding",
  name: "Apartment Building",
  floors: Array.from({ length: 6 }, (_, idx) => {
    const floorIndex = idx;
    // First floor is slightly taller:
    let floorHeight = idx === 0 ? baseHeight * 1.6 : baseHeight;
    if (idx === 5) { 
      floorHeight = baseHeight * 1.20; 
    }

    // Convert our footprint dictionary into an array of Floor.apartments,
    // each with id + outline.  No "quadrants" any more.
    let floorApartments = Object.entries(apartmentFootprints).map(
      ([id, outline]) => ({
        id,
        outline, // The component will scale each (x, y) by cellSize
      })
    );

    // Override apartments for specific floors
    if (idx === 0) {
      floorApartments = Object.entries(apartmentFirstFloor).map(
        ([id, outline]) => ({
          id,
          outline,
        })
      );
    }
    
    if (idx === 5) {
      floorApartments = Object.entries(apartmentLastFloor).map(
        ([id, outline]) => ({
          id,
          outline,
        })
      );
    }

    return {
      id: `Floor${floorIndex + 1}`,
      floorIndex,
      // We keep the grid‐size on the Floor object even though it's unused downstream:
      xGridAxisSize,
      yGridAxisSize,
      height: floorHeight,
      // Swap out the old quadrants‐based array for our new outline‐based one:
      apartments: floorApartments,
    } as FloorData;
  }),
};

export default apartmentBuilding;