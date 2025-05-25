import { useCallback, useState, useRef, useEffect } from "react";
import Building from "../../entities/Building";
import { QuadrantFaces, QuadrantWalls } from "./FloorGrid";
import Floor from "../../entities/Floor";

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
  getFrameUrl = (idx) => `/3d_frames/f_${idx}.jpg`,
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
      className="flex justify-center items-center h-screen w-full bg-black"
      onMouseDown={handleDragStart}
      onMouseMove={handleDragMove}
      onMouseUp={handleDragEnd}
      onMouseLeave={handleDragEnd}
    >
      {/* Overlay gradient */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          zIndex: 30,
          background: `radial-gradient(
          circle at center,
          rgba(0,0,0,0) 40%,
          rgba(0,0,0,0.5) 100%
        )`,
        }}
      />

      {/* Info panel */}
      <div className="absolute top-4 right-4 z-20 bg-black bg-opacity-50 text-white text-sm p-2 rounded">
        Angle: {rotationY.toFixed(2)}°, Frame: {frameIndex}
      </div>

      {/* Background image */}
      <img
        src={getFrameUrl(frameIndex)}
        alt={`Frame ${frameIndex}`}
        className="absolute inset-0 w-full h-full object-cover"
        draggable={false}
      />

      {/* Navigation buttons */}
      <button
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
      </button>

      {/* 3D grid overlay with simple opacity transition */}
      {!isRotating && (
        <div style={{
          perspective: "930px",
          perspectiveOrigin: "0% 0px",
          opacity: opacity,
          transition: "opacity 300ms ease-in-out",
          pointerEvents: isRotating ? 'none' : 'auto'
        }}>
          <div
            style={{
              transform: `translateY(85px) rotateX(-14deg) rotateY(-${rotationY}deg) rotateX(90deg)`,
              transformStyle: "preserve-3d",
            }}
          >
            {building.floors.map((floor) => (
              <FloorGrid
                key={floor.id}
                floor={floor}
                quadrantSize={quadrantSize}
              />
            ))}
          </div>
        </div>
      )}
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

  const handleDragStart = useCallback((e: React.MouseEvent) => {
    setIsDragging(true);
    lastXRef.current = e.clientX;
    updateRotationState();
  }, [updateRotationState]);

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

const FloorGrid = ({
  floor,
  quadrantSize,
  gradient = false,
}: FloorGridProps) => {
  const { xGridAxisSize, yGridAxisSize, apartments } = floor;
  const [hoveredApartment, setHoveredApartment] = useState<string | null>(null);

  const totalCells = xGridAxisSize * yGridAxisSize;
  const quadrantMap = new Map<number, string>();
  const firstQuadrantMap = new Map<string, number>();

  apartments.forEach((apt) => {
    const sorted = [...apt.quadrants].sort((a, b) => a - b);
    sorted.forEach((q) => quadrantMap.set(q, apt.id));
    if (sorted.length > 0) firstQuadrantMap.set(apt.id, sorted[0]);
  });

  const getNeighborState = (
    q: number,
    dx: number,
    dy: number
  ): NeighborState => {
    const row = Math.floor((q - 1) / xGridAxisSize);
    const col = (q - 1) % xGridAxisSize;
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
    return quadrantMap.get(neighborQ) !== quadrantMap.get(q)
      ? NeighborState.foreign
      : NeighborState.linked;
  };

  const gridStyle = {
    gridTemplateColumns: `repeat(${xGridAxisSize}, ${quadrantSize}px)`,
    gridTemplateRows: `repeat(${yGridAxisSize}, ${quadrantSize}px)`,
    width: quadrantSize * xGridAxisSize,
    height: quadrantSize * yGridAxisSize,
  };

  // gradient overlay style on faces container
  const facesWrapperStyle: React.CSSProperties = gradient
    ? {
        backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, transparent 50%, rgba(0,0,0,0.7) 100%)`,
        backgroundBlendMode: "overlay",
      }
    : {};
  console.log(facesWrapperStyle);
  return (
    <div
      className="absolute"
      style={{
        width: quadrantSize * xGridAxisSize,
        height: quadrantSize * yGridAxisSize,
        transform: `translateX(-50%) translateY(-50%) translateZ(${
          floor.floorIndex * floor.height
        }px)`,
        transformOrigin: "center center",
        transformStyle: "preserve-3d",
      }}
    >
      {/* Faces layer with optional full-floor gradient */}
      <div
        className="grid"
        style={{
          ...gridStyle,
          ...facesWrapperStyle,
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
              key={`face-wrap-${q}`}
              className="relative"
              style={{ transformStyle: "preserve-3d" }}
              onMouseEnter={() => setHoveredApartment(aptId || null)}
              onMouseLeave={() => setHoveredApartment(null)}
            >
              <QuadrantFaces
                size={quadrantSize}
                floorHeight={floor.height}
                aptId={aptId}
                isFirst={!!isFirst}
                isHovered={aptId === hoveredApartment}
                hoverBgClass="bg-cyan-700"
                onHover={setHoveredApartment}
                neighborState={neighborStates}
              />
            </div>
          );
        })}
      </div>

      {/* Walls layer */}
      <div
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
      </div>
    </div>
  );
};

export default BuildingViewer;