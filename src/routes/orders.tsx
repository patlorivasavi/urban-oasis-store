import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Package } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/orders")({
  component: OrdersPage,
  head: () => ({ meta: [{ title: "My Orders — Shoply" }] }),
});

const statusColor: Record<string, string> = {
  pending: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  confirmed: "bg-blue-500/15 text-blue-700 dark:text-blue-400",
  packed: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400",
  shipped: "bg-purple-500/15 text-purple-700 dark:text-purple-400",
  delivered: "bg-green-500/15 text-green-700 dark:text-green-400",
  cancelled: "bg-red-500/15 text-red-700 dark:text-red-400",
};

function OrdersPage() {
  const { user, loading } = useAuth();
  const qc = useQueryClient();

  const { data: orders, isLoading } = useQuery({
    queryKey: ["orders", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const cancel = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("orders").update({ status: "cancelled" }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["orders"] }); toast.success("Order cancelled"); },
    onError: (e: Error) => toast.error(e.message),
  });

  if (loading) return null;
  if (!user) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-4">Sign in to view your orders</h2>
        <Button asChild className="bg-gradient-primary hover:opacity-90"><Link to="/login">Sign in</Link></Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">My orders</h1>
      {isLoading ? <p>Loading...</p> : !orders?.length ? (
        <div className="text-center py-16 border rounded-xl">
          <Package className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground mb-4">No orders yet.</p>
          <Button asChild className="bg-gradient-primary hover:opacity-90"><Link to="/shop">Start shopping</Link></Button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="border rounded-xl bg-card shadow-soft overflow-hidden">
              <div className="p-4 border-b flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-muted-foreground">Order #{o.id.slice(0, 8)}</p>
                  <p className="text-sm">{new Date(o.created_at).toLocaleString()}</p>
                </div>
                <Badge className={statusColor[o.status]}>{o.status}</Badge>
                <div className="font-bold">${Number(o.total).toFixed(2)}</div>
              </div>
              <div className="p-4 space-y-2">
                {o.order_items?.map((it: { id: string; product_image: string; product_name: string; quantity: number; price: number }) => (
                  <div key={it.id} className="flex items-center gap-3 text-sm">
                    <img src={it.product_image} alt="" className="h-12 w-12 rounded object-cover bg-muted" />
                    <div className="flex-1">{it.product_name}</div>
                    <div className="text-muted-foreground">× {it.quantity}</div>
                    <div className="font-medium">${(Number(it.price) * it.quantity).toFixed(2)}</div>
                  </div>
                ))}
              </div>
              {o.status !== "cancelled" && o.status !== "delivered" && o.status !== "shipped" && (
                <div className="p-4 border-t flex justify-end">
                  <Button variant="outline" size="sm" onClick={() => cancel.mutate(o.id)}>Cancel order</Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
