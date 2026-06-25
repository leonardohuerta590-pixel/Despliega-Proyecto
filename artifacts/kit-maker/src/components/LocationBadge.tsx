import { MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

interface Location {
  pasillo?: string;
  rack?: string;
  nivel?: string;
  descripcion?: string;
}

interface LocationBadgeProps {
  location: Location;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function LocationBadge({ location, size = "md", className }: LocationBadgeProps) {
  const isLg = size === "lg";
  const isSm = size === "sm";

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 bg-white border border-gray-200 rounded-xl shadow-sm",
        isLg ? "px-5 py-3" : isSm ? "px-2.5 py-1.5" : "px-3 py-2",
        className,
      )}
    >
      <MapPin className={cn("text-red-600 flex-shrink-0", isLg ? "w-5 h-5" : isSm ? "w-3.5 h-3.5" : "w-4 h-4")} />
      <div className={cn("font-bold font-mono tracking-wider", isLg ? "text-base" : isSm ? "text-xs" : "text-sm")}>
        <span className="text-gray-400">{location.pasillo ?? "?"}</span>
        <span className="text-gray-300 mx-1">·</span>
        <span className="text-gray-400">{location.rack ?? "?"}</span>
        <span className="text-gray-300 mx-1">·</span>
        <span className="text-gray-800">{location.nivel ?? "?"}</span>
      </div>
    </div>
  );
}
