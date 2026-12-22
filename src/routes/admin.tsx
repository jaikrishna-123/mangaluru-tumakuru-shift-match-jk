import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { Page, RequireRole } from "@/components/app/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin – Find My Work" }, { name: "description", content: "Platform administration." }, { property: "og:title", content: "Admin" }, { property: "og:description", content: "Platform administration." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: () => <RequireRole role="admin"><Admin /></RequireRole>,
});

type Stats = { students: number; employers: number; unverified: number; live_jobs: number; apps_week: number; visitors_week: number; visitors_total: number; by_city: { city: string; jobs: number }[]; weekly: { week: string; students: number; employers: number; visitors: number }[] };

function Admin() {
  return (
    <Page title="Admin dashboard">
      <Tabs defaultValue="overview">
        <TabsList className="mb-4 flex-wrap"><TabsTrigger value="overview">Overview</TabsTrigger><TabsTrigger value="employers">Employers</TabsTrigger><TabsTrigger value="jobs">Jobs</TabsTrigger><TabsTrigger value="reports">Reports</TabsTrigger><TabsTrigger value="users">Users</TabsTrigger><TabsTrigger value="lists">Categories & cities</TabsTrigger></TabsList>
        <TabsContent value="overview"><Overview /></TabsContent>
        <TabsContent value="employers"><Employers /></TabsContent>
        <TabsContent value="jobs"><Jobs /></TabsContent>
        <TabsContent value="reports"><Reports /></TabsContent>
        <TabsContent value="users"><Users /></TabsContent>
        <TabsContent value="lists"><Lists /></TabsContent>
      </Tabs>
    </Page>
  );
}

function Overview() {
  const s = useQuery({ queryKey: ["admin-stats"], queryFn: async () => { const { data, error } = await supabase.rpc("admin_stats"); if (error) throw error; return data as unknown as Stats; } });
  const attn = useQuery({ queryKey: ["admin-attn"], queryFn: async () => {
    const [emp, rep, wf, recent] = await Promise.all([
      supabase.from("employers").select("id,business_name").eq("verified", false).limit(5),
      supabase.from("reports").select("id,target_type,reason").eq("resolved", false).limit(5),
      supabase.from("jobs").select("id,title").eq("women_friendly", true).eq("women_friendly_checked", false).limit(5),
      supabase.from("applications").select("id,created_at,status,jobs(title)").order("created_at", { ascending: false }).limit(6),
    ]);
    return { emp: emp.data ?? [], rep: rep.data ?? [], wf: wf.data ?? [], recent: recent.data ?? [] };
  } });
  if (s.isLoading) return <div className="h-64 animate-pulse rounded-2xl bg-muted" />;
  if (s.isError || !s.data) return <p className="text-destructive">Couldn't load stats.</p>;
  const d = s.data;
  const cards: [string, string | number, string][] = [["Students", d.students, "registered"], ["Employers", d.employers, `${d.unverified} awaiting verification`], ["Live jobs", d.live_jobs, "open now"], ["Applications", d.apps_week, "last 7 days"], ["Visitors", d.visitors_week, `last 7 days · ${d.visitors_total} all time`]];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">{cards.map(([k, v, sub]) => <div key={k} className="rounded-2xl border bg-card p-4"><p className="text-xs text-muted-foreground">{k}</p><p className="text-2xl font-bold text-primary">{v}</p><p className="text-xs text-muted-foreground">{sub}</p></div>)}</div>
      <p className="text-xs text-muted-foreground">Visitors are unique browsers, counted whether or not they sign up, so registered users are also included in visitors.</p>
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-2xl border bg-card p-4"><h2 className="mb-2 font-semibold">Weekly signups & visitors</h2>
          <div className="h-64"><ResponsiveContainer><LineChart data={d.weekly}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="week" fontSize={12} /><YAxis allowDecimals={false} fontSize={12} /><Tooltip /><Legend />
            <Line dataKey="students" stroke="var(--chart-1)" strokeWidth={2} /><Line dataKey="employers" stroke="var(--chart-2)" strokeWidth={2} /><Line dataKey="visitors" stroke="var(--chart-3)" strokeWidth={2} /></LineChart></ResponsiveContainer></div></div>
        <div className="rounded-2xl border bg-card p-4"><h2 className="mb-2 font-semibold">Open jobs by city</h2>
          {d.by_city.map((c) => <div key={c.city} className="flex justify-between border-b py-2 text-sm"><span>{c.city}</span><span className="font-semibold">{c.jobs}</span></div>)}</div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border bg-card p-4"><h2 className="mb-2 font-semibold">Needs attention</h2>
          <ul className="space-y-1 text-sm">
            {attn.data?.emp.map((e) => <li key={e.id}>🏢 Verify employer: <Link to="/employers/$id" params={{ id: e.id }} className="text-accent">{e.business_name}</Link></li>)}
            {attn.data?.rep.map((r) => <li key={r.id}>🚩 Reported {r.target_type}: {r.reason.slice(0, 60)}</li>)}
            {attn.data?.wf.map((j) => <li key={j.id}>🛡️ Check women-friendly tag: <Link to="/jobs/$id" params={{ id: j.id }} className="text-accent">{j.title}</Link></li>)}
            {attn.data && !attn.data.emp.length && !attn.data.rep.length && !attn.data.wf.length && <li className="text-muted-foreground">All clear.</li>}
          </ul></div>
        <div className="rounded-2xl border bg-card p-4"><h2 className="mb-2 font-semibold">Recent activity</h2>
          <ul className="space-y-1 text-sm">{attn.data?.recent.length ? attn.data.recent.map((a) => <li key={a.id}>New application · {a.jobs?.title} · <span className="capitalize">{a.status}</span> · {new Date(a.created_at).toLocaleDateString("en-IN")}</li>) : <li className="text-muted-foreground">No applications yet.</li>}</ul></div>
      </div>
    </div>
  );
}

