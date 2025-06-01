import { useCallback, useState, useRef, useEffect } from "react";
import Building from "../../entities/Building";
import Floor from "../../entities/Floor";
import { Overlay3D, QuadrantFaces } from "./Overlay";

type BuildingViewerProps = {
  building: Building;
  frameCount?: number;
  quadrantSize?: number;
  tiltAngle?: number;
  getFrameUrl?: (idx: number) => string;
};

const BuildingViewer = ({
  building,
  frameCount = 120,
  quadrantSize = 38,
  getFrameUrl = (idx) => `/frames_new/frame_${idx + 1}.jpg`,
}: BuildingViewerProps) => {
  const {
    rotationY,
    frameIndex,
    isRotating,
    opacity,
    nextFrame,
    prevFrame,
    handleDragStart,
    handleDragMove,
    handleDragEnd,
  } = useCubeRotation(frameCount);

  const intervalRef = useRef<number | null>(null);

  // Mouse hold handlers
  const handleMouseDownButton = useCallback(
    (action: "next" | "prev") => {
      action === "next" ? nextFrame() : prevFrame();
      intervalRef.current = window.setInterval(() => {
        action === "next" ? nextFrame() : prevFrame();
      }, 500);
    },
    [nextFrame, prevFrame]
  );

  const handleMouseUpButton = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Keyboard handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") nextFrame();
      if (e.key === "ArrowLeft") prevFrame();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [nextFrame, prevFrame]);

  return (
    <div
      className="relative flex justify-center items-center h-full w-full rounded-2xl overflow-hidden"
      onMouseDown={handleDragStart}
      onMouseMove={handleDragMove}
      onMouseUp={handleDragEnd}
      onMouseLeave={handleDragEnd}
    >
      {/* Info panel */}
      {/* <div className="absolute top-4 right-4 z-20 bg-black bg-opacity-50 text-white text-sm p-2 rounded">
        Angle: {rotationY.toFixed(2)}°, Frame: {frameIndex}
      </div> */}

      {/* Background image */}
      <div className="absolute w-full h-full overflow-hidden flex items-center justify-center">
        <img
          src={getFrameUrl(frameIndex)}
          alt={`Frame ${frameIndex}`}
          className="absolute w-full mx-auto h-full min-w-[620px] object-contain transform scale-[2] brightness-150"
          draggable={false}
        />
      </div>

      {/* Navigation buttons */}
      {/* <button
        onMouseDown={() => handleMouseDownButton("prev")}
        onMouseUp={handleMouseUpButton}
        onMouseLeave={handleMouseUpButton}
        className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10
                   bg-white bg-opacity-20 hover:bg-opacity-40 text-white font-bold
                   p-3 rounded-full"
      >
        ‹
      </button>
      <button
        onMouseDown={() => handleMouseDownButton("next")}
        onMouseUp={handleMouseUpButton}
        onMouseLeave={handleMouseUpButton}
        className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10
                   bg-white bg-opacity-20 hover:bg-opacity-40 text-white font-bold
                   p-3 rounded-full"
      >
        ›
      </button> */}

      {/* 3D grid overlay with simple opacity transition */}
      <Overlay3D floorList={building.floors} rotateZ={rotationY} />
      {/* {!isRotating && (
        <div
          className="w-full h-full relative"
          style={{
          perspective: "930px",
          perspectiveOrigin: "0% 0px",
          opacity: opacity,
          transition: "opacity 300ms ease-in-out",
          pointerEvents: isRotating ? 'none' : 'auto'
        }}>
          <div
          className="w-full h-full"
            style={{
              transform: `translateY(85px) rotateX(-14deg) rotateY(-${rotationY}deg) rotateX(90deg)`,
              transformStyle: "preserve-3d",
            }}
          >
            {building.floors.map((floor) => (
              <FloorGrid
                key={floor.id}
                floor={floor}
                quadrantSize={5}
              />
            ))}
          </div>
        </div>
      )} */}
    </div>
  );
};

function useCubeRotation(frameCount: number, dragSpeed: number = 0.5) {
  const [rotationY, setRotationY] = useState(0);
  const [isRotating, setIsRotating] = useState(false);
  const [opacity, setOpacity] = useState(0.3);
  const stepAngle = 360 / frameCount;
  const frameIndex = Math.round(rotationY / stepAngle) % frameCount;
  const timeoutRef = useRef<number>();

  const updateRotationState = useCallback(() => {
    if (!isRotating) {
      setIsRotating(true);
      setOpacity(0);
    }
    window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => {
      setIsRotating(false);
      setOpacity(0.3);
    }, 300);
  }, [isRotating]);

  const nextFrame = useCallback(() => {
    setRotationY((r) => (r + stepAngle) % 360);
    updateRotationState();
  }, [stepAngle, updateRotationState]);

  const prevFrame = useCallback(() => {
    setRotationY((r) => (r - stepAngle + 360) % 360);
    updateRotationState();
  }, [stepAngle, updateRotationState]);

  // Drag state
  const [isDragging, setIsDragging] = useState(false);
  const lastXRef = useRef(0);

  const handleDragStart = useCallback(
    (e: React.MouseEvent) => {
      setIsDragging(true);
      lastXRef.current = e.clientX;
      updateRotationState();
    },
    [updateRotationState]
  );

  const handleDragMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - lastXRef.current;
      lastXRef.current = e.clientX;
      setRotationY((r) => (r + deltaX * dragSpeed + 360) % 360);
      updateRotationState();
    },
    [isDragging, dragSpeed, updateRotationState]
  );

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    return () => window.clearTimeout(timeoutRef.current);
  }, []);

  return {
    rotationY,
    frameIndex,
    isRotating,
    opacity,
    nextFrame,
    prevFrame,
    handleDragStart,
    handleDragMove,
    handleDragEnd,
  };
}

