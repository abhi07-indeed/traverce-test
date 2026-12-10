import Link from "next/link";
import {
  ArrowLeft,
  Shield,
  ShieldCheck,
  ShieldPlus,
  UserRound,
  Users,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import ConfirmDeleteButton from "@/components/ui/custom/ConfirmDeleteButton";
import { Item } from "@/components/ui/item";
import { getAdminUsers } from "../../data";
import { deleteUser, setUserRole } from "../../actions";
import { cn } from "@/lib/utils";

const roleConfig = {
  user: {
    variant: "outline" as const,
    icon: UserRound,
    className: "",
    actionLabel: "Set user",
    buttonVariant: "outline" as const,
  },
  moderator: {
    variant: "outline" as const,
    icon: Shield,
    className: "bg-blue-300 text-blue-950",
    actionLabel: "Make mod",
    buttonVariant: "secondary" as const,
  },
  admin: {
    variant: "default" as const,
    icon: ShieldCheck,
    className: "",
    actionLabel: "Make admin",
    buttonVariant: "default" as const,
  },
};

const assignableRoles = ["user", "moderator", "admin"] as const;

export default async function ManageUsersPage() {
  const { adminId, users } = await getAdminUsers();

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div className="flex items-center gap-3">
        <Button
          render={<Link href="/admin-dashboard" />}
          nativeButton={false}
          variant="outline"
          size="icon-sm"
          aria-label="Back to admin dashboard"
        >
          <ArrowLeft />
        </Button>
        <h1 className="text-2xl font-semibold sm:text-3xl">Manage users</h1>
      </div>

      {users.length ? (
        <div className="flex flex-col gap-3">
          {users.map((user) => {
            const currentRole =
              user.role in roleConfig
                ? (user.role as keyof typeof roleConfig)
                : "user";
            const roleMeta = roleConfig[currentRole];
            const RoleIcon = roleMeta.icon;

            return (
              <Item
                key={user.id}
                variant="outline"
                className="flex-col items-stretch gap-3 bg-card px-4 py-3 shadow-md sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <Avatar>
                    <AvatarImage src={user.image ?? undefined} />
                    <AvatarFallback>
                      <UserRound className="size-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="truncate font-bold">
                        {user.name ?? "Unnamed user"}
                      </span>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={roleMeta.variant}
                          className={cn("capitalize", roleMeta.className)}
                        >
                          <RoleIcon />
                          {user.role}
                        </Badge>
                        {user.id === adminId && (
                          <Badge variant="secondary">You</Badge>
                        )}
                      </div>
                    </div>
                    {user.email && (
                      <p className="break-all text-sm text-muted-foreground sm:truncate">
                        {user.email}
                      </p>
                    )}
                  </div>
                </div>

                {user.id !== adminId && (
                  <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                    {assignableRoles
                      .filter((role) => role !== currentRole)
                      .map((targetRole) => {
                        const target = roleConfig[targetRole];
                        const TargetIcon =
                          targetRole === "admin" ? ShieldPlus : target.icon;

                        return (
                          <form key={targetRole} action={setUserRole}>
                            <input type="hidden" name="userId" value={user.id} />
                            <input
                              type="hidden"
                              name="role"
                              value={targetRole}
                            />
                            <Button
                              type="submit"
                              size="sm"
                              variant={target.buttonVariant}
                            >
                              <TargetIcon />
                              {target.actionLabel}
                            </Button>
                          </form>
                        );
                      })}
                    <ConfirmDeleteButton
                      action={deleteUser}
                      fields={{ userId: user.id }}
                      title="Delete user?"
                      description={`This permanently deletes ${user.name ?? user.email ?? "this user"}.`}
                      size="icon-sm"
                      ariaLabel="Delete user"
                      className="ml-auto sm:ml-0"
                    />
                  </div>
                )}
              </Item>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="flex items-center gap-2 text-muted-foreground">
            <Users className="size-4" />
            No users found.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
