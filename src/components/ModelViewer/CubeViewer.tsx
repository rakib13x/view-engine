import { useEffect, useRef, useState } from "react";
import AxisWidget from "./AxisWidget";

export type Apartment = {
  id: string;
  quadrants: number[];
};

export type Floor = {
  id: string;
  xGridAxisSize: number;
  yGridAxisSize: number;
  apartments: Apartment[];
};

type FloorViewerProps = {
  floors: Floor[]; // Changed to accept multiple floors
  initialActiveSide?: number;
  tiltAngle?: number;
};

const FloorViewer = ({ floors, tiltAngle = 30 }: FloorViewerProps) => {
  const cubeRef = useRef<HTMLDivElement>(null);
  const { rotationY } = useCubeRotation();

  return (
    <div className="flex justify-center items-center h-screen w-full bg-black">
      <div style={{ perspective: "800px", perspectiveOrigin: "50% 200px" }}>
        <div
          ref={cubeRef}
          className="relative"
          style={{
            transform: `rotateX(-${tiltAngle}deg) rotateY(${rotationY}deg) rotateX(90deg)`,
            transformStyle: "preserve-3d",
          }}
        >
          <AxisWidget />
          {floors.map((floor, index) => (
            <FloorGrid
              key={floor.id}
              floor={floor}
              floorIndex={index}
              hoverColor="bg-cyan-300"
            />
          ))}
        </div>
      </div>
    </div>
  );
};

const useCubeRotation = () => {
  const [rotationY, setRotationY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [startRotation, setStartRotation] = useState(0);

  const getClientX = (e: MouseEvent | TouchEvent) =>
    "touches" in e ? e.touches[0].clientX : e.clientX;

  useEffect(() => {
    const handleStart = (e: MouseEvent | TouchEvent) => {
      setIsDragging(true);
      setStartX(getClientX(e));
      setStartRotation(rotationY);
    };

    const handleEnd = () => setIsDragging(false);

    document.addEventListener("mousedown", handleStart);
    document.addEventListener("mouseup", handleEnd);
    document.addEventListener("touchstart", handleStart);
    document.addEventListener("touchend", handleEnd);

    return () => {
      document.removeEventListener("mousedown", handleStart);
      document.removeEventListener("mouseup", handleEnd);
      document.removeEventListener("touchstart", handleStart);
      document.removeEventListener("touchend", handleEnd);
    };
  }, [rotationY]);

  useEffect(() => {
    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (!isDragging) return;
      const deltaX = getClientX(e) - startX;
      setRotationY(startRotation + deltaX);
    };

    document.addEventListener("mousemove", handleMove);
    document.addEventListener("touchmove", handleMove);

    return () => {
      document.removeEventListener("mousemove", handleMove);
      document.removeEventListener("touchmove", handleMove);
    };
  }, [isDragging, startX, startRotation]);

  return { rotationY };
};

enum NeighborState {
  linked = "linked",
  edge = "edge",
  foreign = "foreign",
}

interface QuadrantProps {
  size: number;
  floorHeight: number;
  aptId?: string;
  isFirst: boolean;
  isHovered: boolean;
  hoverBgClass: string;
  onHover: (aptId: string | null) => void;
  neighborState: {
    top: NeighborState;
    right: NeighborState;
    bottom: NeighborState;
    left: NeighborState;
  };
}

