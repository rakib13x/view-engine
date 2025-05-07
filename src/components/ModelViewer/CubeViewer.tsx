import { useEffect, useRef, useState } from "react";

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
    <div className="flex justify-center items-center h-screen bg-black">
      <div style={{ perspective: "800px", perspectiveOrigin: "50% 200px" }}>
        <div
          ref={cubeRef}
          className="cube relative w-[400px] h-[400px]"
          style={{
            transform: `rotateX(-${tiltAngle}deg) rotateY(${rotationY}deg)`,
            transformStyle: "preserve-3d",
          }}
        >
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

const FloorGrid = ({ floor }: { floor: Floor }) => {
  const { xGridAxisSize, yGridAxisSize, apartments } = floor;
  const totalCells = xGridAxisSize * yGridAxisSize;

  // Map quadrant to apartment ID
  const quadrantMap = new Map<number, string>();
  const firstQuadrantMap = new Map<string, number>();

  apartments.forEach((apt) => {
    const sorted = [...apt.quadrants].sort((a, b) => a - b);
    sorted.forEach((q) => quadrantMap.set(q, apt.id));
    if (sorted.length > 0) {
      firstQuadrantMap.set(apt.id, sorted[0]);
    }
  });

  const getNeighborId = (
    q: number,
    dx: number,
    dy: number
  ): string | undefined => {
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
      return undefined;

    const neighborQ = newRow * xGridAxisSize + newCol + 1;
    return quadrantMap.get(neighborQ);
  };

  return (
    <div
      className="absolute w-full h-full border-gray-100 border-2"
      style={{
        transform: "rotateX(90deg)",
        transformStyle: "preserve-3d",
        backfaceVisibility: "hidden",
      }}
    >
      <div
        className="w-full h-full grid"
        style={{
          gridTemplateColumns: `repeat(${xGridAxisSize}, 1fr)`,
          gridTemplateRows: `repeat(${yGridAxisSize}, 1fr)`,
        }}
      >
        {Array.from({ length: totalCells }, (_, i) => {
          const q = i + 1;
          const aptId = quadrantMap.get(q);
          const isFirst = aptId && firstQuadrantMap.get(aptId) === q;

          const top = getNeighborId(q, 0, -1);
          const right = getNeighborId(q, 1, 0);
          const bottom = getNeighborId(q, 0, 1);
          const left = getNeighborId(q, -1, 0);

          const borderStyle = "1px dashed #FFFFFF74";
          const borders = {
            borderTop: aptId && top === aptId ? "none" : borderStyle,
            borderRight: aptId && right === aptId ? "none" : borderStyle,
            borderBottom: aptId && bottom === aptId ? "none" : borderStyle,
            borderLeft: aptId && left === aptId ? "none" : borderStyle,
          };

          return (
            <div
              key={q}
              className={`flex items-center justify-center text-sm ${
                aptId ? "bg-cyan-950 text-white" : ""
              }`}
              style={borders}
            >
              {isFirst ? aptId : ""}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FloorViewer;
