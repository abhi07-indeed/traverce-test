"use server";

import { revalidatePath } from "next/cache";
import { authDb, supabase } from "@/lib/supabase/server";
import { requireAdmin, requireStaff } from "@/lib/auth/require-admin";

const suggestionStatuses = [
  "pending",
  "approved",
  "declined",
  "archived",
] as const;

const userRoles = ["user", "moderator", "admin"] as const;

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function setSuggestionStatus(formData: FormData) {
  await requireStaff();
  const id = Number(formData.get("id"));
  const status = formData.get("status");

  if (
    !Number.isSafeInteger(id) ||
    id <= 0 ||
    typeof status !== "string" ||
    !suggestionStatuses.includes(status as (typeof suggestionStatuses)[number])
  ) {
    return;
  }

  const { error } = await supabase
    .from("suggestions")
    .update({ status })
    .eq("id", id);

  if (error) throw new Error("Could not update the suggestion.");
  revalidatePath("/admin-dashboard");
  revalidatePath("/admin-dashboard/manage/suggestions");
  revalidatePath("/suggestions");
}

export async function deleteSuggestion(formData: FormData) {
  await requireStaff();
  const id = Number(formData.get("id"));

  if (!Number.isSafeInteger(id) || id <= 0) {
    return;
  }

  const { error } = await supabase.from("suggestions").delete().eq("id", id);

  if (error) throw new Error("Could not delete the suggestion.");
  revalidatePath("/admin-dashboard");
  revalidatePath("/admin-dashboard/manage/suggestions");
  revalidatePath("/suggestions");
}

export async function setUserRole(formData: FormData) {
  const admin = await requireAdmin();
  const userId = formData.get("userId");
  const role = formData.get("role");

  if (
    typeof userId !== "string" ||
    !uuidPattern.test(userId) ||
    userId === admin.id ||
    typeof role !== "string" ||
    !userRoles.includes(role as (typeof userRoles)[number])
  ) {
    return;
  }

  const { error } = await authDb
    .from("users")
    .update({ role })
    .eq("id", userId);

  if (error) throw new Error("Could not update the user role.");
  revalidatePath("/admin-dashboard");
  revalidatePath("/admin-dashboard/manage/users");
}

export async function deleteUser(formData: FormData) {
  const admin = await requireAdmin();
  const userId = formData.get("userId");

  if (
    typeof userId !== "string" ||
    !uuidPattern.test(userId) ||
    userId === admin.id
  ) {
    return;
  }

  const { error } = await authDb.from("users").delete().eq("id", userId);

  if (error) throw new Error("Could not delete the user.");
  revalidatePath("/admin-dashboard");
  revalidatePath("/admin-dashboard/manage/users");
}
