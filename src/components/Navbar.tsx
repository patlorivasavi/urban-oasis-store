import { Link, useNavigate } from "@tanstack/react-router";
import { ShoppingCart, Heart, User as UserIcon, LogOut, ShieldCheck, Menu, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/hooks/useCart";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export function Navbar() {
  const { user, isAdmin, signOut } = useAuth();
  const { data: cart } = useCart();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const count = cart?.reduce((s, r) => s + r.quantity, 0) ?? 0;

  const handleSignOut = async () => {
    await signOut();
    navigate({ to: "/" });
  };

  const NavLinks = () => (
    <>
      <Link to="/" className="text-sm font-medium hover:text-primary transition-colors" activeProps={{ className: "text-primary" }} activeOptions={{ exact: true }}>Home</Link>
      <Link to="/shop" className="text-sm font-medium hover:text-primary transition-colors" activeProps={{ className: "text-primary" }}>Shop</Link>
      {user && <Link to="/orders" className="text-sm font-medium hover:text-primary transition-colors" activeProps={{ className: "text-primary" }}>Orders</Link>}
      {isAdmin && <Link to="/admin" className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-1" activeProps={{ className: "text-primary" }}><ShieldCheck className="h-4 w-4" />Admin</Link>}
    </>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-primary" />
          <span className="text-xl font-bold tracking-tight">Shoply</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <NavLinks />
        </nav>

        <div className="flex items-center gap-1">
          {user && (
            <Link to="/wishlist" className="p-2 rounded-md hover:bg-accent" aria-label="Wishlist">
              <Heart className="h-5 w-5" />
            </Link>
          )}
          <Link to="/cart" className="relative p-2 rounded-md hover:bg-accent" aria-label="Cart">
            <ShoppingCart className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 h-5 w-5 rounded-full bg-gradient-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                {count}
              </span>
            )}
          </Link>
          {user ? (
            <>
              <Link to="/account" className="p-2 rounded-md hover:bg-accent hidden sm:block" aria-label="Account">
                <UserIcon className="h-5 w-5" />
              </Link>
              <Button variant="ghost" size="icon" onClick={handleSignOut} aria-label="Sign out">
                <LogOut className="h-5 w-5" />
              </Button>
            </>
          ) : (
            <Button asChild size="sm" className="ml-2 bg-gradient-primary hover:opacity-90">
              <Link to="/login">Sign in</Link>
            </Button>
          )}
          <button className="md:hidden p-2" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t bg-background">
          <div className="container mx-auto px-4 py-4 flex flex-col gap-3" onClick={() => setOpen(false)}>
            <NavLinks />
          </div>
        </div>
      )}
    </header>
  );
}
