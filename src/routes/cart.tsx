import { createFileRoute, Link } from "@tanstack/react-router";
import { useCart, useRemoveFromCart, useUpdateCartQty } from "@/hooks/useCart";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Trash2, ShoppingBag } from "lucide-react";

export const Route = createFileRoute("/cart")({
  component: CartPage,
  head: () => ({ meta: [{ title: "Cart — Shoply" }] }),
});

function CartPage() {
  const { user, loading } = useAuth();
  const { data: items, isLoading } = useCart();
  const updateQty = useUpdateCartQty();
  const remove = useRemoveFromCart();

  if (loading) return null;
  if (!user) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <ShoppingBag className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">Sign in to view your cart</h2>
        <Button asChild className="mt-4 bg-gradient-primary hover:opacity-90"><Link to="/login">Sign in</Link></Button>
      </div>
    );
  }

  const subtotal = items?.reduce((s, r) => s + Number(r.product.price) * r.quantity, 0) ?? 0;
  const shipping = subtotal > 50 || subtotal === 0 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Your cart</h1>
      {isLoading ? <p>Loading...</p> : !items?.length ? (
        <div className="text-center py-16 border rounded-xl">
          <ShoppingBag className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground mb-4">Your cart is empty.</p>
          <Button asChild className="bg-gradient-primary hover:opacity-90"><Link to="/shop">Continue shopping</Link></Button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-[1fr_360px] gap-8">
          <div className="space-y-3">
            {items.map((row) => (
              <div key={row.id} className="flex gap-4 p-4 border rounded-xl bg-card shadow-soft">
                <Link to="/products/$slug" params={{ slug: row.product.slug }} className="h-24 w-24 rounded-lg overflow-hidden bg-muted shrink-0">
                  <img src={row.product.image_url} alt={row.product.name} className="h-full w-full object-cover" />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to="/products/$slug" params={{ slug: row.product.slug }} className="font-medium hover:text-primary">{row.product.name}</Link>
                  <p className="text-sm text-muted-foreground mt-1">${Number(row.product.price).toFixed(2)}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center border rounded-md">
                      <button className="px-2 py-1" onClick={() => updateQty.mutate({ id: row.id, quantity: Math.max(1, row.quantity - 1) })}>−</button>
                      <span className="px-3 min-w-[2rem] text-center text-sm">{row.quantity}</span>
                      <button className="px-2 py-1" onClick={() => updateQty.mutate({ id: row.id, quantity: row.quantity + 1 })}>+</button>
                    </div>
                    <button onClick={() => remove.mutate(row.id)} className="text-muted-foreground hover:text-destructive p-2">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="text-right font-semibold">${(Number(row.product.price) * row.quantity).toFixed(2)}</div>
              </div>
            ))}
          </div>

          <aside className="h-fit lg:sticky lg:top-20 p-6 border rounded-xl bg-card shadow-card space-y-3">
            <h2 className="text-lg font-semibold">Order summary</h2>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Shipping</span><span>{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Tax (8%)</span><span>${tax.toFixed(2)}</span></div>
            <div className="border-t pt-3 flex justify-between font-bold text-lg"><span>Total</span><span>${total.toFixed(2)}</span></div>
            <Button asChild size="lg" className="w-full bg-gradient-primary hover:opacity-90 mt-2"><Link to="/checkout">Checkout</Link></Button>
          </aside>
        </div>
      )}
    </div>
  );
}
