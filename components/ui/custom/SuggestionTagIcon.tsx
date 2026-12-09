import {
  BuildingIcon,
  Asterisk,
  UserRoundIcon,
  Clock3,
  Tag,
  Houses,
} from "lucide-react";

const icons = {
  faculty: UserRoundIcon,
  cabin: Houses,
  time: Clock3,
  office: BuildingIcon,
  general: Asterisk,
};

export default function SuggestionTagIcon({ tag }: { tag: string }) {
  const Icon = icons[tag.toLowerCase() as keyof typeof icons] ?? Tag;
  return <Icon className="size-3" />;
}
