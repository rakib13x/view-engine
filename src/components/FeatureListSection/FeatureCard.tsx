export interface FeatureCardProps {
  title: string;
  description: string;
  imageUrl: string;
  imageClass?: string;
  imageContainerClass?: string;
  gradientXPosition?: "none" | "left" | "right";
  gradientYPosition?: "none" | "top" | "bottom";
}

export function FeatureCard({
  title,
  description,
  imageUrl,
  imageClass = "",
  imageContainerClass = "",
  gradientXPosition = "none",
  gradientYPosition = "none",
}: FeatureCardProps): JSX.Element {
  // Horizontal gradient: from dark → transparent, coming in from left or right
  const gradientXClasses: Record<"none" | "left" | "right", string> = {
    none: "",
    left: "bg-gradient-to-r from-[#121212] via-transparent to-transparent",
    right: "bg-gradient-to-l from-[#121212] via-transparent to-transparent",
  };

  // Vertical gradient: from dark → transparent, coming in from top or bottom
  const gradientYClasses: Record<"none" | "top" | "bottom", string> = {
    none: "",
    top: "bg-gradient-to-b from-[#121212] via-transparent to-transparent",
    bottom: "bg-gradient-to-t from-[#121212] via-transparent to-transparent",
  };

  return (
    <div className="bg-surface-variant rounded-3xl overflow-hidden tracking-wide">
      <div className="p-12">
        <h4 className="text-3xl mb-4">{title}</h4>
        <p className="text-sm">{description}</p>
      </div>
      <div className={`relative ${imageContainerClass}`}>
        <img
          src={imageUrl}
          alt={title}
          className={`w-full object-cover ${imageClass}`}
        />

        {/* horizontal gradient */}
        {gradientXPosition !== "none" && (
          <div
            className={`absolute inset-0 pointer-events-none ${gradientXClasses[gradientXPosition]}`}
          />
        )}

        {/* vertical gradient */}
        {gradientYPosition !== "none" && (
          <div
            className={`absolute inset-0 pointer-events-none ${gradientYClasses[gradientYPosition]}`}
          />
        )}
      </div>
    </div>
  );
}
