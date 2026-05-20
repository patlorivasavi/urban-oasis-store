import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { DollarSign, Package, ClipboardList, Users } from "lucide-react";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

function AdminDashboard() {
  const { data: stats } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: async () => {
      const [{ count: productCount }, { count: orderCount }, { data: orders }, { count: users }] = await Promise.all([
        supabase.from("products").select("*", { count: "exact", head: true }),
        supabase.from("orders").select("*", { count: "exact", head: true }),
        supabase.from("orders").select("total, created_at, id, status, shipping_name").order("created_at", { ascending: false }).limit(8),
        supabase.from("profiles").select("*", { count: "exact", head: true }),
      ]);
      const revenue = (orders ?? []).filter((o) => o.status !== "cancelled").reduce((s, o) => s + Number(o.total), 0);
      return { productCount: productCount ?? 0, orderCount: orderCount ?? 0, users: users ?? 0, revenue, recent: orders ?? [] };
    },
  });

  const cards = [
    { label: "Revenue", value: `$${stats?.revenue.toFixed(2) ?? "0.00"}`, icon: DollarSign },
    { label: "Orders", value: stats?.orderCount ?? 0, icon: ClipboardList },
    { label: "Products", value: stats?.productCount ?? 0, icon: Package },
    { label: "Users", value: stats?.users ?? 0, icon: Users },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="p-5 border rounded-xl bg-card shadow-soft">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{c.label}</span>
              <c.icon className="h-4 w-4 text-primary" />
            </div>
            <p className="text-2xl font-bold mt-2">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="p-5 border rounded-xl bg-card shadow-soft">
        <h2 className="text-lg font-semibold mb-3">Recent orders</h2>
        {!stats?.recent.length ? <p className="text-sm text-muted-foreground">No orders yet.</p> : (
          <div className="divide-y">
            {stats.recent.map((o) => (
              <div key={o.id} className="py-3 flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium">{o.shipping_name}</p>
                  <p className="text-xs text-muted-foreground">#{o.id.slice(0, 8)} · {new Date(o.created_at).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs px-2 py-1 rounded bg-accent">{o.status}</span>
                  <span className="font-semibold">${Number(o.total).toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
