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
  floor: Floor;
  initialActiveSide?: number;
  tiltAngle?: number;
};

const FloorViewer = ({ floor, tiltAngle = 30 }: FloorViewerProps) => {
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
          <FloorGrid floor={floor} />
          {/* Future: Add other cube faces here */}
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
  neighborState: {
    top: NeighborState;
    right: NeighborState;
    bottom: NeighborState;
    left: NeighborState;
  };
  bgColor: string;
  textColor: string;
}
const Quadrant: React.FC<QuadrantProps> = ({
  size,
  floorHeight,
  aptId,
  isFirst,
  neighborState,
  bgColor,
  textColor,
}) => {
  const borderStyle = "1px dashed #FFFFFF";

  return (
    <div
      className="relative"
      style={{
        transformStyle: "preserve-3d",
      }}
    >
      {/* Top face (ceiling) */}
      <div
        className={`absolute flex items-center justify-center ${bgColor} ${textColor}`}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          transformOrigin: "center center",
          transform: `translateZ(${floorHeight / 2}px)`,
          borderTop:
            neighborState.top == NeighborState.foreign ||
            neighborState.top == NeighborState.edge
              ? borderStyle
              : "none",
          borderRight:
            neighborState.right == NeighborState.foreign ||
            neighborState.right == NeighborState.edge
              ? borderStyle
              : "none",
          borderBottom:
            neighborState.bottom == NeighborState.foreign ||
            neighborState.bottom == NeighborState.edge
              ? borderStyle
              : "none",
          borderLeft:
            neighborState.left == NeighborState.foreign ||
            neighborState.left == NeighborState.edge
              ? borderStyle
              : "none",
          opacity: 0.7,
        }}
      >
        {isFirst ? aptId : ""}
      </div>
      <div
        className={`absolute ${bgColor}`}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          transform: `translateZ(-${floorHeight / 2}px)`,
          transformOrigin: "center center",
          opacity: 0.7,
          borderTop:
            neighborState.top == NeighborState.foreign ||
            neighborState.top == NeighborState.edge
              ? borderStyle
              : "none",
          borderRight:
            neighborState.right == NeighborState.foreign ||
            neighborState.right == NeighborState.edge
              ? borderStyle
              : "none",
          borderBottom:
            neighborState.bottom == NeighborState.foreign ||
            neighborState.bottom == NeighborState.edge
              ? borderStyle
              : "none",
          borderLeft:
            neighborState.left == NeighborState.foreign ||
            neighborState.left == NeighborState.edge
              ? borderStyle
              : "none",
        }}
      />
      {neighborState.top != NeighborState.linked && (
        <div
          className={`absolute ${bgColor}`}
          style={{
            width: `${size}px`,
            height: `${floorHeight}px`,
            transform: `translateZ(-${floorHeight / 2}px) rotateX(90deg)`,
            transformOrigin: "top center",
            opacity: 0.7,
          }}
        />
      )}

      {neighborState.bottom != NeighborState.linked && (
        <div
          className={`absolute ${bgColor}`}
          style={{
            width: `${size}px`,
            height: `${floorHeight}px`,
            transform: `translateZ(-${
              floorHeight / 2
            }px) translateY(${size}px) rotateX(90deg)`,
            transformOrigin: "top center",
            opacity: 0.7,
          }}
        />
      )}

      {neighborState.left != NeighborState.linked && (
        <div
          className={`absolute ${bgColor}`}
          style={{
            width: `${floorHeight}px`,
            height: `${size}px`,
            transform: `translateZ(-${floorHeight / 2}px) rotateY(-90deg)`,
            transformOrigin: "center left",
            opacity: 0.7,
          }}
        />
      )}

      {neighborState.right != NeighborState.linked && (
        <div
          className={`absolute ${bgColor}`}
          style={{
            width: `${floorHeight}px`,
            height: `${size}px`,
            transform: `translateZ(-${
              floorHeight / 2
            }px) translateX(${size}px) rotateY(-90deg)`,
            transformOrigin: "center left",
            opacity: 0.7,
          }}
        />
      )}
    </div>
  );
};

const FloorGrid = ({ floor }: { floor: Floor }) => {
  const { xGridAxisSize, yGridAxisSize, apartments } = floor;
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
    return quadrantMap.get(neighborQ) != quadrantMap.get(q)
      ? NeighborState.foreign
      : NeighborState.linked;
  };

  const CUBE_SIZE = 80;
  const FLOOR_HEIGHT = 40;
  const gridWidth = CUBE_SIZE * xGridAxisSize;
  const gridHeight = CUBE_SIZE * yGridAxisSize;
  return (
    <div
      className="absolute"
      style={{
        width: `${gridWidth}px`,
        height: `${gridHeight}px`,
        transform: "translateX(-50%) translateY(-50%)",
        transformOrigin: "center center",
        transformStyle: "preserve-3d",
      }}
    >
      <div
        className="w-full h-full grid"
        style={{
          gridTemplateColumns: `repeat(${xGridAxisSize}, ${CUBE_SIZE}px)`,
          gridTemplateRows: `repeat(${yGridAxisSize}, ${CUBE_SIZE}px)`,
          transformStyle: "preserve-3d",
        }}
      >
        {Array.from({ length: totalCells }, (_, i) => {
          const q = i + 1;
          const aptId = quadrantMap.get(q);
          const isFirst = aptId ? firstQuadrantMap.get(aptId) === q : false;

          const extendsFromTop = getNeighborState(q, 0, -1);
          const extendsFromRight = getNeighborState(q, 1, 0);
          const extendsFromBottom = getNeighborState(q, 0, 1);
          const extendsFromLeft = getNeighborState(q, -1, 0);
          const bgColor = aptId ? "bg-cyan-800" : "bg-gray-200";
          const textColor = aptId ? "text-white" : "text-gray-600";

          return (
            <Quadrant
              key={q}
              size={CUBE_SIZE}
              floorHeight={FLOOR_HEIGHT}
              aptId={aptId}
              isFirst={isFirst}
              neighborState={{
                top: extendsFromTop,
                right: extendsFromRight,
                bottom: extendsFromBottom,
                left: extendsFromLeft,
              }}
              bgColor={bgColor}
              textColor={textColor}
            />
          );
        })}
      </div>
    </div>
  );
};

export default FloorViewer;
