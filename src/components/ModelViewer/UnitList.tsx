import { useState } from "react";
import { ChevronDown } from "lucide-react";
import clsx from "clsx";

type Unit = {
  id: string;
  area: number; // Storing as number for sorting
  building: string;
  floor: number;
  rooms: number;
};

export const initialUnits: Unit[] = [
  { id: "A-1", area: 32.5, building: "A", floor: 0, rooms: 1 },
  { id: "A-2", area: 49.5, building: "A", floor: 0, rooms: 2 },
  { id: "A-8", area: 49.5, building: "A", floor: 1, rooms: 2 },
  { id: "A-11", area: 32.5, building: "A", floor: 1, rooms: 1 },
  { id: "A-17", area: 76.5, building: "A", floor: 2, rooms: 3 },
  { id: "B-6", area: 49.5, building: "B", floor: 0, rooms: 2 },
  { id: "B-15", area: 49.5, building: "B", floor: 1, rooms: 2 },
  { id: "B-21", area: 76.5, building: "B", floor: 2, rooms: 3 },
  { id: "B-22", area: 76.5, building: "B", floor: 2, rooms: 3 },
];

type SortKey = keyof Unit;
type SortDirection = "asc" | "desc";

export function UnitList(): JSX.Element {
  const [units, setUnits] = useState(initialUnits);
  const [sortKey, setSortKey] = useState<SortKey>("id");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  const handleSort = (key: SortKey) => {
    const newDirection = sortKey === key && sortDirection === "asc" ? "desc" : "asc";
    setSortKey(key);
    setSortDirection(newDirection);

    const sorted = [...units].sort((a, b) => {
      const aVal = a[key];
      const bVal = b[key];
      if (typeof aVal === "number" && typeof bVal === "number") {
        return newDirection === "asc" ? aVal - bVal : bVal - aVal;
      } else {
        return newDirection === "asc"
          ? String(aVal).localeCompare(String(bVal))
          : String(bVal).localeCompare(String(aVal));
      }
    });

    setUnits(sorted);
  };

  const headers: { label: string; key: SortKey }[] = [
    { label: "ID", key: "id" },
    { label: "Area", key: "area" },
    { label: "Building", key: "building" },
    { label: "Floor", key: "floor" },
    { label: "Rooms", key: "rooms" },
  ];

  return (
    <div className="bg-white text-black w-full rounded-xl">
      <table className="min-w-full text-left text-sm border-separate border-spacing-y-2">
        <thead>
          <tr>
            {headers.map((h) => (
              <th
                key={h.key}
                className="cursor-pointer text-gray-400 hover:text-white pl-2"
                onClick={() => handleSort(h.key)}
              >
                <div className="flex items-center gap-1">
                  {h.label}
                  {sortKey === h.key && (
                    <ChevronDown
                      className={clsx("transition-transform", {
                        "rotate-180": sortDirection === "asc",
                      })}
                      size={14}
                    />
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {units.map((u) => (
            <tr key={u.id} className="bg-gray-50 hover:bg-gray-200 rounded-xl">
              <td className="px-3 py-2 rounded-l-xl flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
                {u.id}
              </td>
              <td>{u.area.toFixed(2)}㎡</td>
              <td>{u.building}</td>
              <td>{u.floor}</td>
              <td className="rounded-r-xl">{u.rooms}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
