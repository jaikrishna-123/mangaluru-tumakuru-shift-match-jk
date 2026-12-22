import { supabase } from "@/integrations/supabase/client";
// Anonymous visit counter: one random id per browser, one row per page view.
export function logVisit(path: string) {
  try {
    let id = localStorage.getItem("fmw_vid");
    if (!id) { id = crypto.randomUUID(); localStorage.setItem("fmw_vid", id); }
    void supabase.from("visits").insert({ visitor_id: id, path: path.slice(0, 190) });
  } catch { /* ignore */ }
}
