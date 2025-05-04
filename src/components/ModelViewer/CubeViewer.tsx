import { useState, useEffect, useRef } from 'react';

type CubeViewerProps = {
  sides: React.ReactNode[];
  initialActiveSide?: number;
  sensitivity?: number;
  speed?: number;
  tiltAngle?: number;
};

const CubeViewer = ({
  sides,
  initialActiveSide = 1,
  sensitivity = 0.1,
  speed = 2,
  tiltAngle = -30, // Fixed vertical tilt to show top
}: CubeViewerProps) => {
  const [positionX, setPositionX] = useState(0);
  const [torqueX, setTorqueX] = useState(0);
  const [currentSide, setCurrentSide] = useState(initialActiveSide);
  const [isDragging, setIsDragging] = useState(false);
  const [lastPosition, setLastPosition] = useState({ x: 0, y: 0 });
  
  const cubeRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    const handleMouseDown = (e: MouseEvent | TouchEvent) => {
      setIsDragging(true);
      const { clientX, clientY } = 'touches' in e ? e.touches[0] : e;
      setLastPosition({ x: clientX, y: clientY });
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
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  useEffect(() => {
    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (!isDragging) return;
      
      const { clientX } = 'touches' in e ? e.touches[0] : e;
      const deltaX = clientX - lastPosition.x;

      setTorqueX(prev => prev * 0.93 + (deltaX * speed - prev) * sensitivity);
      setLastPosition(prev => ({ ...prev, x: clientX }));
    };

    document.addEventListener('mousemove', handleMove);
    document.addEventListener('touchmove', handleMove);

    return () => {
      document.removeEventListener('mousemove', handleMove);
      document.removeEventListener('touchmove', handleMove);
    };
  }, [isDragging, lastPosition, sensitivity, speed]);

  useEffect(() => {
    const animate = () => {
      if (!isDragging) {
        setTorqueX(prev => prev * 0.93);
      }

      setPositionX(prev => {
        const newX = prev + torqueX;
        return newX % 360;
      });

      updateCurrentSide();
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isDragging, torqueX]);

  const updateCurrentSide = () => {
    const wrappedPosition = ((positionX % 360) + 360) % 360;
    let calculatedSide = Math.floor(wrappedPosition / 90) % 4 + 1;
    
    // Map positions to sides
    if (wrappedPosition >= 315 || wrappedPosition < 45) calculatedSide = 1;  // Front
    else if (wrappedPosition >= 45 && wrappedPosition < 135) calculatedSide = 4;  // Right
    else if (wrappedPosition >= 135 && wrappedPosition < 225) calculatedSide = 2;  // Back
    else calculatedSide = 3;  // Left

    if (calculatedSide !== currentSide) {
      setCurrentSide(calculatedSide);
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-black">
      <div 
        className="viewport scale-80 sm:scale-100"
        style={{
          perspective: '800px',
          perspectiveOrigin: '50% 200px',
        }}
      >
        <div
          ref={cubeRef}
          className="cube relative w-[200px] h-[200px]"
          style={{
            transform: `rotateX(${tiltAngle}deg) rotateY(${positionX}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          {sides.map((side, index) => (
            <div
              key={index}
              className={`side absolute w-full h-full bg-black/75 border border-gray-800 transition-colors duration-300 ${
                currentSide === index + 1 ? 'text-purple-400' : 'text-white'
              }`}
              style={{
                transform: getSideTransform(index + 1),
                backfaceVisibility: 'hidden',
              }}
            >
              <div className="cube-image w-full h-full flex items-center justify-center text-6xl transform rotate-180">
                {side}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const getSideTransform = (side: number): string => {
  switch (side) {
    case 1: return 'translateZ(100px)'; // Front
    case 2: return 'rotateY(180deg) translateZ(100px)'; // Back
    case 3: return 'rotateY(-90deg) translateZ(100px)'; // Left
    case 4: return 'rotateY(90deg) translateZ(100px)'; // Right
    case 5: return 'rotateX(90deg) translateZ(100px)'; // Top
    case 6: return 'rotateX(-90deg) translateZ(100px)'; // Bottom
    default: return '';
  }
};

export default CubeViewer;