import { ArrowRightIcon } from "lucide-react";
import heroImg from "../../assets/viewengine_hero.jpg";

export function HeroSection(): JSX.Element {
  return (
    <section
      className="relative h-[800px] bg-cover bg-left-top section-padding bg-surface text-white py-16"
      style={{ backgroundImage: `url(${heroImg})` }}
    >
      {/* <div className="absolute bottom-0 left-0 w-full h-full bg-gradient-to-b from-transparent to-[#d3d7e3] pointer-events-none" /> */}
        <div className="relative flex flex-col items-start justify-center h-full w-3/4">
          <h1 className="text-4xl lg:text-6xl font-light text-gray-700">
            Interactive 3D sales application for real estate
          </h1>
          <div className="my-6"></div>
          <button className="flex flex-row items-center justify-center gap-2 px-6 py-3 bg-cyan-500 text-white rounded-full hover:bg-cyan-400 transition">
            <p className="-mt-0.5">Contact us</p>
            <ArrowRightIcon size={18} strokeWidth={2}/>
          </button>
        </div>
    </section>
  );
}
