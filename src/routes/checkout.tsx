import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

export const Route = createFileRoute("/checkout")({
  component: CheckoutPage,
  head: () => ({ meta: [{ title: "Checkout — Shoply" }] }),
});

function CheckoutPage() {
  const { user, loading } = useAuth();
  const { data: items } = useCart();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", address: "" });

  if (loading) return null;
  if (!user) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-4">Sign in to checkout</h2>
        <Button asChild className="bg-gradient-primary hover:opacity-90"><Link to="/login">Sign in</Link></Button>
      </div>
    );
  }

  if (!items?.length) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
        <Button asChild className="bg-gradient-primary hover:opacity-90"><Link to="/shop">Shop now</Link></Button>
      </div>
    );
  }

  const subtotal = items.reduce((s, r) => s + Number(r.product.price) * r.quantity, 0);
  const shipping = subtotal > 50 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.address) {
      toast.error("Please fill in all shipping details");
      return;
    }
    setSubmitting(true);
    try {
      const { data: order, error: oErr } = await supabase.from("orders").insert({
        user_id: user.id,
        subtotal, shipping, tax, total,
        payment_method: "cod",
        shipping_name: form.name,
        shipping_phone: form.phone,
        shipping_address: form.address,
      }).select("id").single();
      if (oErr) throw oErr;

      const orderItems = items.map((r) => ({
        order_id: order.id,
        product_id: r.product.id,
        product_name: r.product.name,
        product_image: r.product.image_url,
        price: r.product.price,
        quantity: r.quantity,
      }));
      const { error: iErr } = await supabase.from("order_items").insert(orderItems);
      if (iErr) throw iErr;

      await supabase.from("cart_items").delete().eq("user_id", user.id);
      qc.invalidateQueries();
      toast.success("Order placed successfully!");
      navigate({ to: "/orders" });
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Checkout</h1>
      <form onSubmit={placeOrder} className="grid lg:grid-cols-[1fr_360px] gap-8">
        <div className="space-y-6">
          <section className="p-6 border rounded-xl bg-card shadow-soft space-y-4">
            <h2 className="text-lg font-semibold">Shipping address</h2>
            <div className="space-y-2"><Label>Full name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
            <div className="space-y-2"><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required /></div>
            <div className="space-y-2"><Label>Address</Label><Textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required rows={3} /></div>
          </section>

          <section className="p-6 border rounded-xl bg-card shadow-soft">
            <h2 className="text-lg font-semibold mb-3">Payment method</h2>
            <label className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer bg-gradient-soft">
              <input type="radio" name="pm" defaultChecked />
              <div>
                <div className="font-medium">Cash on Delivery</div>
                <div className="text-sm text-muted-foreground">Pay when you receive your order</div>
              </div>
            </label>
          </section>
        </div>

        <aside className="h-fit lg:sticky lg:top-20 p-6 border rounded-xl bg-card shadow-card space-y-3">
          <h2 className="text-lg font-semibold">Order summary</h2>
          <div className="space-y-2 max-h-60 overflow-auto">
            {items.map((r) => (
              <div key={r.id} className="flex justify-between text-sm">
                <span className="truncate pr-2">{r.product.name} × {r.quantity}</span>
                <span>${(Number(r.product.price) * r.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="border-t pt-3 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Tax</span><span>${tax.toFixed(2)}</span></div>
            <div className="flex justify-between font-bold text-lg pt-2 border-t"><span>Total</span><span>${total.toFixed(2)}</span></div>
          </div>
          <Button type="submit" size="lg" className="w-full bg-gradient-primary hover:opacity-90" disabled={submitting}>{submitting ? "Placing..." : "Place order"}</Button>
        </aside>
      </form>
    </div>
  );
}
