import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { JobCard, JOB_SELECT, CardSkeletons, type JobRow } from "@/components/app/JobCard";
import { Page } from "@/components/app/Shell";
import { CITIES, SHIFTS } from "@/lib/format";
import { useAuth } from "@/lib/auth";
import { t } from "@/lib/i18n";

type S = { city?: string; category?: string; shift?: string; wf?: boolean; q?: string };
export const Route = createFileRoute("/jobs/")({
  validateSearch: (s: Record<string, unknown>): S => {
    const out: S = {};
    if (typeof s["city"] === "string") out.city = s["city"];
    if (typeof s["category"] === "string") out.category = s["category"];
    if (typeof s["shift"] === "string") out.shift = s["shift"];
    if (s["wf"] === true || s["wf"] === "true") out.wf = true;
    if (typeof s["q"] === "string") out.q = s["q"];
    return out;
  },
  head: () => ({ meta: [
    { title: "Job search – Find My Work" }, { name: "description", content: "Search part-time jobs in Mangaluru and Tumakuru." },
    { property: "og:title", content: "Job search – Find My Work" }, { property: "og:description", content: "Search part-time jobs in Mangaluru and Tumakuru." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: SearchPage,
});

function SearchPage() {
  const { roles } = useAuth();
  const s = Route.useSearch();
  const navigate = Route.useNavigate();
  const city = s.city ?? "Mangaluru";
  const cats = useQuery({ queryKey: ["categories"], queryFn: async () => (await supabase.from("categories").select("name").eq("active", true)).data ?? [] });
  const jobs = useQuery({
    queryKey: ["jobs", city, s.category, s.shift, s.wf, s.q],
    queryFn: async () => {
      let q = supabase.from("jobs").select(JOB_SELECT).eq("status", "open").eq("city", city).order("job_date");
      if (s.category) q = q.eq("category", s.category);
      if (s.shift) q = q.eq("shift_type", s.shift);
      if (s.wf) q = q.eq("women_friendly", true);
      if (s.q) q = q.ilike("title", `%${s.q.replace(/[%_,]/g, "")}%`);
      const { data, error } = await q;
      if (error) throw error;
      return data as unknown as JobRow[];
    },
  });
  const set = (patch: { [K in keyof S]?: S[K] | undefined }) => void navigate({ to: ".", search: (p: S) => {
    const next: Record<string, unknown> = { ...p, ...patch };
    for (const k of Object.keys(next)) if (next[k] === undefined) delete next[k];
    return next as S;
  } });
  const pill = (active: boolean) => `rounded-full border px-3 py-1.5 text-sm ${active ? "border-primary bg-primary text-primary-foreground" : "bg-card"}`;

  return (
    <Page title="Job search">
      {roles.includes("student") && <div className="mb-4 rounded-2xl border bg-secondary p-4"><p className="font-semibold text-primary">{t("alertMatches")}</p><p className="mt-1 text-sm text-muted-foreground">{t("alertBrowseIntro")}</p><Link to="/profile" hash="job-alerts-title" className="mt-2 inline-block text-sm font-semibold text-accent underline">{t("alertBrowseLink")}</Link></div>}
      <input defaultValue={s.q ?? ""} placeholder="Search job title…" maxLength={60}
        onKeyDown={(e) => { if (e.key === "Enter") set({ q: (e.target as HTMLInputElement).value || undefined }); }}
        className="mb-3 h-11 w-full rounded-xl border bg-card px-3" aria-label="Search job title" />
      <div className="mb-3 grid grid-cols-2 gap-1 rounded-xl bg-muted p-1 sm:max-w-xs">
        {CITIES.map((c) => <button key={c} onClick={() => set({ city: c })} className={`rounded-lg py-2 text-sm ${city === c ? "bg-primary text-primary-foreground" : ""}`}>{c}</button>)}
      </div>
      <div className="mb-2 flex gap-2 overflow-x-auto pb-1">
        <button className={pill(!!s.wf)} onClick={() => set({ wf: s.wf ? undefined : true })}>Women-friendly</button>
        {SHIFTS.map((x) => <button key={x.value} className={pill(s.shift === x.value)} onClick={() => set({ shift: s.shift === x.value ? undefined : x.value })}>{x.label}</button>)}
      </div>
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        <button className={pill(!s.category)} onClick={() => set({ category: undefined })}>All</button>
        {(cats.data ?? []).map((c) => <button key={c.name} className={pill(s.category === c.name)} onClick={() => set({ category: c.name })}>{c.name}</button>)}
      </div>
      {jobs.isLoading ? <CardSkeletons n={4} /> : jobs.isError ? <p className="text-destructive">Couldn't load jobs. Please try again.</p> : (
        <>
          <p className="mb-3 text-sm font-medium text-muted-foreground">{jobs.data?.length ?? 0} jobs in {city}</p>
          {jobs.data?.length === 0 ? (
            <div className="rounded-2xl border bg-card p-6 text-center text-muted-foreground">No jobs match these filters. <Link to="/jobs" search={{ city }} className="text-accent">Clear filters</Link></div>
          ) : <div className="grid gap-3 md:grid-cols-2">{jobs.data?.map((j) => <JobCard key={j.id} job={j} />)}</div>}
        </>
      )}
    </Page>
  );
}
