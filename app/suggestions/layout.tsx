import { Separator } from "@base-ui/react";
import AppHeader from "../test-ui/_components/AppHeader";

export default function UILayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <AppHeader />
      <Separator />
      {children}
    </div>
  );
}