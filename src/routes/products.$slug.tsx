import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useAddToCart } from "@/hooks/useCart";
import { useToggleWishlist } from "@/hooks/useWishlist";
import { Heart, Star, ShoppingCart, ArrowLeft, Check } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/products/$slug")({
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const [qty, setQty] = useState(1);
  const addToCart = useAddToCart();
  const toggleWishlist = useToggleWishlist();

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", slug],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*, categories(name, slug)").eq("slug", slug).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  if (isLoading) return <div className="container mx-auto px-4 py-16 text-center">Loading...</div>;
  if (!product) return <div className="container mx-auto px-4 py-16 text-center">Product not found. <Link to="/shop" className="text-primary">Back to shop</Link></div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <Link to="/shop" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6"><ArrowLeft className="h-4 w-4 mr-1" /> Back to shop</Link>
      <div className="grid md:grid-cols-2 gap-10">
        <div className="aspect-square rounded-2xl overflow-hidden border bg-muted">
          <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
        </div>
        <div className="flex flex-col gap-4">
          {product.categories && <span className="text-sm text-primary font-medium">{product.categories.name}</span>}
          <h1 className="text-3xl md:text-4xl font-bold">{product.name}</h1>
          <div className="flex items-center gap-2 text-sm">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-current text-amber-500" />
              <span className="font-medium">{Number(product.rating).toFixed(1)}</span>
            </div>
            <span className="text-muted-foreground">·</span>
            <span className={product.stock > 0 ? "text-success" : "text-destructive"}>
              {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
            </span>
          </div>
          <p className="text-4xl font-bold">${Number(product.price).toFixed(2)}</p>
          <p className="text-muted-foreground leading-relaxed">{product.description}</p>

          <div className="flex items-center gap-3 mt-2">
            <div className="flex items-center border rounded-md">
              <button className="px-3 py-2" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
              <span className="px-4 py-2 min-w-[3rem] text-center">{qty}</span>
              <button className="px-3 py-2" onClick={() => setQty(Math.min(product.stock, qty + 1))}>+</button>
            </div>
          </div>

          <div className="flex gap-3 mt-2">
            <Button size="lg" className="flex-1 bg-gradient-primary hover:opacity-90" onClick={() => addToCart.mutate({ productId: product.id, quantity: qty })} disabled={product.stock === 0}>
              <ShoppingCart className="h-4 w-4 mr-2" /> Add to cart
            </Button>
            <Button size="lg" variant="outline" onClick={() => toggleWishlist.mutate(product.id)}>
              <Heart className="h-4 w-4" />
            </Button>
          </div>

          <div className="mt-4 border-t pt-4 space-y-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2"><Check className="h-4 w-4 text-success" /> Free shipping over $50</div>
            <div className="flex items-center gap-2"><Check className="h-4 w-4 text-success" /> 30-day return policy</div>
            <div className="flex items-center gap-2"><Check className="h-4 w-4 text-success" /> Secure checkout</div>
          </div>
        </div>
      </div>
    </div>
  );
}
