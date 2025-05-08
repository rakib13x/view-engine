import React from "react";

/**
 * A TSX component that renders X (red), Y (green), and Z (blue) axes
 * in 3D space to help visualize transform operations, using Tailwind CSS.
 */
const AxisWidget: React.FC = () => (
    <div className="absolute top-1/2 left-1/2 w-0 h-0 [transform-style:preserve-3d]">
      <div
        className="absolute w-[200px] h-[2px] top-[-1px] left-0 origin-[0_0_0] transform-gpu bg-red-500 [transform:translateX(0)]"
      />
      <div
        className="absolute w-[200px] h-[2px] top-[-1px] left-0 origin-[0_0_0] transform-gpu bg-green-500 [transform:rotateZ(90deg)_translateX(0)]"
      />
      <div
        className="absolute w-[200px] h-[2px] top-[-1px] left-0 origin-[0_0_0] transform-gpu bg-blue-500 [transform:rotateY(90deg)_translateX(0)_translateX(-200px)]"
      />
    </div>
);

export default AxisWidget;
