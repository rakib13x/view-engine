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
  tiltAngle = 20,
  getFrameUrl = (idx) => `/3d_frames/f_${idx}.jpg`,
}: BuildingViewerProps) => {
  const { rotationY, frameIndex, nextFrame, prevFrame } =
    useCubeRotation(frameCount);
  const intervalRef = useRef<number | null>(null);
  console.log(building, quadrantSize, tiltAngle);
  // Mouse hold handlers
  const handleMouseDown = useCallback(
    (action: "next" | "prev") => {
      action === "next" ? nextFrame() : prevFrame();
      intervalRef.current = window.setInterval(() => {
        action === "next" ? nextFrame() : prevFrame();
      }, 500);
    },
    [nextFrame, prevFrame]
  );

  const handleMouseUp = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);
  console.log(getFrameUrl(frameIndex));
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
    <div className="flex justify-center items-center h-screen w-full bg-black">
      {/* your entire viewer content goes here */}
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
      {/* Current angle info */}
      <div className="absolute top-4 right-4 z-20 bg-black bg-opacity-50 text-white text-sm p-2 rounded">
        Angle: {rotationY.toFixed(2)}°, Frame: {frameIndex}
      </div>

      {/* 2D background */}
      <img
        src={getFrameUrl(frameIndex)}
        alt={`Frame ${frameIndex}`}
        className="absolute inset-0 w-full h-full object-cover"
        draggable={false}
      />

      {/* Left / Right buttons */}
      <button
        onMouseDown={() => handleMouseDown("prev")}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10
                   bg-white bg-opacity-20 hover:bg-opacity-40 text-white font-bold
                   p-3 rounded-full"
      >
        ‹
      </button>
      <button
        onMouseDown={() => handleMouseDown("next")}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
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
          {/* <AxisWidget /> */}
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

function useCubeRotation(frameCount: number) {
  // rotationY state uses floats
  const [rotationY, setRotationY] = useState(0);
  const stepAngle = 360 / frameCount;

  // Derive nearest frame index from rotationY
  const frameIndex = Math.round(rotationY / stepAngle) % frameCount;

  const nextFrame = useCallback(() => {
    setRotationY((r) => (r + stepAngle) % 360);
  }, [stepAngle]);

  const prevFrame = useCallback(() => {
    setRotationY((r) => (r - stepAngle + 360) % 360);
  }, [stepAngle]);

  return { rotationY, frameIndex, stepAngle, nextFrame, prevFrame };
}

export default BuildingViewer;