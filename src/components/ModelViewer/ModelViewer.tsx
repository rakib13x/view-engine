export function ModelViewer(): JSX.Element {
  return (
    <div className="relative bg-surface rounded-2xl overflow-hidden  aspect-[4/3] w-full">
      {/* 3D canvas or iframe goes here */}
      <div className="absolute bottom-4 right-4 flex space-x-2">
        {/* e.g. camera, fullscreen, 360 buttons */}
      </div>
    </div>
  );
}

export default ModelViewer;