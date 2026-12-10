import Link from "next/link";
import {
  ArrowLeft,
  ShieldCheck,
  ShieldOff,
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
            const isAdmin = user.role === "admin";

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
                      <Badge variant={isAdmin ? "default" : "outline"}>
                        {isAdmin ? <ShieldCheck /> : <UserRound />}
                        {user.role}
                      </Badge>
                      {user.id === adminId && (
                        <Badge variant="secondary">You</Badge>
                      )}
                    </div>
                    {user.email && (
                      <p className="break-all text-sm text-muted-foreground sm:truncate">
                        {user.email}
                      </p>
                    )}
                  </div>
                </div>

                {user.id !== adminId && (
                  <div className="flex items-center gap-2 sm:shrink-0">
                    <form action={setUserRole} className="flex-1 sm:flex-initial">
                      <input type="hidden" name="userId" value={user.id} />
                      <input
                        type="hidden"
                        name="role"
                        value={isAdmin ? "user" : "admin"}
                      />
                      <Button
                        type="submit"
                        size="sm"
                        variant={isAdmin ? "outline" : "default"}
                        className="w-full sm:w-auto"
                      >
                        {isAdmin ? <ShieldOff /> : <ShieldPlus />}
                        {isAdmin ? "Remove admin" : "Make admin"}
                      </Button>
                    </form>
                    <ConfirmDeleteButton
                      action={deleteUser}
                      fields={{ userId: user.id }}
                      title="Delete user?"
                      description={`This permanently deletes ${user.name ?? user.email ?? "this user"}.`}
                      size="icon-sm"
                      ariaLabel="Delete user"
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
