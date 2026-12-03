import CampusNavigator from "@/components/ui/custom/CampusNavigator";

export default async function NavigationPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const initialTo = typeof params.to === "string" ? params.to : undefined;
  const initialFrom = typeof params.from === "string" ? params.from : undefined;

  return (
    <main className="flex-1 py-2">
      <CampusNavigator
        key={`${initialTo ?? ""}|${initialFrom ?? ""}`}
        initialTo={initialTo}
        initialFrom={initialFrom}
      />
    </main>
  );
}
