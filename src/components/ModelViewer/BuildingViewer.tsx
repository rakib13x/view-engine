import { useCallback, useState, useRef, useEffect } from "react";
import Building from "../../entities/Building";

type BuildingViewerProps = {
  building: Building;
  frameCount?: number;
  quadrantSize?: number;
  tiltAngle?: number;
  getFrameUrl?: (idx: number) => string;
};

const BuildingViewer = ({
  building,
  frameCount = 201,
  quadrantSize = 80,
  tiltAngle = 40,
  getFrameUrl = (idx) =>
    `/frames/Sequence_${String(idx).padStart(5, "0")}.webp`,
}: BuildingViewerProps) => {
  const {
    rotationY,
    frameIndex,
    nextFrame,
    prevFrame,
  } = useCubeRotation(frameCount);
  const intervalRef = useRef<number | null>(null);
  console.log(building, quadrantSize, tiltAngle)
  // Mouse hold handlers
  const handleMouseDown = useCallback(
    (action: 'next' | 'prev') => {
      action === 'next' ? nextFrame() : prevFrame();
      intervalRef.current = window.setInterval(() => {
        action === 'next' ? nextFrame() : prevFrame();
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
      if (e.key === 'ArrowRight') nextFrame();
      if (e.key === 'ArrowLeft') prevFrame();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextFrame, prevFrame]);

  return (
    <div className="relative flex justify-center items-center h-screen w-full bg-black">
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
        onMouseDown={() => handleMouseDown('prev')}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10 
                   bg-white bg-opacity-20 hover:bg-opacity-40 text-white font-bold 
                   p-3 rounded-full"
      >
        ‹
      </button>
      <button
        onMouseDown={() => handleMouseDown('next')}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10 
                   bg-white bg-opacity-20 hover:bg-opacity-40 text-white font-bold 
                   p-3 rounded-full"
      >
        ›
      </button>

      {/* 3D grid overlay */}
      {/* <div
        className="relative z-1"
        style={{ perspective: "2000px", perspectiveOrigin: "10% 600px" }}
      >
        <div
          className="transform-style-preserve-3d"
          style={{
            transform: `
              rotateX(-${tiltAngle}deg)
              rotateY(${rotationY + tiltAngle}deg)
              rotateX(90deg)
            `,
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
      </div> */}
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