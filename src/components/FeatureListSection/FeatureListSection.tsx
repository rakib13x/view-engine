import { SectionHeader } from "../Core/SectionHeader";
import { FeatureCard, FeatureCardProps } from "./FeatureCard";
import Feature1 from "../../assets/feature-1.jpg";
import Feature2 from "../../assets/feature-2.png";
import Feature3 from "../../assets/feature-3.png";
import Feature4 from "../../assets/feature-4.jpg";

const featureCards: FeatureCardProps[] = [
  {
    title: "3D view of entire project",
    description:
      "Buyers can interactively explore the entire project in 3D, rotating the full building complex to see its realistic placement within the neighborhood from every angle.",
    imageUrl: Feature1,
    imageContainerClass: "pl-6",
    imageClass: "rounded-tl-3xl",
    gradientXPosition: "right",
    gradientYPosition: "bottom",
  },
  {
    title: "Apartment 3D model",
    description:
      "A rotating 3D model uniquely showcases apartments, featuring a top-down view, axonometric perspective, and full interior design.",
    imageUrl: Feature2,
    imageContainerClass: "px-20 mt-3",
  },
  {
    title: "Apartment virtual tour",
    description:
      "Invite buyers on a 3D virtual tour of the apartment, guiding them through an immersive experience that accelerates sales.",
    imageUrl: Feature3,
    imageContainerClass: "px-12 mt-9",
  },
  {
    title: "On-Building Apartment Search",
    description:
      "With one click, users can select an apartment directly from the building and instantly view its details, making exploring multiple flats effortless and enjoyable.",
    imageUrl: Feature4,
    imageContainerClass: "mr-6",
    imageClass: "rounded-tr-3xl -mb-6",
    gradientXPosition: "left",
    gradientYPosition: "bottom",
  },
];

export function FeatureListSection(): JSX.Element {
  return (
    <section className="py-20 bg-gray-50 text-black px-8 lg:px-32">
      <SectionHeader
        eyebrow="For online sales and office use"
        title="Showcase the full potential of your project"
      />
      <div className="my-20"></div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {featureCards.map((card, index) => (
          <FeatureCard key={index} {...card} />
        ))}
      </div>
    </section>
  );
}
