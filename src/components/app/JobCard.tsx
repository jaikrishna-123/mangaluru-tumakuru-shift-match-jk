import { Link } from "@tanstack/react-router";
import { BadgeCheck, Clock, MapPin, Calendar, ShieldCheck } from "lucide-react";
import { pay, fmtDate, shiftLabel } from "@/lib/format";

export type JobRow = {
  id: string; title: string; category: string; city: string; area: string; job_date: string; hours: string;
  shift_type: string; pay_amount: number; pay_unit: string; women_friendly: boolean; status?: string;
  employers: { id: string; business_name: string; verified: boolean } | null;
};
export const JOB_SELECT = "id,title,category,city,area,job_date,hours,shift_type,pay_amount,pay_unit,women_friendly,status,employers(id,business_name,verified)";

export function JobCard({ job }: { job: JobRow }) {
  return (
    <article className="rounded-2xl border bg-card p-4 shadow-xs transition hover:shadow-md">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <div className="min-w-0">
          <Link to="/jobs/$id" params={{ id: job.id }} className="block truncate text-lg font-semibold text-primary hover:underline">{job.title}</Link>
          {job.employers && (
            <Link to="/employers/$id" params={{ id: job.employers.id }} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-accent">
              <span className="truncate">{job.employers.business_name}</span>
              {job.employers.verified && <BadgeCheck className="h-4 w-4 shrink-0 text-accent" aria-label="Verified employer" />}
            </Link>
          )}
        </div>
        <div className="shrink-0 text-right font-bold text-accent">{pay(job.pay_amount, job.pay_unit)}</div>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
        <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{job.area}, {job.city}</span>
        <span className="flex items-center gap-1"><Calendar className="h-4 w-4" />{fmtDate(job.job_date)}</span>
        <span className="flex items-center gap-1"><Clock className="h-4 w-4" />{job.hours}</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-muted px-2.5 py-1">{shiftLabel(job.shift_type)}</span>
        <span className="rounded-full bg-muted px-2.5 py-1">{job.category}</span>
        {job.women_friendly && <span className="flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 font-medium text-accent"><ShieldCheck className="h-3.5 w-3.5" />Women-friendly</span>}
      </div>
    </article>
  );
}

export function CardSkeletons({ n = 3 }: { n?: number }) {
  return <div className="grid gap-3">{Array.from({ length: n }, (_, i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-muted" />)}</div>;
}
