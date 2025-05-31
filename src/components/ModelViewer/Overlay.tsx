import { useState, useMemo, useRef, useLayoutEffect } from "react";
import Floor from "../../entities/Floor";
import { NeighborState } from "./BuildingViewer";
import { QuadrantFaces, QuadrantWalls } from "./FloorGrid";

interface OverlayProps {
  floorList: Floor[];
}

const OVERLAY_WIDTH_PERCENT = 80;
const OVERLAY_MIN_WIDTH_PIXEL = 300;

export const Overlay3D: React.FC<OverlayProps> = ({ floorList }) => (
  <div className="absolute w-full h-full overflow-hidden">
    <div
      className="relative w-full h-full flex justify-center items-center"
      style={{
        transform: "rotateX(70deg) rotateZ(-135deg)",
        transformStyle: "preserve-3d",
      }}
    >
      {floorList.map((floor) => (
        <FloorGrid key={floor.id} floor={floor} />
      ))}
    </div>
  </div>
);

interface FloorGridProps {
  floor: Floor;
}

export const FloorGrid: React.FC<FloorGridProps> = ({ floor }) => {
  const [hoveredAptId, setHoveredAptId] = useState<string | null>(null);
  const { xGridAxisSize, yGridAxisSize, apartments } = floor;
  const totalCells = xGridAxisSize * yGridAxisSize;
  const firstCellRef = useRef<HTMLDivElement>(null);
  const [cellWidth, setCellWidth] = useState<number>(0);

  useLayoutEffect(() => {
    function updateCellWidth() {
      if (firstCellRef.current) {
        const rect = firstCellRef.current.getBoundingClientRect();
        console.log(rect.width);
        setCellWidth(rect.width);
      }
    }

    updateCellWidth(); // Initial measurement

    window.addEventListener("resize", updateCellWidth);
    return () => window.removeEventListener("resize", updateCellWidth);
  }, []);

  // Map each cell to its owning apartment ID
  const cellOwnerMap = useMemo(() => {
    const map = new Map<number, string>();
    apartments.forEach(({ id, quadrants }) => {
      quadrants.forEach((quadrant) => {
        map.set(quadrant, id);
      });
    });
    return map;
  }, [apartments]);

  // Determine the relationship between a cell and its neighbor
  function computeNeighborState(
    cellIndex: number,
    dx: number,
    dy: number
  ): NeighborState {
    const row = Math.floor((cellIndex - 1) / xGridAxisSize);
    const col = (cellIndex - 1) % xGridAxisSize;
    const neighborRow = row + dy;
    const neighborCol = col + dx;

    const isOutOfBounds =
      neighborRow < 0 ||
      neighborRow >= yGridAxisSize ||
      neighborCol < 0 ||
      neighborCol >= xGridAxisSize;
    if (isOutOfBounds) return NeighborState.edge;

    // 2) Compute the neighbor’s flat index and look up its owner
    const neighborIndex = neighborRow * xGridAxisSize + neighborCol + 1;
    const neighborOwner = cellOwnerMap.get(neighborIndex);

    // 3) If the neighbor index exists in bounds but has no apartment → treat as edge
    if (!neighborOwner) {
      return NeighborState.edge;
    }

    // 4) Otherwise compare to this cell’s owner:
    const owner = cellOwnerMap.get(cellIndex);
    return owner === neighborOwner
      ? NeighborState.linked
      : NeighborState.foreign;
  }

  // Generate neighbor states for all four directions
  function getNeighborStates(cellIndex: number) {
    return {
      top: computeNeighborState(cellIndex, 0, -1),
      right: computeNeighborState(cellIndex, 1, 0),
      bottom: computeNeighborState(cellIndex, 0, 1),
      left: computeNeighborState(cellIndex, -1, 0),
    };
  }

  const gridStyles: React.CSSProperties = {
    gridTemplateColumns: `repeat(${xGridAxisSize}, 1fr)`,
    gridTemplateRows: `repeat(${yGridAxisSize}, 1fr)`,
    transformStyle: "preserve-3d",
  };

  return (
    <div
      className="absolute w-full flex justify-center items-center"
      style={{
        width: `${OVERLAY_WIDTH_PERCENT}%`,
        minWidth: `${OVERLAY_MIN_WIDTH_PIXEL}px`,
        transform: `translateZ(${
          floor.floorIndex * cellWidth * floor.height
        }px)`,
        transformStyle: "preserve-3d",
      }}
    >
      <div className="grid relative w-full h-full" style={gridStyles}>
        {Array.from({ length: totalCells }, (_, i) => {
          const cellIndex = i + 1;
          const apartmentId = cellOwnerMap.get(cellIndex) ?? null;
          const isHovered =
            apartmentId !== null && apartmentId === hoveredAptId;
          const neighbors = getNeighborStates(cellIndex);

            return (
                       <div
                         key={cellIndex}
                         className="relative w-full h-full"
                         ref={cellIndex === 1 ? firstCellRef : undefined}
                         style={{
                           transformStyle: "preserve-3d",
                         }}
                       >
                         {apartmentId && (
                           <>
                             {/* 1) Quadrant Faces */}
                             <QuadrantFaces
                               floorHeight={cellWidth * floor.height}
                               aptId={apartmentId}
                               isHovered={isHovered}
                               hoverBgClass="bg-cyan-700"
                               onHover={setHoveredAptId}
                               neighborState={neighbors}
                             />
            
                             {/* 2) Quadrant Walls (rendered on the same parent, positioned absolutely) */}
                             <QuadrantWalls
                               floorHeight={cellWidth * floor.height}
                               aptId={apartmentId}
                               isHovered={isHovered}
                               hoverBgClass="bg-cyan-700"
                               onHover={setHoveredAptId}
                               neighborState={neighbors}
                             />
                           </>
                         )}
                       </div>
                     );
        })}
      </div>
    </div>
  );
};
