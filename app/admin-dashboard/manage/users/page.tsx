import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAdminUsers } from "../../data";
import { setUserRole } from "../../actions";

export default async function ManageUsersPage() {
  const { adminId, users } = await getAdminUsers();

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div className="flex items-center gap-2">
        <Button
          render={<Link href="/admin-dashboard" />}
          nativeButton={false}
          variant="outline"
          size="icon-sm"
          aria-label="Back to admin dashboard"
        >
          <ArrowLeft />
        </Button>
        <span>Admin dashboard</span>
      </div>
      <h1 className="font-head text-3xl">Manage users</h1>
      {users.length ? (
        <Table className="min-w-[38rem] bg-card text-left">
          <TableCaption className="sr-only">
            Registered users and their roles
          </TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">User</TableHead>
              <TableHead scope="col">Role</TableHead>
              <TableHead scope="col">Change role</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="max-w-72 whitespace-normal">
                  <p className="font-medium">
                    {user.name ?? "Unnamed user"}
                  </p>
                  <p className="break-all text-sm text-muted-foreground">
                    {user.email}
                  </p>
                </TableCell>
                <TableCell>
                  <Badge
                    variant={user.role === "admin" ? "default" : "outline"}
                  >
                    {user.role}
                  </Badge>
                </TableCell>
                <TableCell>
                  {user.id === adminId ? (
                    <span className="text-sm text-muted-foreground">You</span>
                  ) : (
                    <form
                      action={setUserRole}
                      className="flex items-center gap-2"
                    >
                      <input type="hidden" name="userId" value={user.id} />
                      <label className="sr-only" htmlFor={`role-${user.id}`}>
                        Role for {user.name ?? user.email ?? user.id}
                      </label>
                      <select
                        id={`role-${user.id}`}
                        name="role"
                        defaultValue={user.role}
                        className="h-9 rounded border-2 bg-background px-2"
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                      <Button type="submit" variant="secondary" size="sm">
                        Save
                      </Button>
                    </form>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <Card>
          <CardContent>No users found.</CardContent>
        </Card>
      )}
    </div>
  );
}