const Quadrant: React.FC<QuadrantProps> = ({
  size,
  floorHeight,
  aptId,
  isFirst,
  isHovered,
  hoverBgClass,
  onHover,
  neighborState,
}) => {
  const borderStyle = "1px dashed #FFFFFF";
  const bgClass = aptId
    ? isHovered
      ? hoverBgClass
      : 'bg-cyan-800'
    : 'bg-gray-900';
  const textColor = aptId ? 'text-white' : 'text-gray-600';

  return (
    <div
      className="relative cursor-pointer"
      style={{ transformStyle: 'preserve-3d' }}
      onMouseEnter={() => onHover(aptId || null)}
      onMouseLeave={() => onHover(null)}
    >
      {/* Top face */}
      <div
        className={`${bgClass} ${textColor} transition-colors duration-300 absolute flex items-center justify-center`}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          transform: `translateZ(${floorHeight / 2}px)`,
          borderTop: neighborState.top !== NeighborState.linked ? borderStyle : "none",
          borderRight: neighborState.right !== NeighborState.linked ? borderStyle : "none",
          borderBottom: neighborState.bottom !== NeighborState.linked ? borderStyle : "none",
          borderLeft: neighborState.left !== NeighborState.linked ? borderStyle : "none",
          opacity: 0.7,
        }}
      >
        {isFirst ? aptId : ''}
      </div>

      {/* Bottom face */}
      <div
        className={`${bgClass} transition-colors duration-300`}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          position: 'absolute',
          transform: `translateZ(-${floorHeight / 2}px)`,
          opacity: 0.7,
          borderTop: neighborState.top !== NeighborState.linked ? borderStyle : "none",
          borderRight: neighborState.right !== NeighborState.linked ? borderStyle : "none",
          borderBottom: neighborState.bottom !== NeighborState.linked ? borderStyle : "none",
          borderLeft: neighborState.left !== NeighborState.linked ? borderStyle : "none",
        }}
      />

      {/* Front, back, left, right faces */}
      {neighborState.top !== NeighborState.linked && (
        <div
          className={`${bgClass} transition-colors duration-300`}
          style={{
            width: `${size}px`,
            height: `${floorHeight}px`,
            position: 'absolute',
            transform: `translateZ(-${floorHeight / 2}px) rotateX(90deg)`,
            transformOrigin: 'top center',
            opacity: 0.7,
          }}
        />
      )}
      {neighborState.bottom !== NeighborState.linked && (
        <div
          className={`${bgClass} transition-colors duration-300`}
          style={{
            width: `${size}px`,
            height: `${floorHeight}px`,
            position: 'absolute',
            transform: `translateZ(-${floorHeight / 2}px) translateY(${size}px) rotateX(90deg)`,
            transformOrigin: 'top center',
            opacity: 0.7,
          }}
        />
      )}
      {neighborState.left !== NeighborState.linked && (
        <div
          className={`${bgClass} transition-colors duration-300`}
          style={{
            width: `${floorHeight}px`,
            height: `${size}px`,
            position: 'absolute',
            transform: `translateZ(-${floorHeight / 2}px) rotateY(-90deg)`,
            transformOrigin: 'center left',
            opacity: 0.7,
          }}
        />
      )}
      {neighborState.right !== NeighborState.linked && (
        <div
          className={`${bgClass} transition-colors duration-300`}
          style={{
            width: `${floorHeight}px`,
            height: `${size}px`,
            position: 'absolute',
            transform: `translateZ(-${floorHeight / 2}px) translateX(${size}px) rotateY(-90deg)`,
            transformOrigin: 'center left',
            opacity: 0.7,
          }}
        />
      )}
    </div>
  );
};

interface FloorGridProps {
  floor: Floor;
  floorIndex: number; // Added floor index prop
  hoverColor?: string;
}

const FloorGrid = ({ floor, floorIndex, hoverColor = 'bg-cyan' }: FloorGridProps) => {
  const { xGridAxisSize, yGridAxisSize, apartments } = floor;
  const [hoveredApartment, setHoveredApartment] = useState<string | null>(null);
  const FLOOR_HEIGHT = 40;

  const totalCells = xGridAxisSize * yGridAxisSize;
  const quadrantMap = new Map<number, string>();
  const firstQuadrantMap = new Map<string, number>();

  apartments.forEach((apt) => {
    const sorted = [...apt.quadrants].sort((a, b) => a - b);
    sorted.forEach((q) => quadrantMap.set(q, apt.id));
    if (sorted.length > 0) {
      firstQuadrantMap.set(apt.id, sorted[0]);
    }
  });

  const getNeighborState = (q: number, dx: number, dy: number): NeighborState => {
    const row = Math.floor((q - 1) / xGridAxisSize);
    const col = (q - 1) % xGridAxisSize;
    const newRow = row + dy;
    const newCol = col + dx;
    if (newRow < 0 || newRow >= yGridAxisSize || newCol < 0 || newCol >= xGridAxisSize)
      return NeighborState.edge;
    const neighborQ = newRow * xGridAxisSize + newCol + 1;
    return quadrantMap.get(neighborQ) !== quadrantMap.get(q)
      ? NeighborState.foreign
      : NeighborState.linked;
  };

  const CUBE_SIZE = 80;
  const gridWidth = CUBE_SIZE * xGridAxisSize;
  const gridHeight = CUBE_SIZE * yGridAxisSize;

  return (
    <div
      className="absolute"
      style={{
        width: `${gridWidth}px`,
        height: `${gridHeight}px`,
        transform: `translateX(-50%) translateY(-50%) translateZ(${
          floorIndex * FLOOR_HEIGHT
        }px)`, // Vertical stacking
        transformOrigin: 'center center',
        transformStyle: 'preserve-3d',
      }}
    >
      <div
        className="w-full h-full grid"
        style={{
          gridTemplateColumns: `repeat(${xGridAxisSize}, ${CUBE_SIZE}px)`,
          gridTemplateRows: `repeat(${yGridAxisSize}, ${CUBE_SIZE}px)`,
          transformStyle: 'preserve-3d',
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
            <Quadrant
              key={q}
              size={CUBE_SIZE}
              floorHeight={FLOOR_HEIGHT}
              aptId={aptId}
              isFirst={!!isFirst}
              isHovered={aptId === hoveredApartment}
              hoverBgClass={hoverColor}
              onHover={setHoveredApartment}
              neighborState={neighborStates}
            />
          );
        })}
      </div>
    </div>
  );
};

export default FloorViewer;
