<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Data access is client-side Supabase queries guarded by RLS; private reads (applicants, venue, employer contact, admin stats) go through SECURITY DEFINER RPCs. Why: privacy must be enforced in the database, not the UI.
- jobs.venue_address is excluded from column grants; read it only via get_venue(). Why: exact address is shared only after acceptance.
- Policies that call has_role must be `to authenticated`; give anon its own policy. Why: anon cannot execute has_role.
- Roles live in user_roles, set at signup by handle_new_user (student|employer only); admins are granted manually.
- UI copy goes through src/lib/i18n.ts. Why: Kannada support later.
- Page motion (intro loader, smooth scroll) lives in src/components/app/Motion.tsx and respects prefers-reduced-motion. Why: low-end phones and accessibility.
- Use `accent` for readable amber text on light surfaces, `accent-soft` for gold highlights on dark surfaces, and `action`/`action-foreground` for gold job-action buttons. Why: separate text and fill colors preserve contrast.

- Authenticated application updates are granted on `status` only; keep applicant, job, and submission fields immutable. Why: employers must not redirect acceptance to a non-applicant and expose private contacts.

- Job-interest matching runs on new job inserts in the database; job_alerts contains private in-app matches, not an email queue. Why: matches must exist even when students are offline, with owner-only access.
- Job-interest settings only save in-app matches and do not invoke external delivery. Why: the user canceled WhatsApp alerts.
