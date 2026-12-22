import { useState } from "react";
import { Flag } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function ReportButton({ type, id, label }: { type: "job" | "employer"; id: string; label: string }) {
  const { session } = useAuth();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit() {
    if (!session) { toast.error("Please log in to report."); return; }
    const r = reason.trim();
    if (r.length < 5 || r.length > 500) { toast.error("Please describe the problem (5–500 characters)."); return; }
    setBusy(true);
    const { error } = await supabase.from("reports").insert({ target_type: type, target_id: id, reason: r, reporter_id: session.user.id });
    setBusy(false);
    if (error) toast.error("Could not send report. Try again.");
    else { toast.success("Thanks. Our team will review it."); setOpen(false); setReason(""); }
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><button className="flex items-center gap-1 text-sm text-destructive hover:underline"><Flag className="h-4 w-4" />{label}</button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>{label}</DialogTitle></DialogHeader>
        <p className="text-sm text-muted-foreground">Reports are private. The employer won't see who reported.</p>
        <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="What's wrong? e.g. asked for money, unsafe venue, fake job" maxLength={500} />
        <Button onClick={submit} disabled={busy}>{busy ? "Sending…" : "Send report"}</Button>
      </DialogContent>
    </Dialog>
  );
}
