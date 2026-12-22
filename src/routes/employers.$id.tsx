import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, MapPin, Star } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Page } from "@/components/app/Shell";
import { JobCard, JOB_SELECT, type JobRow } from "@/components/app/JobCard";
import { ReportButton } from "@/components/app/ReportButton";

export const Route = createFileRoute("/employers/$id")({
  head: () => ({ meta: [
    { title: "Employer profile – Find My Work" }, { name: "description", content: "Verified employer profile, ratings and open jobs." },
    { property: "og:title", content: "Employer profile – Find My Work" }, { property: "og:description", content: "Verified employer profile, ratings and open jobs." },
    { property: "og:type", content: "profile" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: EmployerProfile,
});

function EmployerProfile() {
  const { id } = Route.useParams();
  const q = useQuery({
    queryKey: ["employer", id],
    queryFn: async () => {
      const [e, jobs, reviews, total] = await Promise.all([
        supabase.from("employers").select("*").eq("id", id).maybeSingle(),
        supabase.from("jobs").select(JOB_SELECT).eq("employer_id", id).eq("status", "open").order("job_date"),
        supabase.from("reviews").select("*").eq("employer_id", id).order("created_at", { ascending: false }),
        supabase.from("jobs").select("id", { count: "exact", head: true }).eq("employer_id", id),
      ]);
      if (e.error) throw e.error;
      return { e: e.data, jobs: (jobs.data ?? []) as unknown as JobRow[], reviews: reviews.data ?? [], total: total.count ?? 0 };
    },
  });
  if (q.isLoading) return <Page><div className="h-64 animate-pulse rounded-2xl bg-muted" /></Page>;
  if (q.isError || !q.data?.e) return <Page><p>Employer not found.</p></Page>;
  const { e, jobs, reviews, total } = q.data;
  return (
    <Page>
      <div className="rounded-2xl bg-hero p-5 text-primary-foreground">
        <h1 className="text-2xl font-bold">{e.business_name}</h1>
        {e.verified && <p className="mt-1 flex items-center gap-1 text-sm"><BadgeCheck className="h-4 w-4" />Verified by Find My Work</p>}
        <p className="mt-1 flex items-center gap-1 text-sm opacity-85"><MapPin className="h-4 w-4" />{e.area}{e.area && ", "}{e.city}</p>
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
        <div className="rounded-xl border bg-card p-3"><dt className="text-xs text-muted-foreground">Jobs posted</dt><dd className="text-lg font-bold">{total}</dd></div>
        <div className="rounded-xl border bg-card p-3"><dt className="text-xs text-muted-foreground">Student rating</dt><dd className="text-lg font-bold">{Number(e.rating).toFixed(1)} ★</dd></div>
        <div className="rounded-xl border bg-card p-3"><dt className="text-xs text-muted-foreground">Pays on time</dt><dd className="text-lg font-bold">{e.pays_on_time_pct}%</dd></div>
      </dl>
      <h2 className="mt-6 font-semibold text-primary">About</h2>
      <p className="text-sm">{e.about || "No description yet."}</p>
      <div className="mt-3 flex flex-wrap gap-2">{e.tags.map((t) => <span key={t} className="rounded-full bg-secondary px-2.5 py-1 text-xs text-accent">{t}</span>)}</div>
      <h2 className="mb-3 mt-6 font-semibold text-primary">Open jobs</h2>
      {jobs.length ? <div className="grid gap-3 md:grid-cols-2">{jobs.map((j) => <JobCard key={j.id} job={j} />)}</div> : <p className="text-sm text-muted-foreground">No open jobs right now.</p>}
      <h2 className="mb-3 mt-6 font-semibold text-primary">Student reviews</h2>
      {reviews.length ? <div className="grid gap-3">{reviews.map((r) => (
        <div key={r.id} className="rounded-xl border bg-card p-3"><div className="flex items-center gap-2 text-sm font-medium">{r.reviewer_display}<span className="flex text-warning">{Array.from({ length: r.rating }, (_, i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}</span></div><p className="text-sm text-muted-foreground">{r.body}</p></div>
      ))}</div> : <p className="text-sm text-muted-foreground">No reviews yet.</p>}
      <div className="mt-6"><ReportButton type="employer" id={e.id} label="Report employer" /></div>
    </Page>
  );
}
