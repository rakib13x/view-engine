import { ArrowRightIcon } from "lucide-react";
import heroImg from "../../assets/hero.png";

export function HeroSection(): JSX.Element {
  return (
    <section
      className="relative h-[800px] bg-cover bg-center section-padding bg-surface text-white py-16"
      style={{ backgroundImage: `url(${heroImg})` }}
    >
        <div className="relative flex flex-col items-start justify-center h-full w-3/4">
          <h1 className="text-4xl lg:text-6xl font-light text-white">
            Interactive 3D sales application for real estate
          </h1>
          <div className="my-12"></div>
          <button className="flex flex-row items-center justify-center gap-2 px-6 py-3 bg-white text-black rounded-full hover:bg-gray-200 transition">
            <p className="-mt-0.5">Contact us</p>
            <ArrowRightIcon size={18} strokeWidth={2}/>
          </button>
        </div>
      <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-b from-transparent to-surface pointer-events-none" />
    </section>
  );
}
