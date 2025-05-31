import React, { CSSProperties, FC } from "react";
import { NeighborState } from "./BuildingViewer";

/**
 * --------------------------------------------------------------------------
 * VISUALIZATION CONSTANTS: Colors, borders, and other shareable values
 * --------------------------------------------------------------------------
 */
export const COLORS = {
  // When there is no apartment ID (empty lot)
  emptyFill: "#1a1a1a",

  // Face backgrounds
  faceBottomFill: "#000000FF", // translucent cyan
  faceEdgeHighlightDefault: "#000000FF", // blueish
  faceEdgeHighlightHover: "#009708FF", // bright green

  // Wall base gradients and fills
  wallBaseDefault: "#000000FF", // bright green
  wallBaseHover: "#009C00FF", // darker green
  wallInnerDefault: "#000000FF", // lighter green

  // Mask gradient stops (always black → transparent)
  maskGradientStart: "black",
  maskGradientEnd: "transparent",
};

export const BORDERS = {
  outer: "2px dashed #FFFFFFFF",
};

/**
 * --------------------------------------------------------------------------
 * SHARED TYPES: Used across both Transform and Visual logic utilities
 * --------------------------------------------------------------------------
 */
export type WallSide = "top" | "right" | "bottom" | "left";
export type NeighborMap = Record<WallSide, NeighborState>;

/**
 * --------------------------------------------------------------------------
 * TRANSFORM LOGIC: Handles geometry-related transformations for faces and walls
 * --------------------------------------------------------------------------
 */

/**
 * Check if any neighbor is on the building edge.
 */
const hasNeighborOnEdge = (neighborState: NeighborMap): boolean =>
  Object.values(neighborState).some((state) => state === NeighborState.edge);

/**
 * Generate face transform properties: translateZ for top face, rotation for walls.
 */
const TransformUtils = {
  getFaceTransform: (floorHeight: number): string =>
    `translateZ(${floorHeight}px)`,

  getWallTransform: {
    top: () => "rotateX(90deg)",
    bottom: () => "rotateX(-90deg)",
    left: () => "rotateY(-90deg)",
    right: () => "rotateY(90deg)",
  },

  getWallPositionProps: (side: WallSide) => {
    if (side === "top")
      return { top: 0, left: 0, transformOrigin: "top center" };
    if (side === "bottom")
      return { bottom: 0, left: 0, transformOrigin: "bottom center" };
    if (side === "left")
      return { bottom: 0, left: 0, transformOrigin: "center left" };
    if (side === "right")
      return { bottom: 0, right: 0, transformOrigin: "center right" };
    return {};
  },
};

/**
 * --------------------------------------------------------------------------
 * VISUAL LOGIC: Handles colors, borders, gradients, and masking for faces/walls
 * --------------------------------------------------------------------------
 */
