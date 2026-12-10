import { auth } from "@/auth";
import { redirect } from "next/navigation";

export async function requireAdmin() {
  const user = (await auth())?.user;
  if (user?.role !== "admin") redirect("/");
  return user;
}

export async function requireStaff() {
  const user = (await auth())?.user;
  if (user?.role !== "admin" && user?.role !== "moderator") redirect("/");
  return user;
}
