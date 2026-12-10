import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAdminOverview } from "./data";
import ItemTile from "@/components/ui/custom/ItemTile";
import {
  Compass,
  UserRound,
  Building,
  Scroll,
  UserRoundShield,
} from "lucide-react";

const itemTiles = [
  {
    icon: <UserRound />,
    title: "Users",
    description: "Manage users and roles",
    redirectTo: "/admin-dashboard/manage/users",
  },
  {
    icon: <Scroll />,
    title: "Suggestions",
    description: "Mange user-made suggestions",
    redirectTo: "/admin-dashboard/manage/suggestions",
  },
  {
    icon: <UserRound />,
    title: "Faculty Data",
    description: "Mange faculty related data",
    redirectTo: "/admin-dashboard/manage/faculty-data",
  },
  {
    icon: <Building />,
    title: "Office Data",
    description: "Manage office related data",
    redirectTo: "/admin-dashboard/manage/office-data",
  },
];

export default async function AdminDashboardPage() {
  const overview = await getAdminOverview();
  const metrics = [
    {
      label: "Pending review",
      value: overview.pending,
      tileClassName: "col-span-2 min-h-36",
      valueClassName: "text-5xl",
    },
    {
      label: "Users",
      value: overview.users,
      tileClassName: "col-span-1 min-h-28",
      valueClassName: "text-3xl",
    },
    {
      label: "Suggestions",
      value: overview.suggestions,
      tileClassName: "col-span-1 min-h-28",
      valueClassName: "text-3xl",
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
      <h1 className="font-head text-2xl">Admin Dashboard</h1>

      <section
        aria-label="Metrics"
        className="grid grid-cols-2 gap-3 md:grid-cols-4"
      >
        {metrics.map(({ label, value, tileClassName, valueClassName }) => (
          <Card key={label} className={`${tileClassName} justify-center`}>
            <CardHeader>
              <CardTitle className="font-head text-sm">{label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`font-head ${valueClassName}`}>
                {value.toLocaleString()}
              </p>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-head text-xl">Manage</h2>
            <Card className="p-4">
          {itemTiles.map((item) => (
            <ItemTile
              key={item.title}
              item={item}
              redirectTo={item.redirectTo}
            />
          ))}
            </Card>


      </section>
    </div>
  );
}