interface FloorGridProps {
  floor: Floor;
  quadrantSize: number;
  gradient?: boolean;
}

export enum NeighborState {
  linked = "linked",
  edge = "edge",
  foreign = "foreign",
}

interface NeighborStateList {
  left: NeighborState;
  top: NeighborState;
  right: NeighborState;
  bottom: NeighborState;
}
const widthOfOverlay = 20;
const FloorGrid = ({
  floor,
  quadrantSize,
  gradient = false,
}: FloorGridProps) => {
  const { xGridAxisSize, yGridAxisSize, apartments } = floor;
  const [hoveredApartment, setHoveredApartment] = useState<string | null>(null);

  const totalCells = xGridAxisSize * yGridAxisSize;
  const cellMap = new Map<number, string>();

  apartments.forEach((apartment) => {
    const sortedAptCellAscending = [...apartment.quadrants].sort(
      (a, b) => a - b
    );
    sortedAptCellAscending.forEach((cell) => cellMap.set(cell, apartment.id));
  });
  const getCellNeightborStates = (cell: number): NeighborStateList => {
    return {
      top: getNeighborState(cell, 0, -1),
      right: getNeighborState(cell, 1, 0),
      bottom: getNeighborState(cell, 0, 1),
      left: getNeighborState(cell, -1, 0),
    };
  };
  const getNeighborState = (
    cell: number,
    dx: number,
    dy: number
  ): NeighborState => {
    const row = Math.floor((cell - 1) / xGridAxisSize);
    const col = (cell - 1) % xGridAxisSize;
    const newRow = row + dy;
    const newCol = col + dx;
    if (
      newRow < 0 ||
      newRow >= yGridAxisSize ||
      newCol < 0 ||
      newCol >= xGridAxisSize
    )
      return NeighborState.edge;
    const neighborQ = newRow * xGridAxisSize + newCol + 1;
    return cellMap.get(neighborQ) !== cellMap.get(cell)
      ? NeighborState.foreign
      : NeighborState.linked;
  };

  const gridStyle = {
    gridTemplateColumns: `repeat(${xGridAxisSize}, 1fr)`,
    gridTemplateRows: `repeat(${yGridAxisSize}, 1fr)`,
  };
  return (
    <div
      className="absolute"
      style={{
        width: `${widthOfOverlay}%`,
        // transform: `translateX(-50%) translateY(-50%) translateZ(${
        //   floor.floorIndex * floor.height
        // }px)`,
        // transformOrigin: "center center",
        // transformStyle: "preserve-3d",
      }}
    >
      {/* Faces layer with optional full-floor gradient */}
      <div
        className="grid w-full h-full"
        style={{
          ...gridStyle,
          // transformStyle: "preserve-3d",
        }}
      >
        {Array.from({ length: totalCells }, (_, i) => {
          const cell = i + 1;
          const apartmentId = cellMap.get(cell) || undefined;

          return (
            <div
              key={`face-wrap-${cell}`}
              className="relative aspect-square w-full"
              style={{ transformStyle: "preserve-3d" }}
              onMouseEnter={() => setHoveredApartment(apartmentId || null)}
              onMouseLeave={() => setHoveredApartment(null)}
            >
              <QuadrantFaces
                floorHeight={floor.height}
                aptId={apartmentId!}
                isHovered={apartmentId === hoveredApartment}
                onHover={setHoveredApartment}
                neighborState={getCellNeightborStates(cell)}
              />
            </div>
          );
        })}
      </div>

      {/* Walls layer */}
      {/* <div
        className="grid"
        style={{
          ...gridStyle,
          position: "absolute",
          top: 0,
          left: 0,
          pointerEvents: "auto",
          transformStyle: "preserve-3d",
        }}
      >
        {Array.from({ length: totalCells }, (_, i) => {
          const q = i + 1;
          const aptId = quadrantMap.get(q) || undefined;
          const isFirst = aptId ? firstQuadrantMap.get(aptId) === q : false;

          const neighborStates = {
            top: getNeighborState(q, 0, -1),
            right: getNeighborState(q, 1, 0),
            bottom: getNeighborState(q, 0, 1),
            left: getNeighborState(q, -1, 0),
          };

          return (
            <div
              key={`wall-wrap-${q}`}
              className="relative"
              style={{ transformStyle: "preserve-3d" }}
              onMouseEnter={() => setHoveredApartment(aptId || null)}
              onMouseLeave={() => setHoveredApartment(null)}
            >
              <QuadrantWalls
                isFirst={isFirst}
                size={quadrantSize}
                floorHeight={floor.height}
                aptId={aptId}
                isHovered={aptId === hoveredApartment}
                hoverBgClass="bg-cyan-700"
                onHover={setHoveredApartment}
                neighborState={neighborStates}
              />
            </div>
          );
        })}
      </div> */}
    </div>
  );
};

export default BuildingViewer;
