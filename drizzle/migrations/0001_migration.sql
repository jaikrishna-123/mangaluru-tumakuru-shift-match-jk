drop policy "public open jobs" on public.jobs;
create policy "public open jobs" on public.jobs for select to anon using (status in ('open','completed'));
create policy "auth read jobs" on public.jobs for select to authenticated using (status in ('open','completed') or employer_id = auth.uid() or public.has_role(auth.uid(),'admin'));