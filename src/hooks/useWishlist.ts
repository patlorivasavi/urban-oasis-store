import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export type WishlistRow = {
  id: string;
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    image_url: string;
    stock: number;
  };
};

export function useWishlist() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["wishlist", user?.id],
    enabled: !!user,
    queryFn: async (): Promise<WishlistRow[]> => {
      const { data, error } = await supabase
        .from("wishlist_items")
        .select("id, product:products(id, name, slug, price, image_url, stock)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []).filter((r) => r.product) as unknown as WishlistRow[];
    },
  });
}

export function useToggleWishlist() {
  const qc = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (productId: string) => {
      if (!user) throw new Error("Please sign in to use wishlist.");
      const { data: existing } = await supabase.from("wishlist_items").select("id").eq("user_id", user.id).eq("product_id", productId).maybeSingle();
      if (existing) {
        await supabase.from("wishlist_items").delete().eq("id", existing.id);
        return "removed";
      }
      await supabase.from("wishlist_items").insert({ user_id: user.id, product_id: productId });
      return "added";
    },
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["wishlist"] });
      toast.success(res === "added" ? "Saved to wishlist" : "Removed from wishlist");
    },
    onError: (e: Error) => toast.error(e.message),
  });
}