const VisualUtils = {
  OUTER_BORDER: BORDERS.outer,

  /** Determine border CSS based on neighbor state */
  getBorderStyle: (state: NeighborState): string =>
    state === NeighborState.edge ? VisualUtils.OUTER_BORDER : "none",

  /** Compute edge highlight color */
  computeEdgeColor: (
    hasEdgeNeighbor: boolean,
    aptId: string,
    isHovered: boolean
  ): string => {
    if (!hasEdgeNeighbor) {
      return "transparent";
    }
    if (!aptId) {
      return COLORS.emptyFill;
    }
    return isHovered
      ? COLORS.faceEdgeHighlightHover
      : COLORS.faceEdgeHighlightDefault;
  },

  /** Generate gradient overlays for any face edges */
  generateEdgeGradients: (
    neighborState: NeighborMap,
    edgeColor: string
  ): string => {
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
  },

  /** Create inline style for a face (top or bottom) */
  createFaceStyle: (
    neighborState: NeighborMap,
    floorHeight: number,
    aptId: string,
    isHovered: boolean,
    isTopFace: boolean
  ): CSSProperties => {
    const onEdge = hasNeighborOnEdge(neighborState);
    const edgeColor = VisualUtils.computeEdgeColor(onEdge, aptId, isHovered);
    const gradients = VisualUtils.generateEdgeGradients(
      neighborState,
      edgeColor
    );

    const borderProps = {
      borderTop: VisualUtils.getBorderStyle(neighborState.top),
      borderRight: VisualUtils.getBorderStyle(neighborState.right),
      borderBottom: VisualUtils.getBorderStyle(neighborState.bottom),
      borderLeft: VisualUtils.getBorderStyle(neighborState.left),
    };

    if (isTopFace) {
      return {
        transform: TransformUtils.getFaceTransform(floorHeight),
        opacity: 1,
        top: 0,
        left: 0,
        backgroundImage: gradients,
        backgroundBlendMode: "overlay",
        ...borderProps,
      };
    }

    // Bottom face: solid translucent cyan + same gradients for edge overlay
    return {
      opacity: 1,
      top: 0,
      left: 0,
      backgroundImage: gradients,
      backgroundBlendMode: "overlay",
      ...borderProps,
    };
  },

  /** Compute inline style for a wall */
  computeWallStyle: (
    side: WallSide,
    neighborState: NeighborMap,
    floorHeight: number,
    aptId: string,
    isHovered: boolean
  ): CSSProperties => {
    const outWallState = neighborState[side];

    // For each wall, these are the two “in-wall” neighbors we care about:
    const linkedSides = {
      top: ["left", "right"],
      bottom: ["left", "right"],
      left: ["bottom", "top"],
      right: ["bottom", "top"],
    } as const;

    const [firstIn, secondIn] = linkedSides[side];
    const isOutEdge = outWallState === NeighborState.edge;
    const isInEdge =
      neighborState[firstIn] === NeighborState.edge ||
      neighborState[secondIn] === NeighborState.edge;

    // Determine colors based on aptId + hover
    const baseColor = !aptId
      ? COLORS.emptyFill
      : isHovered
      ? COLORS.wallBaseHover
      : COLORS.wallBaseDefault;
    const innerColor = !aptId
      ? COLORS.emptyFill
      : isHovered
      ? COLORS.wallBaseHover
      : COLORS.wallInnerDefault;

    let backgroundColor = "transparent";
    let maskImage: string | undefined;
    let webkitMaskImage: string | undefined;

    if (isInEdge && !isOutEdge) {
      backgroundColor = innerColor;

      // Decide gradient‐direction by looking at which of the two “in‐wall” neighbors is an edge
      let direction: string;
      if (side === "top" || side === "bottom") {
        // “Top” and “Bottom” walls are horizontal strips → gradients go left ↔ right
        // If the left neighbor is an edge, gradient should be “to right”; else “to left”
        direction =
          neighborState.left === NeighborState.edge ? "to right" : "to left";
      } else {
        // “Left” and “Right” walls are vertical strips → gradients go up ↔ down
        // If the top neighbor is an edge, gradient should be “to bottom”; else “to top”
        direction =
          neighborState.top === NeighborState.edge ? "to bottom" : "to top";
      }

      maskImage = `linear-gradient(${direction}, ${COLORS.maskGradientStart}, ${COLORS.maskGradientEnd})`;
      webkitMaskImage = maskImage;
    } else if (isOutEdge) {
      backgroundColor = baseColor;
    }

    const borderBorder = (state: NeighborState) =>
      state === NeighborState.edge || state !== NeighborState.linked
        ? VisualUtils.OUTER_BORDER
        : "none";

    return {
      width:
        side === "left" || side === "right"
          ? `calc(${floorHeight}px + 1px)`
          : "calc(100% + 1px)",
      height:
        side === "top" || side === "bottom"
          ? `calc(${floorHeight}px + 1px)`
          : "calc(100% + 1px)",
      transform: TransformUtils.getWallTransform[side](),
      opacity: 1,
      backfaceVisibility: "hidden",

      // Adjust borders so that walls touching an edge always use OUTER_BORDER
      borderTop:
        side === "bottom"
          ? VisualUtils.OUTER_BORDER
          : borderBorder(neighborState.top),
      borderBottom:
        side === "left"
          ? VisualUtils.OUTER_BORDER
          : borderBorder(neighborState.bottom),
      borderLeft:
        side === "right"
          ? VisualUtils.OUTER_BORDER
          : borderBorder(neighborState.left),
      borderRight:
        side === "top"
          ? VisualUtils.OUTER_BORDER
          : borderBorder(neighborState.right),

      backgroundColor,
      maskImage,
      WebkitMaskImage: webkitMaskImage,
      maskSize: "cover",
      maskRepeat: "no-repeat",
      maskPosition: "center",
      backgroundBlendMode: "overlay",
      ...TransformUtils.getWallPositionProps(side),
    };
  },
};

