import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Bell } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { t } from "@/lib/i18n";
import { fmtDate, pay } from "@/lib/format";
import { Button } from "@/components/ui/button";

export function JobAlertsPanel() {
  const { session } = useAuth();
  const uid = session!.user.id;
  const qc = useQueryClient();
  const [chosen, setChosen] = useState<string[] | null>(null);
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const settings = useQuery({
    queryKey: ["job-alert-settings", uid],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles")
        .select("job_alert_categories,job_alerts_enabled,city,availability").eq("id", uid).single();
      if (error) throw error;
      return data;
    },
  });
  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("name").eq("active", true).order("name");
      if (error) throw error;
      return data;
    },
  });
  const matches = useQuery({
    queryKey: ["job-alert-matches", uid],
    queryFn: async () => {
      const { data, error } = await supabase.from("job_alerts")
        .select("id,created_at,jobs(id,title,city,category,job_date,pay_amount,pay_unit,status)")
        .eq("student_id", uid).order("created_at", { ascending: false }).order("id", { ascending: false }).limit(10);
      if (error) throw error;
      return data;
    },
  });
  const save = useMutation({
    mutationFn: async (input: { categories: string[]; enabled: boolean }) => {
      if (input.enabled && !input.categories.length) throw new Error(t("alertChoose"));
      const { data, error } = await supabase.from("profiles").update({
        job_alert_categories: input.categories, job_alerts_enabled: input.enabled,
      }).eq("id", uid).select("id").single();
      if (error || !data) throw new Error(t("alertError"));
    },
    onSuccess: () => {
      toast.success(t("alertSaved"));
      void qc.invalidateQueries({ queryKey: ["job-alert-settings", uid] });
      void qc.invalidateQueries({ queryKey: ["profile", uid] });
      void qc.invalidateQueries({ queryKey: ["job-alert-matches", uid] });
    },
    onError: (error) => toast.error(error.message),
  });
  if (settings.isPending || categories.isPending) return <section className="mt-6 max-w-lg rounded-2xl border bg-card p-5" aria-busy="true">{t("alertLoading")}</section>;
  if (settings.isError || categories.isError || !settings.data) return <section className="mt-6 max-w-lg rounded-2xl border bg-card p-5"><p role="alert">{t("alertLoadError")}</p><Button variant="outline" className="mt-3" onClick={() => { void settings.refetch(); void categories.refetch(); }}>{t("alertRetry")}</Button></section>;
  const selected = chosen ?? settings.data.job_alert_categories;
  const tracking = enabled ?? settings.data.job_alerts_enabled;
  const names = [...new Set([...(categories.data ?? []).map((c) => c.name), ...selected])];
  return (
    <section className="mt-6 max-w-lg space-y-5 rounded-2xl border bg-card p-5" aria-labelledby="job-alerts-title">
      <div className="flex items-center gap-2"><Bell className="h-5 w-5 text-accent" aria-hidden="true" /><h2 id="job-alerts-title" className="text-xl font-bold text-primary">{t("jobAlerts")}</h2></div>
      <p className="text-sm text-muted-foreground">{t("alertIntro")}</p>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save.mutate({ categories: selected, enabled: tracking }); }}>
        <fieldset disabled={save.isPending}><legend className="mb-2 text-sm font-semibold">{t("alertCategories")}</legend><div className="grid gap-2 sm:grid-cols-2">{names.map((name) => <label key={name} className="flex items-center gap-2 rounded-xl border p-3 text-sm"><input type="checkbox" checked={selected.includes(name)} onChange={(e) => setChosen(e.target.checked ? [...selected, name] : selected.filter((c) => c !== name))} className="h-4 w-4 accent-primary" />{name}</label>)}</div></fieldset>
        <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={tracking} disabled={save.isPending} onChange={(e) => setEnabled(e.target.checked)} className="h-4 w-4 accent-primary" />{t("alertTracking")}</label>
        <p className="text-xs text-muted-foreground">{t("alertConsent")}</p>
        <p className="rounded-xl bg-secondary p-4 text-sm">{t("alertInAppOnly")}</p>
        <Button type="submit" disabled={save.isPending}>{save.isPending ? t("alertSaving") : t("alertSave")}</Button>
      </form>
      <div className="border-t pt-4"><h3 className="mb-3 font-semibold">{t("alertMatches")}</h3>
        {matches.isPending ? <p className="text-sm text-muted-foreground">{t("alertLoading")}</p> : matches.isError ? <p role="alert" className="text-sm">{t("alertLoadError")} <button className="underline" onClick={() => void matches.refetch()}>{t("alertRetry")}</button></p> : !matches.data?.length ? <p className="text-sm text-muted-foreground">{t("alertEmpty")}</p> : <ul className="space-y-3">{matches.data.map((match) => <li key={match.id} className="rounded-xl border p-3">{match.jobs ? <><p className="font-medium">{match.jobs.title}</p><p className="mt-1 text-sm text-muted-foreground">{match.jobs.city} · {fmtDate(match.jobs.job_date)} · {pay(match.jobs.pay_amount, match.jobs.pay_unit)}</p><Link className="mt-2 inline-block text-sm font-semibold text-accent underline" to="/jobs/$id" params={{ id: match.jobs.id }}>{t("alertView")}</Link></> : <p className="text-sm text-muted-foreground">{t("alertUnavailable")}</p>}</li>)}</ul>}
      </div>
    </section>
  );
}