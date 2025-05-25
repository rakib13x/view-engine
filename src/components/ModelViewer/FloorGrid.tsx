import { useState } from "react";
import { NeighborState } from "./BuildingViewer";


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
const borderStyle = "1px dashed #FFFFFFFF";
const borderStyleFaces = "1px dashed #9EF3FCB0";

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

  // Helper function for border logic
  const getBorder = (state: NeighborState) => 
    state === NeighborState.edge ? borderStyleFaces : "none";

  const getEdgeColor = () => {
    if (!isOnEdge) return "transparent";
    if (!aptId) return "#1a1a1a";
    return isHovered ? "#00FF00" : "#0090BBFF";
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
          borderTop: getBorder(neighborState.top),
          borderRight: getBorder(neighborState.right),
          borderBottom: getBorder(neighborState.bottom),
          borderLeft: getBorder(neighborState.left),
          backgroundImage: gradients,
          backgroundColor: "transparent",
          backgroundBlendMode: "overlay",
        }}
        onMouseEnter={() => onHover(aptId || null)}
        onMouseLeave={() => onHover(null)}
      >
        {isFirst ? aptId : ""}
      </div>

      {/* Bottom face */}
      <div
        className="transition-colors duration-300 absolute"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          transform: `translateZ(-${floorHeight / 2}px)`,
          opacity: 0.1,
          borderTop: getBorder(neighborState.top),
          borderRight: getBorder(neighborState.right),
          borderBottom: getBorder(neighborState.bottom),
          borderLeft: getBorder(neighborState.left),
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
    if (!aptId) return "#1a1a1a";
    return isHovered ? "#00C100FF" : isInner ? "#000000FF" : "#000000FF";
  };

  // Helper function to determine border style
  const getBorder = (state: NeighborState) => 
    state === NeighborState.edge || state !== NeighborState.linked ? borderStyle : "none";

  const getWallStyle = (
    isVertical: boolean,
    outWall: NeighborState,
    leftInWall: NeighborState,
    rightInWall: NeighborState
  ) => {
    const inWallOnEdge =
      leftInWall === NeighborState.edge || rightInWall === NeighborState.edge;
    const outWallOnEdge = outWall === NeighborState.edge;

    let backgroundColor = "transparent";
    let maskImage, webkitMaskImage;

    if (inWallOnEdge && !outWallOnEdge) {
      backgroundColor = getWallColor(true);
      const direction = isVertical
        ? rightInWall === NeighborState.edge ? "to left" : "to right"
        : rightInWall === NeighborState.edge ? "to bottom" : "to top";
      maskImage = `linear-gradient(${direction}, black, transparent)`;
      webkitMaskImage = maskImage;
    } else if (outWallOnEdge) {
      backgroundColor = getWallColor();
    }

    return {
      backgroundColor,
      maskImage,
      WebkitMaskImage: webkitMaskImage,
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
            borderTop: getBorder(neighborState.top),
            borderBottom: getBorder(neighborState.top),
            borderLeft: getBorder(neighborState.left),
            borderRight: getBorder(neighborState.right),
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
            transform: `translateZ(${floorHeight/2}px) translateY(${size}px) rotateX(-90deg)`,
            transformOrigin: "top center",
            opacity: 1,
            backfaceVisibility: "hidden",
            borderTop: getBorder(neighborState.bottom),
            borderBottom: getBorder(neighborState.bottom),
            borderLeft: getBorder(neighborState.left),
            borderRight: getBorder(neighborState.right),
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
            transform: `translateZ(-${floorHeight/2}px) rotateY(-90deg)`,
            transformOrigin: "center left",
            opacity: 1,
            backfaceVisibility: "hidden",
            borderLeft: getBorder(neighborState.left),
            borderRight: getBorder(neighborState.left),
            borderTop: getBorder(neighborState.top),
            borderBottom: getBorder(neighborState.bottom),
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
            transform: `translateZ(${floorHeight/2}px) translateX(${size}px) rotateY(90deg)`,
            transformOrigin: "center left",
            opacity: 1,
            backfaceVisibility: "hidden",
            borderLeft: getBorder(neighborState.right),
            borderRight: getBorder(neighborState.right),
            borderTop: getBorder(neighborState.top),
            borderBottom: getBorder(neighborState.bottom),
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