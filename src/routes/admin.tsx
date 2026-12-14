import { createFileRoute } from "@tanstack/react-router";

import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { pageMeta } from "@/i18n/helpers";

export const Route = createFileRoute("/admin")({
  head: () => pageMeta("admin.title", "admin.translationDescription"),
  component: AdminDashboard,
});
