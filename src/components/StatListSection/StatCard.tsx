export interface StatCardProps {
  value: string;
  label: string;
}

export function StatCard({ value, label }: StatCardProps): JSX.Element {
  return (
    <div className="relative h-full pr-4 w-1/3">
      <div className="absolute top-0 left-0 h-full w-0.5 separator-gradient shadow-lg shadow-black/50"></div>
      <div className="mt-16">
        <span className="text-6xl lg:text-9xl font-light block mb-2 bg-gradient-to-r from-gray-300 to-gray-400 bg-clip-text text-transparent">
          {value}
        </span>
      </div>
      <p className="pl-6 max-w-xs pr-12 text-lg font-light tracking-wide">
        {label}
      </p>
    </div>
  );
}
