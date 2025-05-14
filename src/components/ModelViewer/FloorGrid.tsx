import { useState } from "react";
import Floor from "../../entities/Floor";

interface FloorGridProps {
  floor: Floor;
  quadrantSize: number;
}

const FloorGrid = ({ floor, quadrantSize }: FloorGridProps) => {
  const { xGridAxisSize, yGridAxisSize, apartments } = floor;
  const [hoveredApartment, setHoveredApartment] = useState<string | null>(null);

  const totalCells = xGridAxisSize * yGridAxisSize;
  const quadrantMap = new Map<number, string>();
  const firstQuadrantMap = new Map<string, number>();

  apartments.forEach((apt) => {
    const sorted = [...apt.quadrants].sort((a, b) => a - b);
    sorted.forEach((q) => quadrantMap.set(q, apt.id));
    if (sorted.length > 0) {
      firstQuadrantMap.set(apt.id, sorted[0]);
    }
  });

  const getNeighborState = (
    q: number,
    dx: number,
    dy: number
  ): NeighborState => {
    const row = Math.floor((q - 1) / xGridAxisSize);
    const col = (q - 1) % xGridAxisSize;
    const newRow = row + dy;
    const newCol = col + dx;
    if (
      newRow < 0 ||
      newRow >= yGridAxisSize ||
      newCol < 0 ||
      newCol >= xGridAxisSize
    )
      return NeighborState.edge;
    const neighborQ = newRow * xGridAxisSize + newCol + 1;
    return quadrantMap.get(neighborQ) !== quadrantMap.get(q)
      ? NeighborState.foreign
      : NeighborState.linked;
  };

  const gridWidth = quadrantSize * xGridAxisSize;
  const gridHeight = quadrantSize * yGridAxisSize;

  return (
    <div
      className="absolute"
      style={{
        width: `${gridWidth}px`,
        height: `${gridHeight}px`,
        transform: `translateX(-50%) translateY(-50%) translateZ(${
          floor.floorIndex * floor.height
        }px)`,
        transformOrigin: "center center",
        transformStyle: "preserve-3d",
      }}
    >
      <div
        className="w-full h-full grid"
        style={{
          gridTemplateColumns: `repeat(${xGridAxisSize}, ${quadrantSize}px)`,
          gridTemplateRows: `repeat(${yGridAxisSize}, ${quadrantSize}px)`,
          transformStyle: "preserve-3d",
        }}
      >
        {Array.from({ length: totalCells }, (_, i) => {
          const q = i + 1;
          const aptId = quadrantMap.get(q) || undefined;
          const isFirst = aptId ? firstQuadrantMap.get(aptId) === q : false;

          const neighborStates = {
            top: getNeighborState(q, 0, -1),
            right: getNeighborState(q, 1, 0),
            bottom: getNeighborState(q, 0, 1),
            left: getNeighborState(q, -1, 0),
          };

          return (
            <Quadrant
              key={q}
              size={quadrantSize}
              floorHeight={floor.height}
              aptId={aptId}
              isFirst={!!isFirst}
              isHovered={aptId === hoveredApartment}
              hoverBgClass={"bg-cyan-700"}
              onHover={setHoveredApartment}
              neighborState={neighborStates}
            />
          );
        })}
      </div>
    </div>
  );
};

enum NeighborState {
  linked = "linked",
  edge = "edge",
  foreign = "foreign",
}

interface QuadrantProps {
  size: number;
  floorHeight: number;
  aptId?: string;
  isFirst: boolean;
  isHovered: boolean;
  hoverBgClass: string;
  onHover: (aptId: string | null) => void;
  neighborState: {
    top: NeighborState;
    right: NeighborState;
    bottom: NeighborState;
    left: NeighborState;
  };
}

