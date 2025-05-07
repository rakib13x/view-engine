import { useState, useEffect, useRef } from "react";

type FloorViewerProps = {
  floor: Floor;
  initialActiveSide?: number;
  tiltAngle?: number;
};

type Apartment = {
  id: string;
  xStart: number;
  xEnd: number;
  yStart: number;
  yEnd: number;
};

export type Floor = {
  id: string;
  xGridAxisSize: number;
  yGridAxisSize: number;
  apartments: Apartment[];
};

const FloorViewer = ({
  floor,
  initialActiveSide = 1,
  tiltAngle = 30,
}: FloorViewerProps) => {
  const [rotationY, setRotationY] = useState(0);
  const [currentSide, setCurrentSide] = useState(initialActiveSide);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [startRotation, setStartRotation] = useState(0);

  const cubeRef = useRef<HTMLDivElement>(null);

  // Handle drag start
  useEffect(() => {
    const handleMouseDown = (e: MouseEvent | TouchEvent) => {
      setIsDragging(true);
      const { clientX } = 'touches' in e ? e.touches[0] : e;
      setStartX(clientX);
      setStartRotation(rotationY);
    };

    const handleMouseUp = () => setIsDragging(false);

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('touchstart', handleMouseDown);
    document.addEventListener('touchend', handleMouseUp);

    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('touchstart', handleMouseDown);
      document.removeEventListener('touchend', handleMouseUp);
    };
  }, [rotationY]);

  // Handle drag move
  useEffect(() => {
    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (!isDragging) return;
      const { clientX } = 'touches' in e ? e.touches[0] : e;
      const deltaX = clientX - startX;
      setRotationY(startRotation + deltaX);
    };

    document.addEventListener('mousemove', handleMove);
    document.addEventListener('touchmove', handleMove);

    return () => {
      document.removeEventListener('mousemove', handleMove);
      document.removeEventListener('touchmove', handleMove);
    };
  }, [isDragging, startX, startRotation]);

  // Update current visible side based on rotation
  useEffect(() => {
    const wrappedRotation = ((rotationY % 360) + 360) % 360;
    let calculatedSide: number;

    if (wrappedRotation >= 315 || wrappedRotation < 45) calculatedSide = 1; // Front
    else if (wrappedRotation < 135) calculatedSide = 4; // Right
    else if (wrappedRotation < 225) calculatedSide = 2; // Back
    else calculatedSide = 3; // Left

    if (calculatedSide !== currentSide) {
      setCurrentSide(calculatedSide);
    }
  }, [rotationY, currentSide]);

  return (
    <div className="flex justify-center items-center h-screen bg-black">
      <div
        style={{
          perspective: '800px',
          perspectiveOrigin: '50% 200px',
        }}
      >
        <div
          ref={cubeRef}
          className="cube relative w-[400px] h-[400px]"
          style={{
            transform: `rotateX(-${tiltAngle}deg) rotateY(${rotationY}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Top face: Floor grid */}
          <div
            className="absolute w-full h-full border-cyan-400 border-4"
            style={{
              transform: 'rotateX(90deg)',
              transformStyle: 'preserve-3d',
              backfaceVisibility: 'hidden',
            }}
          >
            <div
              className="w-full h-full grid"
              style={{
                gridTemplateColumns: `repeat(${floor.xGridAxisSize}, 1fr)`,
                gridTemplateRows: `repeat(${floor.yGridAxisSize}, 1fr)`,
              }}
            >
              {floor.apartments.map((apt) => (
                <div
                  key={apt.id}
                  className="border border-white flex items-center justify-center text-sm"
                  style={{
                    gridColumn: `${apt.xStart} / ${apt.xEnd}`,
                    gridRow: `${apt.yStart} / ${apt.yEnd}`,
                  }}
                >
                  {apt.id}
                </div>
              ))}
            </div>
          </div>
          {/* Optional: add other faces here */}
        </div>
      </div>
    </div>
  );
};

export default FloorViewer;
