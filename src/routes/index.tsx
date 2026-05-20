import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ProductCard, ProductCardSkeleton, type ProductCardData } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { ArrowRight, ShieldCheck, Truck, Sparkles } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Home,
  head: () => ({ meta: [{ title: "Shoply — Shop modern essentials" }] }),
});

function Home() {
  const { data: products, isLoading } = useQuery({
    queryKey: ["products", "featured"],
    queryFn: async (): Promise<ProductCardData[]> => {
      const { data, error } = await supabase.from("products").select("id, name, slug, price, image_url, rating, stock").order("created_at", { ascending: false }).limit(8);
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("id, name, slug").order("name");
      if (error) throw error;
      return data;
    },
  });

  return (
    <>
      {/* Hero */}
      <section className="relative bg-gradient-soft border-b">
        <div className="container mx-auto px-4 py-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-background border text-xs font-medium text-primary">
              <Sparkles className="h-3 w-3" /> New arrivals
            </span>
            <h1 className="mt-4 text-4xl md:text-6xl font-bold tracking-tight">
              Shop <span className="text-gradient">smarter</span>,<br />live brighter.
            </h1>
            <p className="mt-4 text-lg text-muted-foreground max-w-md">
              Curated essentials, transparent pricing, fast delivery. Built for modern shoppers.
            </p>
            <div className="mt-6 flex gap-3">
              <Button asChild size="lg" className="bg-gradient-primary hover:opacity-90">
                <Link to="/shop">Browse all <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/shop">View deals</Link>
              </Button>
            </div>
          </div>
          <div className="hidden md:grid grid-cols-2 gap-4">
            {products?.slice(0, 4).map((p) => (
              <div key={p.id} className="aspect-square rounded-2xl overflow-hidden shadow-card bg-card">
                <img src={p.image_url} alt={p.name} className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold mb-6">Shop by category</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {categories?.map((c) => (
            <Link key={c.id} to="/shop" search={{ category: c.slug }} className="p-6 rounded-xl border bg-card hover:bg-gradient-soft hover:shadow-hover transition-all text-center">
              <span className="text-sm font-medium">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="container mx-auto px-4 py-12">
        <div className="flex items-end justify-between mb-6">
          <h2 className="text-2xl font-bold">Featured products</h2>
          <Link to="/shop" className="text-sm text-primary font-medium hover:underline">View all →</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : products?.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* Trust */}
      <section className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { icon: Truck, title: "Free shipping", text: "On orders over $50" },
            { icon: ShieldCheck, title: "Secure checkout", text: "Your data is protected" },
            { icon: Sparkles, title: "Curated quality", text: "Hand-picked by our team" },
          ].map((f) => (
            <div key={f.title} className="p-6 rounded-xl border bg-card shadow-soft flex items-start gap-4">
              <div className="p-2 rounded-lg bg-gradient-soft"><f.icon className="h-5 w-5 text-primary" /></div>
              <div>
                <h3 className="font-semibold">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
