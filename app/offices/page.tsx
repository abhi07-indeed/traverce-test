import OfficeDirectory from "@/components/ui/custom/OfficeDirectory";
import { BMSCE_MAIN_CONTACT, BMSCE_OFFICES } from "@/lib/data/offices";

export default function OfficesPage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold sm:text-3xl">Offices</h1>
      </div>
      <OfficeDirectory
        offices={BMSCE_OFFICES}
        mainContact={BMSCE_MAIN_CONTACT}
      />
    </div>
  );
}
