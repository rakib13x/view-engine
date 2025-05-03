import { useRef, useState, useEffect, useCallback } from "react";
import ModelViewerToolbar from "./ModelViewerToolbar";

interface ModelViewerProps {
  frameCount?: number;
  getFrameUrl?: (idx: number) => string;
}

export function ModelViewer({
  frameCount = 201,
  getFrameUrl = (idx) =>
    `/frames/Sequence_${String(idx).padStart(5, "0")}.webp`,
}: ModelViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const frameRef = useRef<number>(0);

  const [frame, setFrame] = useState(0);
  const [autoRotate, setAutoRotate] = useState(false);
  const dragging = useRef(false);
  const startX = useRef(0);
  const startFrame = useRef(0);
  const imageCacheRef = useRef<HTMLImageElement[]>([]);

  // Preload images in batches
  useEffect(() => {
    const total = frameCount;
    const batchSize = 20;
    const delay = 200;
    let batchIndex = 0;

    const preloadBatch = () => {
      const start = batchIndex * batchSize;
      const end = Math.min(start + batchSize, total);
      for (let i = start; i < end; i++) {
        const img = new Image();
        img.src = getFrameUrl(i);
        imageCacheRef.current.push(img);
      }
      batchIndex++;
      if (end < total) setTimeout(preloadBatch, delay);
    };

    preloadBatch();
  }, [frameCount, getFrameUrl]);

  // Auto-rotate with requestAnimationFrame for smoothness
  useEffect(() => {
    let animationId: number;
    let lastTime = performance.now();
    const fps = 30;
    const interval = 1000 / fps;

    const animate = (time: number) => {
      if (!autoRotate) return;
      const elapsed = time - lastTime;
      if (elapsed >= interval) {
        lastTime = time - (elapsed % interval);
        frameRef.current = (frameRef.current + 1) % frameCount;
        if (imgRef.current) {
          imgRef.current.src = getFrameUrl(frameRef.current);
        }
        setFrame(frameRef.current);
      }
      animationId = requestAnimationFrame(animate);
    };

    if (autoRotate) animationId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationId);
  }, [autoRotate, frameCount, getFrameUrl]);

  const handleDragStart = (clientX: number) => {
    dragging.current = true;
    startX.current = clientX;
    startFrame.current = frameRef.current;
  };

  const handleDragMove = (clientX: number) => {
    if (!dragging.current) return;
    const delta = clientX - startX.current;
    const deltaFrames = Math.floor(delta / 3);
    let next = (startFrame.current + deltaFrames) % frameCount;
    if (next < 0) next += frameCount;
    frameRef.current = next;
    setFrame(next);
    if (imgRef.current) imgRef.current.src = getFrameUrl(next);
  };

  const handleDragEnd = () => {
    dragging.current = false;
  };

  const goFullScreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative bg-surface rounded-2xl overflow-hidden aspect-[4/3] w-full select-none cursor-grab"
      onMouseDown={(e) => handleDragStart(e.clientX)}
      onMouseMove={(e) => handleDragMove(e.clientX)}
      onMouseUp={handleDragEnd}
      onMouseLeave={handleDragEnd}
      onTouchStart={(e) => handleDragStart(e.touches[0].clientX)}
      onTouchMove={(e) => handleDragMove(e.touches[0].clientX)}
      onTouchEnd={handleDragEnd}
    >
      <div className="w-full h-full flex items-center justify-center">
        <img
          ref={imgRef}
          src={getFrameUrl(frame)}
          alt={`Frame ${frame}`}
          className="w-full h-full object-cover brightness-125 contrast-100"
          draggable={false}
          style={{ objectPosition: "40% center" }}
        />
      </div>

      <ModelViewerToolbar
        frame={frame}
        frameCount={frameCount}
        onPrev={() => {
          const prev = (frameRef.current - 1 + frameCount) % frameCount;
          frameRef.current = prev;
          setFrame(prev);
          if (imgRef.current) imgRef.current.src = getFrameUrl(prev);
        }}
        onNext={() => {
          const next = (frameRef.current + 1) % frameCount;
          frameRef.current = next;
          setFrame(next);
          if (imgRef.current) imgRef.current.src = getFrameUrl(next);
        }}
        autoRotate={autoRotate}
        toggleAutoRotate={() => setAutoRotate((r) => !r)}
        goFullScreen={goFullScreen}
      />
    </div>
  );
}

export default ModelViewer;
