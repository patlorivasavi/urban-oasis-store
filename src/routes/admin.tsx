import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useAuth } from "@/context/AuthContext";
import { useEffect } from "react";
import { Package, ClipboardList, LayoutDashboard } from "lucide-react";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
  head: () => ({ meta: [{ title: "Admin — Shoply" }] }),
});

const tabs = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/orders", label: "Orders", icon: ClipboardList },
];

function AdminLayout() {
  const { isAdmin, loading, user } = useAuth();
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) navigate({ to: "/" });
  }, [loading, isAdmin, user, navigate]);

  if (loading || !isAdmin) return <div className="container mx-auto px-4 py-16 text-center text-muted-foreground">Loading...</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Admin</h1>
      <div className="grid lg:grid-cols-[220px_1fr] gap-6">
        <aside className="space-y-1">
          {tabs.map((t) => {
            const active = t.exact ? path === t.to : path.startsWith(t.to);
            return (
              <Link key={t.to} to={t.to} className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm hover:bg-accent ${active ? "bg-accent font-medium" : ""}`}>
                <t.icon className="h-4 w-4" /> {t.label}
              </Link>
            );
          })}
        </aside>
        <section><Outlet /></section>
      </div>
    </div>
  );
}
