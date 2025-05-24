import { useState } from "react";
import Floor from "../../entities/Floor";

interface FloorGridProps {
  floor: Floor;
  quadrantSize: number;
  gradient?: boolean;
}

enum NeighborState {
  linked = "linked",
  edge = "edge",
  foreign = "foreign",
}

const FloorGrid = ({
  floor,
  quadrantSize,
  gradient = false,
}: FloorGridProps) => {
  const { xGridAxisSize, yGridAxisSize, apartments } = floor;
  const [hoveredApartment, setHoveredApartment] = useState<string | null>(null);

  const totalCells = xGridAxisSize * yGridAxisSize;
  const quadrantMap = new Map<number, string>();
  const firstQuadrantMap = new Map<string, number>();

  apartments.forEach((apt) => {
    const sorted = [...apt.quadrants].sort((a, b) => a - b);
    sorted.forEach((q) => quadrantMap.set(q, apt.id));
    if (sorted.length > 0) firstQuadrantMap.set(apt.id, sorted[0]);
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

  const gridStyle = {
    gridTemplateColumns: `repeat(${xGridAxisSize}, ${quadrantSize}px)`,
    gridTemplateRows: `repeat(${yGridAxisSize}, ${quadrantSize}px)`,
    width: quadrantSize * xGridAxisSize,
    height: quadrantSize * yGridAxisSize,
  };

  // gradient overlay style on faces container
  const facesWrapperStyle: React.CSSProperties = gradient
    ? {
        backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, transparent 50%, rgba(0,0,0,0.7) 100%)`,
        backgroundBlendMode: "overlay",
      }
    : {};
  console.log(facesWrapperStyle);
  return (
    <div
      className="absolute"
      style={{
        width: quadrantSize * xGridAxisSize,
        height: quadrantSize * yGridAxisSize,
        transform: `translateX(-50%) translateY(-50%) translateZ(${
          floor.floorIndex * floor.height
        }px)`,
        transformOrigin: "center center",
        transformStyle: "preserve-3d",
      }}
    >
      {/* Faces layer with optional full-floor gradient */}
      <div
        className="grid"
        style={{
          ...gridStyle,
          ...facesWrapperStyle,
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
            <div
              key={`face-wrap-${q}`}
              className="relative"
              style={{ transformStyle: "preserve-3d" }}
              onMouseEnter={() => setHoveredApartment(aptId || null)}
              onMouseLeave={() => setHoveredApartment(null)}
            >
              <QuadrantFaces
                size={quadrantSize}
                floorHeight={floor.height}
                aptId={aptId}
                isFirst={!!isFirst}
                isHovered={aptId === hoveredApartment}
                hoverBgClass="bg-cyan-700"
                onHover={setHoveredApartment}
                neighborState={neighborStates}
              />
            </div>
          );
        })}
      </div>

      {/* Walls layer */}
      <div
        className="grid"
        style={{
          ...gridStyle,
          position: "absolute",
          top: 0,
          left: 0,
          pointerEvents: "auto",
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
            <div
              key={`wall-wrap-${q}`}
              className="relative"
              style={{ transformStyle: "preserve-3d" }}
              onMouseEnter={() => setHoveredApartment(aptId || null)}
              onMouseLeave={() => setHoveredApartment(null)}
            >
              <QuadrantWalls
                isFirst={isFirst}
                size={quadrantSize}
                floorHeight={floor.height}
                aptId={aptId}
                isHovered={aptId === hoveredApartment}
                hoverBgClass="bg-cyan-700"
                onHover={setHoveredApartment}
                neighborState={neighborStates}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface QuadrantFacesProps {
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
  /** Apply a vertical fade gradient from opaque at edges to transparent at middle */
  gradientEnabled?: boolean;
}
const generateEdgeGradients = (
  neighborState: QuadrantFacesProps["neighborState"],
  edgeColor: string
) => {
  const gradients: string[] = [];

  if (neighborState.top === NeighborState.edge) {
    gradients.push(
      `linear-gradient(to bottom, ${edgeColor} 0%, transparent 100%)`
    );
  }
  if (neighborState.right === NeighborState.edge) {
    gradients.push(
      `linear-gradient(to left, ${edgeColor} 0%, transparent 100%)`
    );
  }
  if (neighborState.bottom === NeighborState.edge) {
    gradients.push(
      `linear-gradient(to top, ${edgeColor} 0%, transparent 100%)`
    );
  }
  if (neighborState.left === NeighborState.edge) {
    gradients.push(
      `linear-gradient(to right, ${edgeColor} 0%, transparent 100%)`
    );
  }

  return gradients.join(", ");
};
const borderStyle = "1px dashed #9EF3FC66";

// Renders the top and bottom faces of a quadrant, with optional gradient overlay
export const QuadrantFaces: React.FC<QuadrantFacesProps> = ({
  size,
  floorHeight,
  aptId,
  isFirst,
  isHovered,
  onHover,
  neighborState,
}) => {
  if (!aptId) return null;
  const isOnEdge = Object.values(neighborState).some(
    (state) => state === NeighborState.edge
  );

  // Convert Tailwind classes to hex values (adjust these according to your theme)
  const getEdgeColor = () => {
    if (!isOnEdge) return "transparent";
    if (!aptId) return "#1a1a1a"; // bg-gray-900 equivalent
    return isHovered ? "#0891b2" : "#155e75"; // bg-cyan-700 and bg-cyan-800
  };

  const edgeColor = getEdgeColor();
  const gradients = generateEdgeGradients(neighborState, edgeColor);
  const textColor = aptId ? "text-white" : "text-gray-600";

  return (
    <>
      {/* Top face */}
      <div
        className={`${textColor} transition-colors duration-300 absolute flex items-center justify-center`}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          transform: `translateZ(${floorHeight / 2}px)`,
          opacity: 0.1,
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
          backgroundImage: gradients,
          backgroundColor: "transparent", // Base is transparent
          backgroundBlendMode: "overlay",
        }}
        onMouseEnter={() => onHover(aptId || null)}
        onMouseLeave={() => onHover(null)}
      >
        {isFirst ? aptId : ""}
      </div>

      {/* Bottom face - similar implementation */}
      <div
        className="transition-colors duration-300 absolute"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          transform: `translateZ(-${floorHeight / 2}px)`,
          opacity: 0.1,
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
          backgroundImage: gradients,
          backgroundColor: "transparent",
          backgroundBlendMode: "overlay",
        }}
      />
    </>
  );
};
export const QuadrantWalls: React.FC<QuadrantFacesProps> = ({
  size,
  floorHeight,
  aptId,
  isHovered,
  neighborState,
}) => {
  if (!aptId) return null;
  const getWallColor = (isInner: boolean = false) => {
    if (!aptId) return "#1a1a1a"; // bg-gray-900
    return isHovered ? "#0891b2" : isInner ? "#155F7545" : "#155F7532"; // hoverBgClass and bg-cyan-800
  };

  const getWallStyle = (
    isVertical: boolean,
    outWall: NeighborState,
    leftInWall: NeighborState,
    rightInWall: NeighborState
  ) => {
    const inWallOnEdge =
      leftInWall === NeighborState.edge || rightInWall === NeighborState.edge;
    const outWallOnEdge = outWall === NeighborState.edge;

    // Determine background color and mask
    let backgroundColor = "transparent";
    let maskImage = undefined;
    let webkitMaskImage = undefined;

    if (inWallOnEdge && !outWallOnEdge) {
      backgroundColor = getWallColor(true);
      const direction = isVertical
        ? rightInWall === NeighborState.edge
          ? "to left"
          : "to right"
        : rightInWall === NeighborState.edge
        ? "to bottom"
        : "to top";
      maskImage = `linear-gradient(${direction}, black, transparent)`;
      webkitMaskImage = maskImage; // For cross-browser compatibility
    } else if (outWallOnEdge) {
      backgroundColor = getWallColor();
    }

    return {
      backgroundColor,
      maskImage,
      WebkitMaskImage: webkitMaskImage,
      // Ensure masks are positioned correctly
      maskSize: "cover",
      maskRepeat: "no-repeat",
      maskPosition: "center",
      backgroundBlendMode: "overlay",
    };
  };

  return (
    <>
      {/* Top Wall */}
      {neighborState.top !== NeighborState.linked && (
        <div
          className="transition-colors duration-300 absolute"
          style={{
            width: `${size}px`,
            height: `${floorHeight}px`,
            transform: `translateZ(-${floorHeight / 2}px) rotateX(90deg)`,
            transformOrigin: "top center",
            opacity: 1,
            backfaceVisibility: "hidden",
            borderTop: borderStyle,
            borderBottom: borderStyle,
            borderLeft:
              neighborState.left !== NeighborState.linked
                ? borderStyle
                : "none",
            borderRight:
              neighborState.right !== NeighborState.linked
                ? borderStyle
                : "none",
            ...getWallStyle(
              true,
              neighborState.top,
              neighborState.left,
              neighborState.right
            ),
          }}
        />
      )}

      {/* Bottom Wall */}
      {neighborState.bottom !== NeighborState.linked && (
        <div
          className="transition-colors duration-300 absolute"
          style={{
            width: `${size}px`,
            height: `${floorHeight}px`,
            transform: `translateZ(${
              floorHeight / 2
            }px) translateY(${size}px) rotateX(-90deg)`,
            transformOrigin: "top center",
            opacity: 1,
            backfaceVisibility: "hidden",
            borderTop: borderStyle,
            borderBottom: borderStyle,
            borderLeft:
              neighborState.left !== NeighborState.linked
                ? borderStyle
                : "none",
            borderRight:
              neighborState.right !== NeighborState.linked
                ? borderStyle
                : "none",
            ...getWallStyle(
              true,
              neighborState.bottom,
              neighborState.left,
              neighborState.right
            ),
          }}
        />
      )}

      {/* Left Wall */}
      {neighborState.left !== NeighborState.linked && (
        <div
          className="transition-colors duration-300 absolute"
          style={{
            width: `${floorHeight}px`,
            height: `${size}px`,
            transform: `translateZ(-${floorHeight / 2}px) rotateY(-90deg)`,
            transformOrigin: "center left",
            opacity: 1,
            backfaceVisibility: "hidden",
            borderLeft: borderStyle,
            borderRight: borderStyle,
            borderTop:
              neighborState.top !== NeighborState.linked ? borderStyle : "none",
            borderBottom:
              neighborState.bottom !== NeighborState.linked
                ? borderStyle
                : "none",
            ...getWallStyle(
              false,
              neighborState.left,
              neighborState.bottom,
              neighborState.top
            ),
          }}
        />
      )}

      {/* Right Wall */}
      {neighborState.right !== NeighborState.linked && (
        <div
          className="transition-colors duration-300 absolute"
          style={{
            width: `${floorHeight}px`,
            height: `${size}px`,
            transform: `translateZ(${
              floorHeight / 2
            }px) translateX(${size}px) rotateY(90deg)`,
            transformOrigin: "center left",
            opacity: 1,
            backfaceVisibility: "hidden",
            borderLeft: borderStyle,
            borderRight: borderStyle,
            borderTop:
              neighborState.top !== NeighborState.linked ? borderStyle : "none",
            borderBottom:
              neighborState.bottom !== NeighborState.linked
                ? borderStyle
                : "none",
            ...getWallStyle(
              false,
              neighborState.right,
              neighborState.bottom,
              neighborState.top
            ),
          }}
        />
      )}
    </>
  );
};

export default FloorGrid;
