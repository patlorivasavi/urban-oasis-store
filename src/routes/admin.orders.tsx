import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/orders")({
  component: AdminOrders,
});

const statuses = ["pending", "confirmed", "packed", "shipped", "delivered", "cancelled"] as const;

function AdminOrders() {
  const qc = useQueryClient();
  const { data: orders } = useQuery({
    queryKey: ["admin", "orders"],
    queryFn: async () => (await supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false })).data ?? [],
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: typeof statuses[number] }) => {
      const { error } = await supabase.from("orders").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin", "orders"] }); toast.success("Status updated"); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">All orders ({orders?.length ?? 0})</h2>
      {!orders?.length ? <p className="text-muted-foreground">No orders yet.</p> : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o.id} className="border rounded-xl bg-card shadow-soft p-4">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div>
                  <p className="font-medium">{o.shipping_name} · ${Number(o.total).toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">#{o.id.slice(0, 8)} · {new Date(o.created_at).toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground mt-1">{o.shipping_phone} · {o.shipping_address}</p>
                </div>
                <Select value={o.status} onValueChange={(v) => updateStatus.mutate({ id: o.id, status: v as typeof statuses[number] })}>
                  <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
                  <SelectContent>{statuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="border-t pt-3 space-y-1 text-sm">
                {o.order_items?.map((it: { id: string; product_name: string; quantity: number; price: number }) => (
                  <div key={it.id} className="flex justify-between">
                    <span className="text-muted-foreground">{it.product_name} × {it.quantity}</span>
                    <span>${(Number(it.price) * it.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
