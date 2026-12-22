import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Page } from "@/components/app/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/app/PasswordInput";
import { GoogleButton } from "@/components/app/GoogleButton";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Login – Find My Work" }, { name: "description", content: "Log in to Find My Work." }, { property: "og:title", content: "Login – Find My Work" }, { property: "og:description", content: "Log in to Find My Work." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Login,
});
const schema = z.object({ email: z.string().trim().email("Enter a valid email"), password: z.string().min(6, "At least 6 characters") });

function Login() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const p = schema.safeParse({ email: f.get("email"), password: f.get("password") });
    if (!p.success) { setErr(p.error.issues[0]?.message ?? "Invalid"); return; }
    setBusy(true); setErr("");
    const { error } = await supabase.auth.signInWithPassword(p.data);
    setBusy(false);
    if (error) setErr(error.message.includes("confirm") ? "Please confirm your email first." : "Wrong email or password.");
    else { toast.success("Welcome back!"); void navigate({ to: "/jobs" }); }
  }
  async function forgot() {
    const email = (document.getElementById("email") as HTMLInputElement | null)?.value.trim() ?? "";
    if (!z.string().email().safeParse(email).success) { setErr("Type your email above, then tap Forgot password."); return; }
    setErr("");
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
    if (error) setErr("Could not send the reset email. Please try again in a minute.");
    else toast.success("Check your email for a link to reset your password.");
  }
  return (
    <Page>
      <form onSubmit={onSubmit} className="mx-auto max-w-sm space-y-4 rounded-2xl border bg-card p-6" noValidate>
        <h1 className="text-2xl font-bold text-primary">Login</h1>
        <GoogleButton />
        <div className="flex items-center gap-2 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or with email<span className="h-px flex-1 bg-border" /></div>
        <div><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" autoComplete="email" /></div>
        <div><Label htmlFor="password">Password</Label><PasswordInput id="password" name="password" autoComplete="current-password" /></div>
        <button type="button" onClick={forgot} className="text-sm font-medium text-accent">Forgot password?</button>
        {err && <p className="text-sm text-destructive" role="alert">{err}</p>}
        <Button type="submit" className="w-full" disabled={busy}>{busy ? "Logging in…" : "Login"}</Button>
        <p className="text-center text-sm">New here? <Link to="/signup" className="font-medium text-accent">Create an account</Link></p>
      </form>
    </Page>
  );
}
