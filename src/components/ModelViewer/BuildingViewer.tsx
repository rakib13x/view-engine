import { useCallback, useState, useRef, useEffect } from "react";
import Building from "../../entities/Building";
import FloorGrid from "./FloorGrid";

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

      {/* 3D grid overlay */}
      <div style={{ perspective: "930px", perspectiveOrigin: "0% 0px" }}>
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
    </div>
  );
};

function useCubeRotation(frameCount: number, dragSpeed: number = 0.5) {
  const [rotationY, setRotationY] = useState(0);
  const stepAngle = 360 / frameCount;
  const frameIndex = Math.round(rotationY / stepAngle) % frameCount;

  const nextFrame = useCallback(() => {
    setRotationY((r) => (r + stepAngle) % 360);
  }, [stepAngle]);

  const prevFrame = useCallback(() => {
    setRotationY((r) => (r - stepAngle + 360) % 360);
  }, [stepAngle]);

  // Drag state
  const [isDragging, setIsDragging] = useState(false);
  const lastXRef = useRef(0);

  const handleDragStart = useCallback((e: React.MouseEvent) => {
    setIsDragging(true);
    lastXRef.current = e.clientX;
  }, []);

  const handleDragMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return;
    const deltaX = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    setRotationY((r) => (r + deltaX * dragSpeed + 360) % 360);
  }, [isDragging, dragSpeed]);

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  return {
    rotationY,
    frameIndex,
    nextFrame,
    prevFrame,
    handleDragStart,
    handleDragMove,
    handleDragEnd,
  };
}

export default BuildingViewer;
