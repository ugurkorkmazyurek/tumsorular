import {
  BookOpen,
  Car,
  Code2,
  Globe,
  GraduationCap,
  Landmark,
} from "lucide-react";
import type { Category } from "@/lib/types";

interface CategoryIconProps {
  icon: Category["icon"];
  className?: string;
}

export function CategoryIcon({ icon, className = "h-4 w-4" }: CategoryIconProps) {
  switch (icon) {
    case "graduation":
      return <GraduationCap className={className} strokeWidth={1.75} />;
    case "landmark":
      return <Landmark className={className} strokeWidth={1.75} />;
    case "car":
      return <Car className={className} strokeWidth={1.75} />;
    case "book":
      return <BookOpen className={className} strokeWidth={1.75} />;
    case "globe":
      return <Globe className={className} strokeWidth={1.75} />;
    case "code":
      return <Code2 className={className} strokeWidth={1.75} />;
  }
}
