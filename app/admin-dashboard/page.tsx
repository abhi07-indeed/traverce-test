import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getAdminOverview } from "./data";
import ItemTile from "@/components/ui/custom/ItemTile";
import {
  Building2,
  Clock,
  GraduationCap,
  LayoutGrid,
  Scroll,
  UserRoundShield,
  Users,
} from "lucide-react";

const itemTiles = [
  {
    icon: <Users />,
    title: "Users",
    description: "Manage users and roles",
    redirectTo: "/admin-dashboard/manage/users",
  },
  {
    icon: <Scroll />,
    title: "Suggestions",
    description: "Manage user suggestions",
    redirectTo: "/admin-dashboard/manage/suggestions",
  },
  {
    icon: <GraduationCap />,
    title: "Faculty Data",
    description: "Manage faculty records",
    redirectTo: "/admin-dashboard/manage/faculty-data",
  },
  {
    icon: <Building2 />,
    title: "Office Data",
    description: "Manage office records",
    redirectTo: "/admin-dashboard/manage/office-data",
  },
];

export default async function AdminDashboardPage() {
  const overview = await getAdminOverview();
  const isAdmin = overview.role === "admin";
  const visibleItemTiles = isAdmin
    ? itemTiles
    : itemTiles.filter((item) => item.redirectTo !== "/admin-dashboard/manage/users");

  const metrics = [
    {
      label: "Pending review",
      value: overview.pending,
      icon: Clock,
      cardClassName: "col-span-2 bg-primary text-primary-foreground",
      iconClassName: "text-primary-foreground",
      valueClassName: "text-5xl",
    },
    ...(isAdmin
      ? [
          {
            label: "Users",
            value: overview.users,
            icon: Users,
            cardClassName: "col-span-1",
            iconClassName: "text-muted-foreground",
            valueClassName: "text-3xl",
          },
        ]
      : []),
    {
      label: "Suggestions",
      value: overview.suggestions,
      icon: Scroll,
      cardClassName: isAdmin ? "col-span-1" : "col-span-2",
      iconClassName: "text-muted-foreground",
      valueClassName: "text-3xl",
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
      <div className="flex items-center gap-2.5">
        <UserRoundShield className="size-7 shrink-0" />
        <h1 className="font-head text-2xl sm:text-3xl">
          {isAdmin ? "Admin Dashboard" : "Moderator Dashboard"}
        </h1>
      </div>

      <section
        aria-label="Metrics"
        className="grid grid-cols-2 gap-3 md:grid-cols-4"
      >
        {metrics.map(
          ({
            label,
            value,
            icon: Icon,
            cardClassName,
            iconClassName,
            valueClassName,
          }) => (
            <Card
              key={label}
              className={`${cardClassName} min-h-32 justify-between`}
            >
              <CardHeader>
                <CardTitle className="font-head text-sm">{label}</CardTitle>
                <CardAction>
                  <Icon className={`size-5 ${iconClassName}`} />
                </CardAction>
              </CardHeader>
              <CardContent>
                <p className={`font-head ${valueClassName}`}>
                  {value.toLocaleString()}
                </p>
              </CardContent>
            </Card>
          )
        )}
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <LayoutGrid className="size-5 shrink-0" />
          <h2 className="font-head text-xl">Manage</h2>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {visibleItemTiles.map((item) => (
            <ItemTile
              key={item.title}
              item={item}
              redirectTo={item.redirectTo}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
