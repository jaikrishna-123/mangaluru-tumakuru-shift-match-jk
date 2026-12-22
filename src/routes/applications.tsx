import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Phone, Mail, MapPin } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Page, RequireRole } from "@/components/app/Shell";
import { useAuth } from "@/lib/auth";
import { fmtDate, pay } from "@/lib/format";

export const Route = createFileRoute("/applications")({
  head: () => ({ meta: [{ title: "My applications – Find My Work" }, { name: "description", content: "Track your job applications." }, { property: "og:title", content: "My applications" }, { property: "og:description", content: "Track your job applications." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: () => <RequireRole role="student"><Apps /></RequireRole>,
});

export const statusStyle: Record<string, string> = {
  pending: "bg-muted text-foreground", shortlisted: "bg-warning/20 text-foreground", accepted: "bg-success/15 text-success", rejected: "bg-destructive/10 text-destructive",
};

function Apps() {
  const { session } = useAuth();
  const [tab, setTab] = useState<"active" | "history">("active");
  const q = useQuery({
    queryKey: ["my-apps", session?.user.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("applications").select("id,status,created_at,job_id,jobs(id,title,job_date,hours,pay_amount,pay_unit,area,city,status,employers(business_name))").eq("student_id", session!.user.id).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const today = new Date().toISOString().slice(0, 10);
  const list = (q.data ?? []).filter((a) => {
    const past = a.status === "rejected" || !a.jobs || a.jobs.job_date < today || a.jobs.status === "completed";
    return tab === "history" ? past : !past;
  });
  return (
    <Page title="My applications">
      <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-muted p-1 sm:max-w-xs">
        {(["active", "history"] as const).map((t) => <button key={t} onClick={() => setTab(t)} className={`rounded-lg py-2 text-sm capitalize ${tab === t ? "bg-primary text-primary-foreground" : ""}`}>{t === "active" ? "Active" : "History"}</button>)}
      </div>
      {q.isLoading ? <div className="h-32 animate-pulse rounded-2xl bg-muted" /> : q.isError ? <p className="text-destructive">Couldn't load applications.</p> :
        list.length === 0 ? <div className="rounded-2xl border bg-card p-6 text-center text-muted-foreground">No applications here yet. <Link to="/jobs" className="text-accent">Find jobs</Link></div> :
        <div className="grid gap-3">{list.map((a) => (
          <div key={a.id} className="rounded-2xl border bg-card p-4">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
              <div className="min-w-0"><p className="truncate font-semibold">{a.jobs?.employers?.business_name}</p>
                <Link to="/jobs/$id" params={{ id: a.job_id }} className="text-sm text-accent">{a.jobs?.title}</Link>
                <p className="text-xs text-muted-foreground">{fmtDate(a.jobs?.job_date ?? null)} · {a.jobs?.hours} · {a.jobs ? pay(a.jobs.pay_amount, a.jobs.pay_unit) : ""}</p></div>
              <span className={`h-fit shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusStyle[a.status] ?? ""}`}>{a.status}</span>
            </div>
            {a.status === "accepted" && <AcceptedContact jobId={a.job_id} />}
          </div>
        ))}</div>}
    </Page>
  );
}

function AcceptedContact({ jobId }: { jobId: string }) {
  const q = useQuery({
    queryKey: ["contact", jobId],
    queryFn: async () => {
      const [c, v] = await Promise.all([supabase.rpc("get_employer_contact", { _job_id: jobId }), supabase.rpc("get_venue", { _job_id: jobId })]);
      return { contact: c.data?.[0], venue: v.data };
    },
  });
  if (!q.data) return null;
  return (
    <div className="mt-3 space-y-1 rounded-xl bg-success/10 p-3 text-sm">
      <p className="font-semibold">You're hired! Employer contact:</p>
      {q.data.venue && <p className="flex gap-2"><MapPin className="h-4 w-4" />{q.data.venue}</p>}
      {q.data.contact?.phone && <a href={`tel:${q.data.contact.phone}`} className="flex gap-2"><Phone className="h-4 w-4" />{q.data.contact.phone}</a>}
      {q.data.contact?.email && <a href={`mailto:${q.data.contact.email}`} className="flex gap-2"><Mail className="h-4 w-4" />{q.data.contact.email}</a>}
    </div>
  );
}