function useInv() { const qc = useQueryClient(); return (k: string) => void qc.invalidateQueries({ queryKey: [k] }); }

function Employers() {
  const inv = useInv();
  const q = useQuery({ queryKey: ["admin-emps"], queryFn: async () => (await supabase.from("employers").select("id,business_name,city,area,verified").order("verified")).data ?? [] });
  async function toggle(id: string, verified: boolean) { const { error } = await supabase.from("employers").update({ verified }).eq("id", id); if (error) toast.error("Failed"); else { inv("admin-emps"); inv("admin-attn"); } }
  return <div className="grid gap-2">{q.data?.map((e) => <div key={e.id} className="flex items-center justify-between gap-2 rounded-xl border bg-card p-3 text-sm"><div className="min-w-0"><Link to="/employers/$id" params={{ id: e.id }} className="font-semibold">{e.business_name}</Link><p className="text-xs text-muted-foreground">{e.area}, {e.city}</p></div>
    <Button size="sm" variant={e.verified ? "outline" : "default"} onClick={() => toggle(e.id, !e.verified)}>{e.verified ? "Unverify" : "Verify"}</Button></div>)}</div>;
}

function Jobs() {
  const inv = useInv();
  const q = useQuery({ queryKey: ["admin-jobs"], queryFn: async () => (await supabase.from("jobs").select("id,title,city,status,women_friendly,women_friendly_checked,employers(business_name)").order("created_at", { ascending: false })).data ?? [] });
  async function upd(id: string, patch: { status?: "open" | "flagged" | "removed"; women_friendly_checked?: boolean; women_friendly?: boolean }) { const { error } = await supabase.from("jobs").update(patch).eq("id", id); if (error) toast.error("Failed"); else { inv("admin-jobs"); inv("admin-attn"); } }
  return <div className="grid gap-2">{q.data?.map((j) => <div key={j.id} className="rounded-xl border bg-card p-3 text-sm">
    <div className="flex justify-between gap-2"><Link to="/jobs/$id" params={{ id: j.id }} className="font-semibold">{j.title}</Link><span className="rounded-full bg-muted px-2 py-0.5 text-xs capitalize">{j.status}</span></div>
    <p className="text-xs text-muted-foreground">{j.employers?.business_name} · {j.city}{j.women_friendly ? (j.women_friendly_checked ? " · Women-friendly ✓" : " · Women-friendly (unchecked)") : ""}</p>
    <div className="mt-2 flex flex-wrap gap-2">
      {j.status !== "open" && <Button size="sm" variant="outline" onClick={() => upd(j.id, { status: "open" })}>Approve</Button>}
      {j.status !== "flagged" && <Button size="sm" variant="outline" onClick={() => upd(j.id, { status: "flagged" })}>Flag</Button>}
      {j.status !== "removed" && <Button size="sm" variant="ghost" className="text-destructive" onClick={() => upd(j.id, { status: "removed" })}>Remove</Button>}
      {j.women_friendly && !j.women_friendly_checked && <><Button size="sm" onClick={() => upd(j.id, { women_friendly_checked: true })}>Confirm women-friendly</Button><Button size="sm" variant="ghost" onClick={() => upd(j.id, { women_friendly: false })}>Remove tag</Button></>}
    </div></div>)}</div>;
}

