import { useEffect, useRef, useState } from "react";
import Building from "../../entities/Building";
import FloorGrid from "./FloorGrid";

type BuildingViewerProps = {
    building: Building;
    tiltAngle?: number;
    quadrantSize?: number;
};

const BuildingViewer = ({ building, quadrantSize = 80, tiltAngle = 30 }: BuildingViewerProps) => {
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

export default BuildingViewer;