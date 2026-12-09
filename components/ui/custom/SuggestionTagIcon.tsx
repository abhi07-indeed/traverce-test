import {
  MenuIcon,
  CompassIcon,
  BuildingIcon,
  ScrollIcon,
  UserRoundIcon,
  Clock3,
  Tag
} from "lucide-react";

const icons = {
  faculty: UserRoundIcon,
  cabin: BuildingIcon,
  time: Clock3,
  office: BuildingIcon,
  general: BuildingIcon,
};

export default function SuggestionTagIcon({ tag }: { tag: string }) {
  const Icon = icons[tag.toLowerCase() as keyof typeof icons] ?? Tag;
  return <Icon aria-hidden="true" className="size-3" />;
}
