import { SlidersHorizontalIcon } from "lucide-react";
import React from "react";

interface ModelViewerToolbarProps {
  frame: number;
  frameCount: number;
  onPrev: () => void;
  onNext: () => void;
  autoRotate: boolean;
  toggleAutoRotate: () => void;
  goFullScreen: () => void;
}

const ModelViewerToolbar: React.FC<ModelViewerToolbarProps> = ({
  onPrev,
  onNext,
  autoRotate,
  toggleAutoRotate,
  goFullScreen,
}) => {
  return (
    <div className="absolute bottom-4 right-4 flex space-x-2 bg-black bg-opacity-40 px-2 py-1 rounded-full backdrop-blur-sm justify-center items-center">
      <div className="flex items-center justify-center space-x-1 px-3 py-2 bg-on-surface-container rounded-full text-sm">
      <button
        onClick={onPrev}
      >
        <SlidersHorizontalIcon size={15} strokeWidth={2} />
      </button>
      <div className="-mt-0.5">360</div>
      <button
        onClick={onNext}
      >
        <SlidersHorizontalIcon size={15} strokeWidth={2} />
      </button>

      </div>
      <button
        onClick={onPrev}
        className="p-2 rounded-full bg-gray-700 text-white hover:bg-gray-600 transition"
      >
        ◀︎
      </button>
      <button
        onClick={onNext}
        className="p-2 rounded-full bg-gray-700 text-white hover:bg-gray-600 transition"
      >
        ▶︎
      </button>
      <button
        onClick={toggleAutoRotate}
        className={`p-2 rounded-full ${
          autoRotate ? "bg-teal-600" : "bg-gray-700"
        } text-white hover:bg-gray-600 transition`}
      >
        🔄
      </button>
      <button
        onClick={goFullScreen}
        className="p-2 rounded-full bg-gray-700 text-white hover:bg-gray-600 transition"
      >
        ⛶
      </button>
    </div>
  );
};

export default ModelViewerToolbar;
