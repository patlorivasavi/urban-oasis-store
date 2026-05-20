import { createFileRoute, Link } from "@tanstack/react-router";
import { useWishlist, useToggleWishlist } from "@/hooks/useWishlist";
import { useAddToCart } from "@/hooks/useCart";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Heart, X } from "lucide-react";

export const Route = createFileRoute("/wishlist")({
  component: WishlistPage,
  head: () => ({ meta: [{ title: "Wishlist — Shoply" }] }),
});

function WishlistPage() {
  const { user, loading } = useAuth();
  const { data: items, isLoading } = useWishlist();
  const toggle = useToggleWishlist();
  const addToCart = useAddToCart();

  if (loading) return null;
  if (!user) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <Heart className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">Sign in to view your wishlist</h2>
        <Button asChild className="mt-4 bg-gradient-primary hover:opacity-90"><Link to="/login">Sign in</Link></Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Wishlist</h1>
      {isLoading ? <p>Loading...</p> : !items?.length ? (
        <div className="text-center py-16 border rounded-xl">
          <Heart className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground mb-4">Your wishlist is empty.</p>
          <Button asChild className="bg-gradient-primary hover:opacity-90"><Link to="/shop">Discover products</Link></Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((row) => (
            <div key={row.id} className="relative rounded-xl border bg-card shadow-soft overflow-hidden">
              <button onClick={() => toggle.mutate(row.product.id)} className="absolute top-2 right-2 z-10 p-1.5 rounded-full bg-background/90 hover:bg-background"><X className="h-4 w-4" /></button>
              <Link to="/products/$slug" params={{ slug: row.product.slug }}>
                <div className="aspect-square bg-muted">
                  <img src={row.product.image_url} alt={row.product.name} className="h-full w-full object-cover" />
                </div>
              </Link>
              <div className="p-3 space-y-2">
                <h3 className="font-medium line-clamp-1">{row.product.name}</h3>
                <p className="text-lg font-bold">${Number(row.product.price).toFixed(2)}</p>
                <Button size="sm" className="w-full bg-gradient-primary hover:opacity-90" onClick={() => addToCart.mutate({ productId: row.product.id })}>Move to cart</Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
