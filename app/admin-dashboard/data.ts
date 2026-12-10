import "server-only";
import { authDb, supabase } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/require-admin";

export async function getAdminOverview() {
  await requireAdmin();

  const [users, suggestions, pending, recent] = await Promise.all([
    authDb.from("users").select("id", { count: "exact", head: true }),
    supabase.from("suggestions").select("id", { count: "exact", head: true }),
    supabase
      .from("suggestions")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("suggestions")
      .select("id, username, description, status, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  for (const result of [users, suggestions, pending, recent]) {
    if (result.error) throw result.error;
  }

  return {
    users: users.count ?? 0,
    suggestions: suggestions.count ?? 0,
    pending: pending.count ?? 0,
    recent: recent.data ?? [],
  };
}

export async function getAdminUsers() {
  const admin = await requireAdmin();
  const { data, error } = await authDb
    .from("users")
    .select("id, name, email, image, role")
    .order("name", { ascending: true });

  if (error) throw error;
  return { adminId: admin.id, users: data ?? [] };
}

export async function getAdminSuggestions() {
  await requireAdmin();
  const { data, error } = await supabase
    .from("suggestions")
    .select(
      "id, username, user_profile, description, tags, status, upvotes, downvotes, created_at"
    )
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}
