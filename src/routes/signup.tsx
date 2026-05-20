import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/signup")({
  component: SignupPage,
  head: () => ({ meta: [{ title: "Create account — Shoply" }] }),
});

function SignupPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) return toast.error("Password must be at least 6 characters.");
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email, password,
      options: {
        emailRedirectTo: typeof window !== "undefined" ? window.location.origin : undefined,
        data: { full_name: name },
      },
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Account created! Check your email to verify, then sign in.");
    navigate({ to: "/login" });
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-md">
      <div className="text-center mb-8">
        <div className="h-12 w-12 mx-auto rounded-xl bg-gradient-primary mb-3" />
        <h1 className="text-3xl font-bold">Create your account</h1>
        <p className="text-muted-foreground">Start shopping in seconds.</p>
      </div>
      <form onSubmit={onSubmit} className="space-y-4 p-6 border rounded-xl bg-card shadow-card">
        <div className="space-y-2"><Label>Full name</Label><Input value={name} onChange={(e) => setName(e.target.value)} required /></div>
        <div className="space-y-2"><Label>Email</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" /></div>
        <div className="space-y-2"><Label>Password</Label><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="new-password" /></div>
        <Button type="submit" className="w-full bg-gradient-primary hover:opacity-90" disabled={loading}>{loading ? "Creating..." : "Create account"}</Button>
        <p className="text-sm text-center text-muted-foreground">Already have one? <Link to="/login" className="text-primary font-medium hover:underline">Sign in</Link></p>
      </form>
    </div>
  );
}