const Quadrant: React.FC<QuadrantProps> = ({
  size,
  floorHeight,
  aptId,
  isFirst,
  isHovered,
  hoverBgClass,
  onHover,
  neighborState,
}) => {
  const borderStyle = "1px dashed #FFFFFF8D";
  const bgClass = aptId
    ? isHovered
      ? hoverBgClass
      : "bg-cyan-800"
    : "bg-gray-900";
  const textColor = aptId ? "text-white" : "text-gray-600";

  return (
    <div
      className="relative cursor-pointer"
      style={{ transformStyle: "preserve-3d" }}
      onMouseEnter={() => onHover(aptId || null)}
      onMouseLeave={() => onHover(null)}
    >
      {/* Top face */}
      <div
        className={`${bgClass} ${textColor} transition-colors duration-300 absolute flex items-center justify-center`}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          transform: `translateZ(${floorHeight / 2}px)`,
          borderTop:
            neighborState.top !== NeighborState.linked ? borderStyle : "none",
          borderRight:
            neighborState.right !== NeighborState.linked ? borderStyle : "none",
          borderBottom:
            neighborState.bottom !== NeighborState.linked
              ? borderStyle
              : "none",
          borderLeft:
            neighborState.left !== NeighborState.linked ? borderStyle : "none",
          opacity: 0.7,
        }}
      >
        {isFirst ? aptId : ""}
      </div>

      {/* Bottom face */}
      <div
        className={`${bgClass} transition-colors duration-300`}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          position: "absolute",
          transform: `translateZ(-${floorHeight / 2}px)`,
          opacity: 0.7,
          borderTop:
            neighborState.top !== NeighborState.linked ? borderStyle : "none",
          borderRight:
            neighborState.right !== NeighborState.linked ? borderStyle : "none",
          borderBottom:
            neighborState.bottom !== NeighborState.linked
              ? borderStyle
              : "none",
          borderLeft:
            neighborState.left !== NeighborState.linked ? borderStyle : "none",
        }}
      />

      {/* Front, back, left, right faces */}
      {neighborState.top !== NeighborState.linked && (
        <div
          className={`${bgClass} transition-colors duration-300`}
          style={{
            width: `${size}px`,
            height: `${floorHeight}px`,
            position: "absolute",
            transform: `translateZ(-${floorHeight / 2}px) rotateX(90deg)`,
            transformOrigin: "top center",
            opacity: 0.7,
            borderTop: borderStyle,
            borderBottom: borderStyle,
          borderRight:
            neighborState.right !== NeighborState.linked ? borderStyle : "none",
          borderLeft:
            neighborState.left !== NeighborState.linked ? borderStyle : "none",
          }}
        />
      )}
      {neighborState.bottom !== NeighborState.linked && (
        <div
          className={`${bgClass} transition-colors duration-300`}
          style={{
            width: `${size}px`,
            height: `${floorHeight}px`,
            position: "absolute",
            transform: `translateZ(-${
              floorHeight / 2
            }px) translateY(${size}px) rotateX(90deg)`,
            transformOrigin: "top center",
            opacity: 0.7,
            borderTop: borderStyle,
            borderBottom: borderStyle,
          borderRight:
            neighborState.right !== NeighborState.linked ? borderStyle : "none",
          borderLeft:
            neighborState.left !== NeighborState.linked ? borderStyle : "none",
          }}
        />
      )}
      {neighborState.left !== NeighborState.linked && (
        <div
          className={`${bgClass} transition-colors duration-300`}
          style={{
            width: `${floorHeight}px`,
            height: `${size}px`,
            position: "absolute",
            transform: `translateZ(-${floorHeight / 2}px) rotateY(-90deg)`,
            transformOrigin: "center left",
            opacity: 0.7,
            borderLeft: borderStyle,
            borderRight: borderStyle,
          borderTop:
            neighborState.top !== NeighborState.linked ? borderStyle : "none",
            borderBottom: 
            neighborState.bottom !== NeighborState.linked ? borderStyle : "none",
          }}
        />
      )}
      {neighborState.right !== NeighborState.linked && (
        <div
          className={`${bgClass} transition-colors duration-300`}
          style={{
            width: `${floorHeight}px`,
            height: `${size}px`,
            position: "absolute",
            transform: `translateZ(-${
              floorHeight / 2
            }px) translateX(${size}px) rotateY(-90deg)`,
            transformOrigin: "center left",
            opacity: 0.7,
            borderLeft: borderStyle,
            borderRight: borderStyle,
          borderTop:
            neighborState.top !== NeighborState.linked ? borderStyle : "none",
            borderBottom: 
            neighborState.bottom !== NeighborState.linked ? borderStyle : "none",
          }}
        />
      )}
    </div>
  );
};

export default FloorGrid;
