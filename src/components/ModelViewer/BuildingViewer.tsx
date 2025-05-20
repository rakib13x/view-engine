import { useEffect, useState } from "react";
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
  frameCount = 200,
  quadrantSize = 80,
  tiltAngle = 40,
  getFrameUrl = (idx) =>
    `/frames/Sequence_${String(idx).padStart(5, "0")}.webp`,
}: BuildingViewerProps) => {
  const { rotationY, frameIndex } = useCubeRotation(frameCount);

  return (
    <div className="flex justify-center items-center h-screen w-full bg-black">
        {/* 2D background image */}
        <img
          src={getFrameUrl(frameIndex)}
          alt={`Frame ${frameIndex}`}
          className="absolute inset-0 w-full h-full"
          style={{ objectFit: "cover", zIndex: 0 }}
          draggable={false}
        />
      <div
        className="relative"
        style={{perspective: "2000px", perspectiveOrigin: "10% 600px" }}
      >

        {/* 3D grid overlay */}
        <div
          className="relative"
          style={{
            transform: `rotateX(-${tiltAngle}deg) rotateY(${rotationY + 40}deg) rotateX(90deg)`,
            transformStyle: "preserve-3d",
            zIndex: 1,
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

const useCubeRotation = (frameCount: number) => {
  const [rotationY, setRotationY] = useState(0);
  const [frameIndex, setFrameIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [startRotation, setStartRotation] = useState(0);

  const maxFrames = frameCount;
  const degreesPerFrame = 360 / maxFrames;
  const maxDegrees = 360;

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
      let newRotation = startRotation + deltaX;
      let wrapped = newRotation % maxDegrees;
      if (wrapped < 0) wrapped += maxDegrees;
      setRotationY(wrapped);
      const frame = Math.round(wrapped / degreesPerFrame) % maxFrames;
      setFrameIndex(frame);
    };

    document.addEventListener("mousemove", handleMove);
    document.addEventListener("touchmove", handleMove);
    return () => {
      document.removeEventListener("mousemove", handleMove);
      document.removeEventListener("touchmove", handleMove);
    };
  }, [isDragging, startX, startRotation]);

  return { rotationY, frameIndex };
};

export default BuildingViewer;