/** Reusable hover event props */
const hoverEvents = (
  aptId: string | null,
  onHover: QuadrantProps["onHover"]
) => ({
  onMouseEnter: () => onHover(aptId),
  onMouseLeave: () => onHover(null),
});

/**
 * Props shared by QuadrantFaces and QuadrantWalls.
 */
interface QuadrantProps {
  floorHeight: number;
  aptId: string;
  isHovered: boolean;
  hoverBgClass: string;
  onHover: (aptId: string | null) => void;
  neighborState: NeighborMap;
  gradientEnabled?: boolean;
}

/**
 * Renders top and bottom faces of a quadrant, using separate transform and visual logic.
 */
export const QuadrantFaces: FC<QuadrantProps> = ({
  floorHeight,
  aptId,
  isHovered,
  onHover,
  neighborState,
}) => {
  return (
    <div
      className="w-full h-full absolute aspect-square"
      style={{ transformStyle: "preserve-3d" }}
    >
      {/* Top face */}
      <div
        className="transition-colors duration-300 absolute w-full h-full"
        style={VisualUtils.createFaceStyle(
          neighborState,
          floorHeight,
          aptId,
          isHovered,
          true
        )}
        {...hoverEvents(aptId || null, onHover)}
      />

      {/* Bottom face */}
      <div
        className="transition-colors duration-300 absolute w-full h-full"
        style={VisualUtils.createFaceStyle(
          neighborState,
          floorHeight,
          aptId,
          isHovered,
          false
        )}
        {...hoverEvents(aptId || null, onHover)}
      />
    </div>
  );
};

/**
 * Renders walls of a quadrant; each wall uses transform logic from TransformUtils and visual logic from VisualUtils.
 */
export const QuadrantWalls: FC<QuadrantProps> = ({
  onHover,
  floorHeight,
  aptId,
  isHovered,
  neighborState,
}) => {
  if (!aptId) return null;

  return (
    <div
      className="w-full h-full absolute aspect-square"
      style={{ transformStyle: "preserve-3d" }}
    >
      {(["top", "bottom", "left", "right"] as const).map((side) =>
        neighborState[side] !== NeighborState.linked ? (
          <div
            key={side}
            className="transition-colors duration-300 absolute"
            style={VisualUtils.computeWallStyle(
              side,
              neighborState,
              floorHeight,
              aptId,
              isHovered
            )}
            {...hoverEvents(aptId || null, onHover)}
          />
        ) : null
      )}
    </div>
  );
};

/**
 * Notes on Separation of Concerns:
 * - All geometry and transform-related methods reside in TransformUtils.
 * - All styling (borders, colors, gradients, masking) reside in VisualUtils.
 * - All literal hex codes and border strings are now up top in COLORS / BORDERS.
 * - QuadrantFaces and QuadrantWalls simply coordinate between transform + visual logic.
 */
