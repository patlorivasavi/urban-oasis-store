import { Link } from "@tanstack/react-router";
import { Heart, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAddToCart } from "@/hooks/useCart";
import { useToggleWishlist } from "@/hooks/useWishlist";

export type ProductCardData = {
  id: string;
  name: string;
  slug: string;
  price: number;
  image_url: string;
  rating?: number;
  stock?: number;
};

export function ProductCard({ product }: { product: ProductCardData }) {
  const addToCart = useAddToCart();
  const toggleWishlist = useToggleWishlist();

  return (
    <div className="group relative rounded-xl border bg-card shadow-soft hover:shadow-hover transition-all overflow-hidden">
      <Link to="/products/$slug" params={{ slug: product.slug }} className="block">
        <div className="aspect-square overflow-hidden bg-muted">
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
        </div>
      </Link>
      <button
        onClick={() => toggleWishlist.mutate(product.id)}
        className="absolute top-3 right-3 p-2 rounded-full bg-background/90 backdrop-blur-sm hover:bg-background shadow-soft"
        aria-label="Wishlist"
      >
        <Heart className="h-4 w-4" />
      </button>
      <div className="p-4 flex flex-col gap-2">
        <Link to="/products/$slug" params={{ slug: product.slug }}>
          <h3 className="font-medium line-clamp-1 hover:text-primary transition-colors">{product.name}</h3>
        </Link>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Star className="h-3 w-3 fill-current text-amber-500" />
          <span>{product.rating?.toFixed(1) ?? "—"}</span>
        </div>
        <div className="flex items-center justify-between pt-1">
          <span className="text-lg font-bold">${Number(product.price).toFixed(2)}</span>
          <Button size="sm" className="bg-gradient-primary hover:opacity-90" onClick={() => addToCart.mutate({ productId: product.id })} disabled={product.stock === 0}>
            Add
          </Button>
        </div>
      </div>
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="rounded-xl border bg-card overflow-hidden">
      <div className="aspect-square bg-muted animate-pulse" />
      <div className="p-4 space-y-2">
        <div className="h-4 bg-muted rounded animate-pulse" />
        <div className="h-3 w-1/2 bg-muted rounded animate-pulse" />
        <div className="h-8 bg-muted rounded animate-pulse mt-2" />
      </div>
    </div>
  );
}
