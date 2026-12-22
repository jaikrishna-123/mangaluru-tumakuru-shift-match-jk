import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { BadgeCheck, ShieldCheck, Lock, ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Page } from "@/components/app/Shell";
import { ReportButton } from "@/components/app/ReportButton";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { pay, fmtDate, shiftLabel } from "@/lib/format";

export const Route = createFileRoute("/jobs/$id")({
  head: () => ({ meta: [
    { title: "Job details – Find My Work" }, { name: "description", content: "Part-time job details, pay and safety info." },
    { property: "og:title", content: "Job details – Find My Work" }, { property: "og:description", content: "Part-time job details, pay and safety info." },
    { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: JobDetail,
});

function JobDetail() {
  const { id } = Route.useParams();
  const { session, roles } = useAuth();
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const job = useQuery({
    queryKey: ["job", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("jobs").select("id,title,description,category,city,area,job_date,hours,shift_type,pay_amount,pay_unit,workers_needed,payment_date,women_friendly,safety_notes,status,employer_id,employers(id,business_name,verified,rating)").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const posted = useQuery({ enabled: !!job.data, queryKey: ["emp-count", job.data?.employer_id], queryFn: async () => (await supabase.from("jobs").select("id", { count: "exact", head: true }).eq("employer_id", job.data!.employer_id)).count ?? 0 });
  const myApp = useQuery({ enabled: !!session, queryKey: ["my-app", id, session?.user.id], queryFn: async () => (await supabase.from("applications").select("id,status").eq("job_id", id).eq("student_id", session!.user.id).maybeSingle()).data });

  async function apply() {
    if (!session) return;
    setBusy(true);
    const { error } = await supabase.from("applications").insert({ job_id: id, student_id: session.user.id });
    setBusy(false);
    if (error) toast.error(error.code === "23505" ? "You've already applied." : "Could not apply. Please try again.");
    else { toast.success("Applied! Track it in My applications."); void qc.invalidateQueries({ queryKey: ["my-app", id] }); void qc.invalidateQueries({ queryKey: ["my-apps"] }); }
  }

  if (job.isLoading) return <Page><div className="h-80 animate-pulse rounded-2xl bg-muted" /></Page>;
  if (job.isError) return <Page><p className="text-destructive">Couldn't load this job.</p></Page>;
  const j = job.data;
  if (!j) return <Page><p>This job isn't available. <Link to="/jobs" className="text-accent">Browse jobs</Link></p></Page>;
  const e = j.employers;
  const facts: [string, string][] = [["Pay", pay(j.pay_amount, j.pay_unit)], ["Date", fmtDate(j.job_date)], ["Hours", j.hours], ["Area", `${j.area}, ${j.city}`], ["Workers needed", String(j.workers_needed)], ["Paid on", fmtDate(j.payment_date)]];

  return (
    <Page>
      <Link to="/jobs" className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground"><ArrowLeft className="h-4 w-4" />Back to jobs</Link>
      <div className="grid gap-6 md:grid-cols-[1fr_320px]">
        <div>
          <h1 className="text-2xl font-bold text-primary">{j.title}</h1>
          {e && <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
            <span className="font-medium">{e.business_name}</span>
            {e.verified && <span className="flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-accent"><BadgeCheck className="h-3.5 w-3.5" />Verified</span>}
            <span className="text-muted-foreground">{Number(e.rating).toFixed(1)} ★ · {posted.data ?? "–"} jobs posted · <Link to="/employers/$id" params={{ id: e.id }} className="text-accent">View profile</Link></span>
          </div>}
          <div className="mt-2 flex gap-2 text-xs"><span className="rounded-full bg-muted px-2.5 py-1">{shiftLabel(j.shift_type)}</span>{j.women_friendly && <span className="rounded-full bg-secondary px-2.5 py-1 font-medium text-accent">Women-friendly</span>}</div>
          <dl className="mt-5 grid grid-cols-2 gap-3">
            {facts.map(([k, v]) => <div key={k} className="rounded-xl border bg-card p-3"><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
          </dl>
          <h2 className="mt-6 font-semibold text-primary">About the job</h2>
          <p className="mt-1 whitespace-pre-line text-sm leading-relaxed">{j.description}</p>
        </div>
        <aside className="space-y-4">
          <div className="rounded-2xl bg-secondary p-4">
            <h2 className="flex items-center gap-2 font-semibold text-primary"><ShieldCheck className="h-5 w-5 text-accent" />Safety & privacy</h2>
            <ul className="mt-2 space-y-1.5 text-sm">
              {j.safety_notes.map((n) => <li key={n} className="flex gap-2"><ShieldCheck className="h-4 w-4 shrink-0 text-accent" />{n}</li>)}
              <li className="flex gap-2"><Lock className="h-4 w-4 shrink-0 text-accent" />Your phone number stays hidden until you're accepted</li>
              <li className="flex gap-2"><Lock className="h-4 w-4 shrink-0 text-accent" />Exact venue address shared only after acceptance</li>
              <li className="flex gap-2"><Lock className="h-4 w-4 shrink-0 text-accent" />Employer sees your first name only</li>
            </ul>
          </div>
          <div className="sticky bottom-20 rounded-2xl border bg-card p-4 md:bottom-4">
            {j.status !== "open" ? <p className="text-center text-sm text-muted-foreground">This job is closed.</p>
              : !session ? <Button asChild className="w-full" size="lg"><Link to="/login">Log in to apply</Link></Button>
              : !roles.includes("student") ? <p className="text-center text-sm text-muted-foreground">Only student accounts can apply.</p>
              : myApp.data ? <p className="text-center text-sm">You applied · <span className="font-semibold capitalize">{myApp.data.status}</span> · <Link to="/applications" className="text-accent">Track</Link></p>
              : <Button onClick={apply} disabled={busy} size="lg" className="w-full bg-action text-action-foreground hover:bg-action/90">{busy ? "Applying…" : "Apply now"}</Button>}
          </div>
          <ReportButton type="job" id={j.id} label="Report job" />
        </aside>
      </div>
    </Page>
  );
}
