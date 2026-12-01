import AppHeader from "@/components/ui/custom/AppHeader";
import { Separator } from "@/components/ui/separator";

export default function UILayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <AppHeader />
      <Separator />
      {children}
    </div>
  );
}
