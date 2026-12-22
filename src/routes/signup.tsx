import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Page } from "@/components/app/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/app/PasswordInput";
import { GoogleButton } from "@/components/app/GoogleButton";
import { CITIES } from "@/lib/format";

export const Route = createFileRoute("/signup")({
  validateSearch: (s: Record<string, unknown>): { role?: "student" | "employer" } => (s["role"] === "employer" ? { role: "employer" } : {}),
  head: () => ({ meta: [{ title: "Sign up – Find My Work" }, { name: "description", content: "Create a free student or employer account." }, { property: "og:title", content: "Sign up – Find My Work" }, { property: "og:description", content: "Create a free account." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Signup,
});
const schema = z.object({
  full_name: z.string().trim().min(2, "Enter your name").max(80),
  business_name: z.string().trim().max(100),
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
  city: z.enum(CITIES),
});

function Signup() {
  const search = Route.useSearch();
  const [role, setRole] = useState<"student" | "employer">(search.role ?? "student");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const p = schema.safeParse({ full_name: f.get("full_name"), business_name: f.get("business_name") ?? "", email: f.get("email"), password: f.get("password"), city: f.get("city") });
    if (!p.success) { setErr(p.error.issues[0]?.message ?? "Invalid"); return; }
    if (role === "employer" && p.data.business_name.length < 2) { setErr("Enter your business name"); return; }
    setBusy(true); setErr("");
    const { error } = await supabase.auth.signUp({
      email: p.data.email, password: p.data.password,
      options: { emailRedirectTo: window.location.origin, data: { role, full_name: p.data.full_name, business_name: p.data.business_name, city: p.data.city } },
    });
    setBusy(false);
    if (error) setErr(error.message.toLowerCase().includes("already") ? "This email already has an account. Please log in instead." : error.message); else setDone(true);
  }
  if (done) return <Page><div className="mx-auto max-w-sm rounded-2xl border bg-card p-6 text-center"><h1 className="text-xl font-bold text-primary">Check your email</h1><p className="mt-2 text-sm text-muted-foreground">We sent a confirmation link. Click it, then log in.</p><Button asChild className="mt-4"><Link to="/login">Go to login</Link></Button></div></Page>;
  return (
    <Page>
      <form onSubmit={onSubmit} className="mx-auto max-w-sm space-y-4 rounded-2xl border bg-card p-6" noValidate>
        <h1 className="text-2xl font-bold text-primary">Create account</h1>
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1" role="radiogroup">
          {(["student", "employer"] as const).map((r) => <button type="button" role="radio" aria-checked={role === r} key={r} onClick={() => setRole(r)} className={`rounded-lg py-2 text-sm capitalize ${role === r ? "bg-primary text-primary-foreground" : ""}`}>{r === "student" ? "I want work" : "I'm hiring"}</button>)}
        </div>
        {role === "student" && <><GoogleButton label="Sign up with Google" /><div className="flex items-center gap-2 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or with email<span className="h-px flex-1 bg-border" /></div></>}
        <div><Label htmlFor="full_name">Your full name</Label><Input id="full_name" name="full_name" autoComplete="name" /></div>
        {role === "employer" && <div><Label htmlFor="business_name">Business name</Label><Input id="business_name" name="business_name" /></div>}
        <div><Label htmlFor="city">City</Label><select id="city" name="city" className="h-10 w-full rounded-md border bg-card px-3">{CITIES.map((c) => <option key={c}>{c}</option>)}</select></div>
        <div><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" autoComplete="email" /></div>
        <div><Label htmlFor="password">Password</Label><PasswordInput id="password" name="password" autoComplete="new-password" /></div>
        {role === "student" && <p className="text-xs text-muted-foreground">Your profile is never public. Employers only see your first name until they accept you.</p>}
        {err && <p className="text-sm text-destructive" role="alert">{err}</p>}
        <Button type="submit" className="w-full" disabled={busy}>{busy ? "Creating…" : "Create account"}</Button>
        <p className="text-center text-sm">Have an account? <Link to="/login" className="font-medium text-accent">Login</Link></p>
      </form>
    </Page>
  );
}
