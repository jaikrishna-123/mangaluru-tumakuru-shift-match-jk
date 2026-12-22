import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Page, RequireRole } from "@/components/app/Shell";
import { useAuth } from "@/lib/auth";
import { CITIES, SHIFTS } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { JobAlertsPanel } from "@/components/app/JobAlertsPanel";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "My profile – Find My Work" }, { name: "description", content: "Manage your private profile." }, { property: "og:title", content: "My profile" }, { property: "og:description", content: "Manage your private profile." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: () => <RequireRole role="any"><Profile /></RequireRole>,
});
const schema = z.object({
  full_name: z.string().trim().min(2, "Enter your name").max(80),
  phone: z.string().trim().regex(/^(\+91)?[6-9]\d{9}$|^$/, "Enter a valid 10-digit Indian mobile number"),
  city: z.enum(CITIES),
  skills: z.string().max(300),
  experience: z.string().max(1000),
});

function Profile() {
  const { session, roles } = useAuth();
  const qc = useQueryClient();
  const uid = session!.user.id;
  const q = useQuery({ queryKey: ["profile", uid], queryFn: async () => (await supabase.from("profiles").select("*").eq("id", uid).single()).data });
  const [busy, setBusy] = useState(false);
  const [avail, setAvail] = useState<string[] | null>(null);
  if (q.isLoading || !q.data) return <Page><div className="h-64 animate-pulse rounded-2xl bg-muted" /></Page>;
  const p = q.data;
  const av = avail ?? p.availability;
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const r = schema.safeParse({ full_name: f.get("full_name"), phone: f.get("phone"), city: f.get("city"), skills: f.get("skills") ?? "", experience: f.get("experience") ?? "" });
    if (!r.success) { toast.error(r.error.issues[0]?.message ?? "Invalid"); return; }
    setBusy(true);
    const { error } = await supabase.from("profiles").update({ ...r.data, skills: r.data.skills.split(",").map((s) => s.trim()).filter(Boolean), availability: av }).eq("id", uid);
    setBusy(false);
    if (error) toast.error("Could not save."); else { toast.success("Profile saved"); void qc.invalidateQueries({ queryKey: ["profile", uid] }); }
  }
  return (
    <Page title="My profile">
      <form onSubmit={onSubmit} className="max-w-lg space-y-4 rounded-2xl border bg-card p-5">
        <p className="rounded-xl bg-secondary p-3 text-sm">🔒 This profile is private. {roles.includes("student") ? "Employers see only your first name, skills and availability until they accept you." : "Students see your phone and email only after you accept them."}</p>
        <div><Label htmlFor="full_name">Full name</Label><Input id="full_name" name="full_name" defaultValue={p.full_name} /></div>
        <div><Label htmlFor="phone">Mobile number</Label><Input id="phone" name="phone" inputMode="tel" defaultValue={p.phone} placeholder="9876543210" /></div>
        <div><Label htmlFor="city">Preferred city</Label><select id="city" name="city" defaultValue={p.city} className="h-10 w-full rounded-md border bg-card px-3">{CITIES.map((c) => <option key={c}>{c}</option>)}</select></div>
        {roles.includes("student") && <>
          <div><Label htmlFor="skills">Skills (comma separated)</Label><Input id="skills" name="skills" defaultValue={p.skills.join(", ")} placeholder="Serving, Kannada, Billing" /></div>
          <fieldset><legend className="text-sm font-medium">Availability</legend><div className="mt-1 flex flex-wrap gap-2">
            {SHIFTS.map((s) => { const on = av.includes(s.value); return <button type="button" key={s.value} aria-pressed={on} onClick={() => setAvail(on ? av.filter((x) => x !== s.value) : [...av, s.value])} className={`rounded-full border px-3 py-1.5 text-sm ${on ? "border-primary bg-primary text-primary-foreground" : ""}`}>{s.label}</button>; })}
          </div></fieldset>
          <div><Label htmlFor="experience">Experience</Label><Textarea id="experience" name="experience" defaultValue={p.experience} placeholder="e.g. Helped at 3 weddings, worked at a bakery counter" /></div>
        </>}
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save profile"}</Button>
      </form>
      {roles.includes("student") && <JobAlertsPanel />}
    </Page>
  );
}
