import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { BadgeCheck, Phone, Mail } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Page, RequireRole } from "@/components/app/Shell";
import { useAuth } from "@/lib/auth";
import { CITIES, SHIFTS, fmtDate, pay } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { statusStyle } from "./applications";

export const Route = createFileRoute("/employer")({
  head: () => ({ meta: [{ title: "Employer dashboard – Find My Work" }, { name: "description", content: "Post jobs and manage applicants." }, { property: "og:title", content: "Employer dashboard" }, { property: "og:description", content: "Post jobs and manage applicants." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: () => <RequireRole role="employer"><Dashboard /></RequireRole>,
});

function Dashboard() {
  const [tab, setTab] = useState("jobs");
  return (
    <Page title="Employer dashboard">
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-4"><TabsTrigger value="jobs">My jobs</TabsTrigger><TabsTrigger value="post">Post a job</TabsTrigger><TabsTrigger value="business">Business profile</TabsTrigger></TabsList>
        <TabsContent value="jobs"><MyJobs /></TabsContent>
        <TabsContent value="post"><PostJob onDone={() => setTab("jobs")} /></TabsContent>
        <TabsContent value="business"><Business /></TabsContent>
      </Tabs>
    </Page>
  );
}

function MyJobs() {
  const { session } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState<string | null>(null);
  const q = useQuery({ queryKey: ["emp-jobs", session?.user.id], queryFn: async () => {
    const { data, error } = await supabase.from("jobs").select("id,title,job_date,hours,pay_amount,pay_unit,status,workers_needed,women_friendly,applications(count)").eq("employer_id", session!.user.id).order("created_at", { ascending: false });
    if (error) throw error; return data;
  } });
  async function setStatus(id: string, status: "open" | "completed") {
    const { error } = await supabase.from("jobs").update({ status }).eq("id", id);
    if (error) toast.error("Could not update."); else { toast.success(status === "completed" ? "Marked completed" : "Reopened"); void qc.invalidateQueries({ queryKey: ["emp-jobs"] }); }
  }
  async function remove(id: string) {
    if (!confirm("Delete this job and all its applications?")) return;
    const { error } = await supabase.from("jobs").delete().eq("id", id);
    if (error) toast.error("Could not delete."); else void qc.invalidateQueries({ queryKey: ["emp-jobs"] });
  }
  if (q.isLoading) return <div className="h-32 animate-pulse rounded-2xl bg-muted" />;
  if (!q.data?.length) return <p className="rounded-2xl border bg-card p-6 text-center text-muted-foreground">No jobs posted yet. Use "Post a job" to add one.</p>;
  return <div className="grid gap-3">{q.data.map((j) => {
    const count = (j.applications as unknown as { count: number }[])[0]?.count ?? 0;
    return (
      <div key={j.id} className="rounded-2xl border bg-card p-4">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
          <div className="min-w-0"><Link to="/jobs/$id" params={{ id: j.id }} className="truncate font-semibold text-primary">{j.title}</Link>
            <p className="text-xs text-muted-foreground">{fmtDate(j.job_date)} · {j.hours} · {pay(j.pay_amount, j.pay_unit)} · {j.workers_needed} needed</p></div>
          <span className="h-fit rounded-full bg-muted px-2.5 py-1 text-xs font-semibold capitalize">{j.status}</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => setOpen(open === j.id ? null : j.id)}>Applicants ({count})</Button>
          {j.status === "open" && <Button size="sm" variant="outline" onClick={() => setStatus(j.id, "completed")}>Mark completed</Button>}
          {j.status === "completed" && <Button size="sm" variant="outline" onClick={() => setStatus(j.id, "open")}>Reopen</Button>}
          <Button size="sm" variant="ghost" className="text-destructive" onClick={() => remove(j.id)}>Delete</Button>
        </div>
        {open === j.id && <Applicants jobId={j.id} />}
      </div>
    );
  })}</div>;
}

function Applicants({ jobId }: { jobId: string }) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["applicants", jobId], queryFn: async () => { const { data, error } = await supabase.rpc("get_applicants", { _job_id: jobId }); if (error) throw error; return data; } });
  async function decide(id: string, status: "shortlisted" | "accepted" | "rejected") {
    const { error } = await supabase.from("applications").update({ status }).eq("id", id);
    if (error) toast.error("Could not update."); else { toast.success(`Applicant ${status}`); void qc.invalidateQueries({ queryKey: ["applicants", jobId] }); }
  }
  if (q.isLoading) return <div className="mt-3 h-16 animate-pulse rounded-xl bg-muted" />;
  if (!q.data?.length) return <p className="mt-3 text-sm text-muted-foreground">No applicants yet.</p>;
  return <div className="mt-3 grid gap-2">{q.data.map((a) => (
    <div key={a.application_id} className="rounded-xl bg-muted p-3 text-sm">
      <div className="flex items-center justify-between gap-2"><span className="font-semibold">{a.display_name || "Student"}</span><span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${statusStyle[a.status] ?? ""}`}>{a.status}</span></div>
      {a.skills.length > 0 && <p className="text-muted-foreground">Skills: {a.skills.join(", ")}</p>}
      {a.availability.length > 0 && <p className="text-muted-foreground">Free: {a.availability.join(", ")}</p>}
      {a.experience && <p className="text-muted-foreground">{a.experience}</p>}
      {a.status === "accepted" ? <div className="mt-1 flex flex-wrap gap-3">{a.phone && <a href={`tel:${a.phone}`} className="flex items-center gap-1 text-accent"><Phone className="h-4 w-4" />{a.phone}</a>}{a.email && <a href={`mailto:${a.email}`} className="flex items-center gap-1 text-accent"><Mail className="h-4 w-4" />{a.email}</a>}</div>
        : <p className="mt-1 text-xs text-muted-foreground">Contact details appear once you accept.</p>}
      {a.status !== "accepted" && <div className="mt-2 flex gap-2">
        {a.status === "pending" && <Button size="sm" variant="outline" onClick={() => decide(a.application_id, "shortlisted")}>Shortlist</Button>}
        <Button size="sm" onClick={() => decide(a.application_id, "accepted")}>Accept</Button>
        {a.status !== "rejected" && <Button size="sm" variant="ghost" onClick={() => decide(a.application_id, "rejected")}>Reject</Button>}
      </div>}
    </div>
  ))}</div>;
}

const jobSchema = z.object({
  title: z.string().trim().min(3, "Title is too short").max(80),
  description: z.string().trim().min(10, "Describe the job (10+ characters)").max(2000),
  category: z.string().min(1, "Pick a category"),
  city: z.enum(CITIES),
  area: z.string().trim().min(2, "Enter the area").max(80),
  venue_address: z.string().trim().max(200),
  job_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date"),
  hours: z.string().trim().min(3, "Enter working hours").max(40),
  shift_type: z.string(),
  pay_amount: z.coerce.number().int().min(50, "Pay looks too low").max(100000),
  pay_unit: z.enum(["day", "hour", "shift"]),
  workers_needed: z.coerce.number().int().min(1).max(500),
  payment_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a payment date"),
});

function PostJob({ onDone }: { onDone: () => void }) {
  const { session } = useAuth();
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [wf, setWf] = useState(false);
  const me = useQuery({ queryKey: ["emp-verified", session?.user.id], enabled: !!session, queryFn: async () => (await supabase.from("employers").select("verified").eq("id", session!.user.id).maybeSingle()).data });
  const [notes, setNotes] = useState<string[]>([]);
  const cats = useQuery({ queryKey: ["categories"], queryFn: async () => (await supabase.from("categories").select("name").eq("active", true)).data ?? [] });
  const SAFETY = ["Women supervisor on site", "Daytime hours", "Public venue", "Transport provided", "Meals provided"];
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const r = jobSchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!r.success) { toast.error(r.error.issues[0]?.message ?? "Check the form"); return; }
    if (r.data.payment_date < r.data.job_date) { toast.error("Payment date can't be before the job date"); return; }
    setBusy(true);
    const { error } = await supabase.from("jobs").insert({ ...r.data, employer_id: session!.user.id, women_friendly: wf, safety_notes: notes });
    setBusy(false);
    if (error) toast.error(error.code === "42501" ? "Your business must be verified by our team before you can post jobs." : "Could not post job."); else { toast.success("Job posted!"); form.reset(); setNotes([]); setWf(false); void qc.invalidateQueries({ queryKey: ["emp-jobs"] }); onDone(); }
  }
  const sel = "h-10 w-full rounded-md border bg-card px-3";
  if (me.isLoading) return <div className="h-32 animate-pulse rounded-2xl bg-muted" />;
  if (me.data && !me.data.verified) return <p className="max-w-2xl rounded-2xl border bg-warning/15 p-5 text-sm">Your business is awaiting verification by our team. You can post jobs as soon as you're verified. Meanwhile, complete your Business profile.</p>;
  return (
    <form onSubmit={onSubmit} className="grid max-w-2xl gap-4 rounded-2xl border bg-card p-5 sm:grid-cols-2" noValidate>
      <div className="sm:col-span-2"><Label htmlFor="title">Job title</Label><Input id="title" name="title" placeholder="Wedding helper" /></div>
      <div className="sm:col-span-2"><Label htmlFor="description">Description</Label><Textarea id="description" name="description" /></div>
      <div><Label htmlFor="category">Category</Label><select id="category" name="category" className={sel}>{(cats.data ?? []).map((c) => <option key={c.name}>{c.name}</option>)}</select></div>
      <div><Label htmlFor="shift_type">Shift</Label><select id="shift_type" name="shift_type" className={sel}>{SHIFTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select></div>
      <div><Label htmlFor="city">City</Label><select id="city" name="city" className={sel}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select></div>
      <div><Label htmlFor="area">Area (shown publicly)</Label><Input id="area" name="area" placeholder="Hampankatta" /></div>
      <div className="sm:col-span-2"><Label htmlFor="venue_address">Exact venue address (shared only with accepted students)</Label><Input id="venue_address" name="venue_address" /></div>
      <div><Label htmlFor="job_date">Date</Label><Input id="job_date" name="job_date" type="date" /></div>
      <div><Label htmlFor="hours">Working hours</Label><Input id="hours" name="hours" placeholder="6pm–11pm" /></div>
      <div><Label htmlFor="pay_amount">Pay (₹)</Label><Input id="pay_amount" name="pay_amount" type="number" inputMode="numeric" /></div>
      <div><Label htmlFor="pay_unit">Per</Label><select id="pay_unit" name="pay_unit" className={sel}><option value="day">day</option><option value="hour">hour</option><option value="shift">shift</option></select></div>
      <div><Label htmlFor="workers_needed">Workers needed</Label><Input id="workers_needed" name="workers_needed" type="number" defaultValue={1} min={1} /></div>
      <div><Label htmlFor="payment_date">Payment date</Label><Input id="payment_date" name="payment_date" type="date" /></div>
      <label className="flex items-center gap-2 text-sm sm:col-span-2"><Checkbox checked={wf} onCheckedChange={(v) => setWf(v === true)} />This job is women-friendly (our team will check it)</label>
      <fieldset className="sm:col-span-2"><legend className="text-sm font-medium">Safety details</legend><div className="mt-1 flex flex-wrap gap-2">
        {SAFETY.map((s) => { const on = notes.includes(s); return <button type="button" key={s} aria-pressed={on} onClick={() => setNotes(on ? notes.filter((x) => x !== s) : [...notes, s])} className={`rounded-full border px-3 py-1.5 text-sm ${on ? "border-accent bg-accent text-accent-foreground" : ""}`}>{s}</button>; })}
      </div></fieldset>
      <Button type="submit" disabled={busy} className="sm:col-span-2">{busy ? "Posting…" : "Post job"}</Button>
    </form>
  );
}

function Business() {
  const { session } = useAuth();
  const qc = useQueryClient();
  const uid = session!.user.id;
  const q = useQuery({ queryKey: ["my-employer", uid], queryFn: async () => (await supabase.from("employers").select("*").eq("id", uid).single()).data });
  const [busy, setBusy] = useState(false);
  if (!q.data) return <div className="h-32 animate-pulse rounded-2xl bg-muted" />;
  const e = q.data;
  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget);
    const r = z.object({ business_name: z.string().trim().min(2).max(100), area: z.string().trim().max(80), city: z.enum(CITIES), about: z.string().trim().max(1000), tags: z.string().max(200) }).safeParse(Object.fromEntries(f));
    if (!r.success) { toast.error("Check the form"); return; }
    setBusy(true);
    const { error } = await supabase.from("employers").update({ ...r.data, tags: r.data.tags.split(",").map((t) => t.trim()).filter(Boolean) }).eq("id", uid);
    setBusy(false);
    if (error) toast.error("Could not save."); else { toast.success("Saved"); void qc.invalidateQueries({ queryKey: ["my-employer", uid] }); }
  }
  return (
    <form onSubmit={onSubmit} className="max-w-lg space-y-4 rounded-2xl border bg-card p-5">
      <p className={`flex items-center gap-2 rounded-xl p-3 text-sm ${e.verified ? "bg-success/10" : "bg-warning/15"}`}><BadgeCheck className="h-4 w-4" />{e.verified ? "Verified by Find My Work" : "Awaiting verification by our team"}</p>
      <p className="text-xs text-muted-foreground">This is shown publicly to students. Don't add your phone or exact address here.</p>
      <div><Label htmlFor="business_name">Business name</Label><Input id="business_name" name="business_name" defaultValue={e.business_name} /></div>
      <div><Label htmlFor="area">Area</Label><Input id="area" name="area" defaultValue={e.area} /></div>
      <div><Label htmlFor="bcity">City</Label><select id="bcity" name="city" defaultValue={e.city} className="h-10 w-full rounded-md border bg-card px-3">{CITIES.map((c) => <option key={c}>{c}</option>)}</select></div>
      <div><Label htmlFor="about">About</Label><Textarea id="about" name="about" defaultValue={e.about} /></div>
      <div><Label htmlFor="tags">Workplace tags (comma separated)</Label><Input id="tags" name="tags" defaultValue={e.tags.join(", ")} /></div>
      <div className="flex gap-3"><Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save"}</Button><Button asChild variant="outline"><Link to="/employers/$id" params={{ id: uid }}>View public page</Link></Button></div>
    </form>
  );
}
