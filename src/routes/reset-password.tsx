import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Page } from "@/components/app/Shell";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/app/PasswordInput";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Set new password – Find My Work" }, { name: "description", content: "Choose a new password." }] }),
  component: Reset,
});

function Reset() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const pw = String(new FormData(e.currentTarget).get("password") ?? "");
    if (pw.length < 8) { setErr("Password must be at least 8 characters"); return; }
    setBusy(true); setErr("");
    const { error } = await supabase.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) setErr("This reset link has expired. Please request a new one from the login page.");
    else { toast.success("Password updated!"); void navigate({ to: "/jobs" }); }
  }
  return (
    <Page>
      <form onSubmit={onSubmit} className="mx-auto max-w-sm space-y-4 rounded-2xl border bg-card p-6" noValidate>
        <h1 className="text-2xl font-bold text-primary">Set a new password</h1>
        <div><Label htmlFor="password">New password</Label><PasswordInput id="password" name="password" autoComplete="new-password" /></div>
        {err && <p className="text-sm text-destructive" role="alert">{err}</p>}
        <Button type="submit" className="w-full" disabled={busy}>{busy ? "Saving…" : "Save password"}</Button>
      </form>
    </Page>
  );
}
