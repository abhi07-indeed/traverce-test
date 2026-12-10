import FacultyDirectory from "@/components/ui/custom/FacultyDirectory";
import { FACULTY_CABINS } from "@/lib/data/faculty";

export default function FacultyPage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold sm:text-3xl">Faculty</h1>
      </div>
      <FacultyDirectory cabins={FACULTY_CABINS} />
    </div>
  );
}