function Reports() {
  const inv = useInv();
  const q = useQuery({ queryKey: ["admin-reports"], queryFn: async () => (await supabase.from("reports").select("*").order("resolved").order("created_at", { ascending: false })).data ?? [] });
  async function resolve(id: string) { await supabase.from("reports").update({ resolved: true }).eq("id", id); inv("admin-reports"); inv("admin-attn"); }
  if (!q.data?.length) return <p className="text-muted-foreground">No reports.</p>;
  return <div className="grid gap-2">{q.data.map((r) => <div key={r.id} className="rounded-xl border bg-card p-3 text-sm"><p className="font-semibold capitalize">{r.target_type} report {r.resolved && "· resolved"}</p><p>{r.reason}</p>
    <div className="mt-2 flex gap-2">{r.target_type === "job" ? <Link to="/jobs/$id" params={{ id: r.target_id }} className="text-accent">Open job</Link> : <Link to="/employers/$id" params={{ id: r.target_id }} className="text-accent">Open employer</Link>}{!r.resolved && <Button size="sm" variant="outline" onClick={() => resolve(r.id)}>Mark resolved</Button>}</div></div>)}</div>;
}

function Users() {
  const q = useQuery({ queryKey: ["admin-users"], queryFn: async () => { const { data, error } = await supabase.rpc("admin_list_users"); if (error) throw error; return data; } });
  const [f, setF] = useState<"all" | "student" | "employer">("all");
  const list = (q.data ?? []).filter((u) => f === "all" || u.role === f);
  return <div><div className="mb-3 flex gap-2">{(["all", "student", "employer"] as const).map((x) => <Button key={x} size="sm" variant={f === x ? "default" : "outline"} onClick={() => setF(x)} className="capitalize">{x}</Button>)}</div>
    <div className="overflow-x-auto rounded-xl border bg-card"><table className="w-full text-sm"><thead className="bg-muted text-left"><tr><th className="p-2">Name</th><th className="p-2">Role</th><th className="p-2">Email</th><th className="p-2">City</th><th className="p-2">Joined</th></tr></thead>
      <tbody>{list.map((u) => <tr key={u.user_id + u.role} className="border-t"><td className="p-2">{u.full_name}</td><td className="p-2 capitalize">{u.role}</td><td className="p-2">{u.email}</td><td className="p-2">{u.city}</td><td className="p-2">{new Date(u.created_at).toLocaleDateString("en-IN")}</td></tr>)}</tbody></table></div></div>;
}

function Lists() {
  return <div className="grid gap-4 md:grid-cols-2"><ListEditor table="categories" /><ListEditor table="cities" /></div>;
}
function ListEditor({ table }: { table: "categories" | "cities" }) {
  const inv = useInv();
  const [name, setName] = useState("");
  const q = useQuery({ queryKey: [table + "-all"], queryFn: async () => (await supabase.from(table).select("*").order("name")).data ?? [] });
  async function add() { const n = name.trim(); if (n.length < 2 || n.length > 40) { toast.error("2–40 characters"); return; } const { error } = await supabase.from(table).insert({ name: n }); if (error) toast.error("Could not add"); else { setName(""); inv(table + "-all"); inv("categories"); } }
  async function toggle(n: string, active: boolean) { await supabase.from(table).update({ active }).eq("name", n); inv(table + "-all"); inv("categories"); }
  return <div className="rounded-2xl border bg-card p-4"><h2 className="mb-2 font-semibold capitalize">{table}</h2>
    {table === "cities" && <p className="mb-2 text-xs text-muted-foreground">City buttons in the app currently show Mangaluru and Tumakuru.</p>}
    <div className="mb-3 flex gap-2"><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Add new…" /><Button onClick={add}>Add</Button></div>
    {q.data?.map((c) => <div key={c.name} className="flex items-center justify-between border-b py-1.5 text-sm"><span className={c.active ? "" : "text-muted-foreground line-through"}>{c.name}</span><Button size="sm" variant="ghost" onClick={() => toggle(c.name, !c.active)}>{c.active ? "Hide" : "Show"}</Button></div>)}</div>;
}
