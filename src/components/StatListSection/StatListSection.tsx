import { ArrowRightIcon } from "lucide-react";
import { StatCard, StatCardProps } from "./StatCard";

export const statCardData: StatCardProps[] = [
  {
    value: "75%",
    label: "Invite buyers on a 3D virtual tour of the.",
  },
  {
    value: "25%",
    label: "Explore apartments directly from the 3D map.",
  },
  {
    value: "55%",
    label: "See apartment interiors before construction begins.",
  },
];

export function StatListSection(): JSX.Element {
  return (
    <section className="section-padding bg-surface text-white py-16 flex flex-row h-[600px]">
        <div className="relative flex flex-col items-start justify-center h-full w-2/5">
          <h1 className="text-4xl lg:text-5xl font-light text-white pr-6">
            Grow your business with our support
          </h1>
          <div className="my-8"></div>
          <button className="flex flex-row items-center justify-center gap-2 px-6 py-3 bg-white text-black rounded-full hover:bg-gray-200 transition">
            <p className="-mt-0.5">Contact us</p>
            <ArrowRightIcon size={18} strokeWidth={2}/>
          </button>
        </div>
        <div className="relative w-full h-full lg:w-auto flex justify-center lg:justify-start">
          {statCardData.map((stat, index) => (
            <StatCard key={index} {...stat} />
          ))}
        </div>
    </section>
  );
}
