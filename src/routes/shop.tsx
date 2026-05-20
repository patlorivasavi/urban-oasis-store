import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ProductCard, ProductCardSkeleton, type ProductCardData } from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useState } from "react";
import { Search } from "lucide-react";
import { z } from "zod";

const searchSchema = z.object({
  category: z.string().optional(),
  q: z.string().optional(),
});

export const Route = createFileRoute("/shop")({
  validateSearch: searchSchema,
  component: Shop,
  head: () => ({ meta: [{ title: "Shop — Shoply" }] }),
});

type Sort = "newest" | "price-asc" | "price-desc" | "rating";

function Shop() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [sort, setSort] = useState<Sort>("newest");
  const [maxPrice, setMaxPrice] = useState(1000);
  const [minRating, setMinRating] = useState(0);

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data } = await supabase.from("categories").select("id, name, slug").order("name");
      return data ?? [];
    },
  });

  const { data: products, isLoading } = useQuery({
    queryKey: ["products", "list", search.category, search.q, sort, maxPrice, minRating],
    queryFn: async (): Promise<ProductCardData[]> => {
      let q = supabase.from("products").select("id, name, slug, price, image_url, rating, stock, categories!inner(slug)");
      if (search.category) q = q.eq("categories.slug", search.category);
      if (search.q) q = q.ilike("name", `%${search.q}%`);
      q = q.lte("price", maxPrice).gte("rating", minRating);
      switch (sort) {
        case "price-asc": q = q.order("price", { ascending: true }); break;
        case "price-desc": q = q.order("price", { ascending: false }); break;
        case "rating": q = q.order("rating", { ascending: false }); break;
        default: q = q.order("created_at", { ascending: false });
      }
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as ProductCardData[];
    },
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Shop</h1>
      <div className="grid lg:grid-cols-[260px_1fr] gap-8">
        {/* Sidebar */}
        <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
          <div>
            <Label className="text-xs uppercase text-muted-foreground">Search</Label>
            <div className="relative mt-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={search.q ?? ""}
                onChange={(e) => navigate({ search: { ...search, q: e.target.value || undefined } })}
                placeholder="Search products..."
                className="pl-9"
              />
            </div>
          </div>

          <div>
            <Label className="text-xs uppercase text-muted-foreground">Category</Label>
            <div className="mt-2 space-y-1">
              <button
                onClick={() => navigate({ search: { ...search, category: undefined } })}
                className={`block w-full text-left px-3 py-2 rounded-md text-sm hover:bg-accent ${!search.category ? "bg-accent font-medium" : ""}`}
              >All</button>
              {categories?.map((c) => (
                <button
                  key={c.id}
                  onClick={() => navigate({ search: { ...search, category: c.slug } })}
                  className={`block w-full text-left px-3 py-2 rounded-md text-sm hover:bg-accent ${search.category === c.slug ? "bg-accent font-medium" : ""}`}
                >{c.name}</button>
              ))}
            </div>
          </div>

          <div>
            <Label className="text-xs uppercase text-muted-foreground">Max price: ${maxPrice}</Label>
            <Slider value={[maxPrice]} onValueChange={(v) => setMaxPrice(v[0])} min={10} max={1000} step={10} className="mt-3" />
          </div>

          <div>
            <Label className="text-xs uppercase text-muted-foreground">Min rating: {minRating}★</Label>
            <Slider value={[minRating]} onValueChange={(v) => setMinRating(v[0])} min={0} max={5} step={0.5} className="mt-3" />
          </div>
        </aside>

        {/* Products */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">{products?.length ?? 0} products</p>
            <Select value={sort} onValueChange={(v) => setSort(v as Sort)}>
              <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="price-asc">Price: Low to High</SelectItem>
                <SelectItem value="price-desc">Price: High to Low</SelectItem>
                <SelectItem value="rating">Top Rated</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : products?.length === 0 ? (
            <div className="text-center py-16 border rounded-xl">
              <p className="text-muted-foreground">No products match your filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {products?.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
