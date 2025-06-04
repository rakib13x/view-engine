import React, { useState, useCallback, useRef, useEffect } from 'react';
import Building from '../../entities/Building';
import Floor from '../../entities/Floor';
import { Overlay3D } from './Overlay';

export enum NeighborState {
  linked = 'linked',
  edge = 'edge',
  foreign = 'foreign',
}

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
  getFrameUrl = (idx) => `/frames_new/frame_${idx + 1}.jpg`,
}: BuildingViewerProps) => {
  const {
    rotationY,
    frameIndex,
    isRotating,
    opacity,
    nextFrame,
    prevFrame,
    handleDragStart,
    handleDragMove,
    handleDragEnd,
  } = useCubeRotation(frameCount);

  const intervalRef = useRef<number | null>(null);
  const handleMouseDownButton = useCallback(
    (action: 'next' | 'prev') => {
      action === 'next' ? nextFrame() : prevFrame();
      intervalRef.current = window.setInterval(() => {
        action === 'next' ? nextFrame() : prevFrame();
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

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') nextFrame();
      if (e.key === 'ArrowLeft') prevFrame();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextFrame, prevFrame]);

  // ─────────────────────────────────────────────────────────────────────
  // NEW: track hover + selection state
  const [hovered, setHovered] = useState<{
    aptId: string;
    floorIndex: number;
    x: number;
    y: number;
  } | null>(null);

  const [selected, setSelected] = useState<{
    aptId: string;
    floorIndex: number;
  } | null>(null);

  // Called by Overlay3D whenever mouse is over an apt (or `null` when off)
  const handleApartmentHover = useCallback(
    (info: { aptId: string; floorIndex: number; clientX: number; clientY: number } | null) => {
      if (info) {
        setHovered({
          aptId: info.aptId,
          floorIndex: info.floorIndex,
          x: info.clientX,
          y: info.clientY,
        });
      } else {
        setHovered(null);
      }
    },
    []
  );

  // Called by Overlay3D whenever an apartment is clicked
  const handleApartmentClick = useCallback(
    (info: { aptId: string; floorIndex: number }) => {
      setSelected({ aptId: info.aptId, floorIndex: info.floorIndex });
    },
    []
  );
  // ─────────────────────────────────────────────────────────────────────

  return (
    <div
      className="relative flex justify-center items-center h-full w-full rounded-2xl overflow-hidden"
      onMouseDown={handleDragStart}
      onMouseMove={handleDragMove}
      onMouseUp={handleDragEnd}
      onMouseLeave={handleDragEnd}
    >
      {/* ─── Your 360° frame-based background ─── */}
      <div className="absolute w-full h-full overflow-hidden flex items-center justify-center">
        <img
          src={getFrameUrl(frameIndex)}
          alt={`Frame ${frameIndex}`}
          className="absolute w-full mx-auto h-full min-w-[620px] object-contain transform scale-[2] brightness-150"
          draggable={false}
        />
      </div>

      {/* ─── The 3D Overlay ─── */}
      <Overlay3D
        floorsData={building.floors}
        rotationDeg={rotationY + 41}
        onApartmentHover={handleApartmentHover}   // ← NEW
        onApartmentClick={handleApartmentClick}   // ← NEW
      />

      {/* ─── Tooltip: absolutely positioned when hovered !== null ─── */}
      {hovered && (
        <div
          style={{
            position: 'fixed', // “fixed” so it doesn’t scroll with parent
            top: hovered.y + 8, // 8px below mouse
            left: hovered.x + 8, // 8px to the right of mouse
            background: 'rgba(0, 0, 0, 0.75)',
            color: 'white',
            padding: '6px 10px',
            borderRadius: '4px',
            fontSize: '12px',
            pointerEvents: 'none',
            zIndex: 9999,
            whiteSpace: 'nowrap',
          }}
        >
          {/* Customize this info however you like! */}
          <div>
            <strong>Apartment:</strong> {hovered.aptId}
          </div>
          <div>
            <strong>Floor:</strong> {hovered.floorIndex}
          </div>
        </div>
      )}

      {/* ─── (You can also render “selected” details somewhere else) ─── */}
      {selected && (
        <div
          style={{
            position: 'absolute',
            bottom: '16px',
            left: '16px',
            background: 'rgba(255, 255, 255, 0.9)',
            color: '#333',
            padding: '10px',
            borderRadius: '6px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
            fontSize: '14px',
          }}
        >
          <div>
            <strong>Selected Apt:</strong> {selected.aptId}
          </div>
          <div>
            <strong>Floor:</strong> {selected.floorIndex}
          </div>
          {/* If you have more “basic info” (size, price, bedrooms…), you can show it here */}
        </div>
      )}
    </div>
  );
};


function useCubeRotation(frameCount: number, dragSpeed: number = 0.5) {
  const [rotationY, setRotationY] = useState(0);
  const [isRotating, setIsRotating] = useState(false);
  const [opacity, setOpacity] = useState(0.3);
  const stepAngle = 360 / frameCount;
  const frameIndex = Math.round(rotationY / stepAngle) % frameCount;
  const timeoutRef = useRef<number>();

  const updateRotationState = useCallback(() => {
    if (!isRotating) {
      setIsRotating(true);
      setOpacity(0);
    }
    window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => {
      setIsRotating(false);
      setOpacity(0.3);
    }, 300);
  }, [isRotating]);

  const nextFrame = useCallback(() => {
    setRotationY((r) => (r + stepAngle) % 360);
    updateRotationState();
  }, [stepAngle, updateRotationState]);

  const prevFrame = useCallback(() => {
    setRotationY((r) => (r - stepAngle + 360) % 360);
    updateRotationState();
  }, [stepAngle, updateRotationState]);

  // Drag state
  const [isDragging, setIsDragging] = useState(false);
  const lastXRef = useRef(0);

  const handleDragStart = useCallback(
    (e: React.MouseEvent) => {
      setIsDragging(true);
      lastXRef.current = e.clientX;
      updateRotationState();
    },
    [updateRotationState]
  );

  const handleDragMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - lastXRef.current;
      lastXRef.current = e.clientX;
      setRotationY((r) => (r + deltaX * dragSpeed + 360) % 360);
      updateRotationState();
    },
    [isDragging, dragSpeed, updateRotationState]
  );

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    return () => window.clearTimeout(timeoutRef.current);
  }, []);

  return {
    rotationY,
    frameIndex,
    isRotating,
    opacity,
    nextFrame,
    prevFrame,
    handleDragStart,
    handleDragMove,
    handleDragEnd,
  };
}

export default BuildingViewer;
