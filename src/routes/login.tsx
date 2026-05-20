import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  component: LoginPage,
  head: () => ({ meta: [{ title: "Sign in — Shoply" }] }),
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Welcome back!");
    navigate({ to: "/" });
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-md">
      <div className="text-center mb-8">
        <div className="h-12 w-12 mx-auto rounded-xl bg-gradient-primary mb-3" />
        <h1 className="text-3xl font-bold">Welcome back</h1>
        <p className="text-muted-foreground">Sign in to continue shopping.</p>
      </div>
      <form onSubmit={onSubmit} className="space-y-4 p-6 border rounded-xl bg-card shadow-card">
        <div className="space-y-2"><Label>Email</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" /></div>
        <div className="space-y-2">
          <div className="flex items-center justify-between"><Label>Password</Label><button type="button" onClick={() => toast.info("Password reset coming soon — contact support.")} className="text-xs text-primary hover:underline">Forgot?</button></div>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </div>
        <Button type="submit" className="w-full bg-gradient-primary hover:opacity-90" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</Button>
        <p className="text-sm text-center text-muted-foreground">No account? <Link to="/signup" className="text-primary font-medium hover:underline">Create one</Link></p>
      </form>
    </div>
  );
}
