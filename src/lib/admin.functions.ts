import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const roleSchema = z.enum(["admin", "editor"]);

async function assertAdministrator(userId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("user_roles")
    .select("id")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("Administrator access is required");
  return supabaseAdmin;
}

export const getAdminTeam = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const supabaseAdmin = await assertAdministrator(context.userId);
    const [{ data: roles, error: rolesError }, { data: users, error: usersError }] =
      await Promise.all([
        supabaseAdmin.from("user_roles").select("id,user_id,role").order("role"),
        supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
      ]);

    if (rolesError) throw rolesError;
    if (usersError) throw usersError;

    const userById = new Map(users.users.map((user) => [user.id, user]));
    return (roles ?? []).map((role) => ({
      id: role.id,
      userId: role.user_id,
      role: role.role,
      email: userById.get(role.user_id)?.email ?? "",
    }));
  });

const teamActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("assign"),
    email: z.string().trim().email().max(254),
    role: roleSchema,
  }),
  z.object({
    action: z.literal("remove"),
    userId: z.string().uuid(),
    role: roleSchema,
  }),
]);

export const manageAdminTeam = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => teamActionSchema.parse(data))
  .handler(async ({ context, data }) => {
    const supabaseAdmin = await assertAdministrator(context.userId);

    if (data.action === "remove") {
      if (data.userId === context.userId) {
        throw new Error("You cannot remove your own role");
      }
      const { error } = await supabaseAdmin
        .from("user_roles")
        .delete()
        .eq("user_id", data.userId)
        .eq("role", data.role);
      if (error) throw error;
      return { status: "removed" as const };
    }

    const email = data.email.toLowerCase();
    const { data: users, error: usersError } = await supabaseAdmin.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    });
    if (usersError) throw usersError;

    let user = users.users.find((candidate) => candidate.email?.toLowerCase() === email);
    if (!user) {
      const { data: invited, error: inviteError } =
        await supabaseAdmin.auth.admin.inviteUserByEmail(email);
      if (inviteError) throw inviteError;
      user = invited.user;
    }
    if (!user) throw new Error("Could not find or invite that account");

    const { error } = await supabaseAdmin
      .from("user_roles")
      .upsert({ user_id: user.id, role: data.role }, { onConflict: "user_id,role" });
    if (error) throw error;
    return { status: "assigned" as const };
  });
