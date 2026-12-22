CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
  and (_user_id = auth.uid() or auth.uid() is null) $$;

CREATE OR REPLACE FUNCTION public.guard_job_insert()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
begin
  if not public.has_role(auth.uid(),'admin') then
    new.women_friendly_checked := false;
    if new.status in ('flagged','removed','completed') then new.status := 'open'; end if;
  end if;
  return new;
end $$;
REVOKE EXECUTE ON FUNCTION public.guard_job_insert() FROM public, anon, authenticated;
CREATE TRIGGER jobs_insert_guard BEFORE INSERT ON public.jobs FOR EACH ROW EXECUTE FUNCTION public.guard_job_insert();

DROP POLICY "employer insert jobs" ON public.jobs;
CREATE POLICY "employer insert jobs" ON public.jobs FOR INSERT TO authenticated
WITH CHECK (employer_id = (select auth.uid()) AND (select public.has_role((select auth.uid()),'employer'))
  AND exists (select 1 from public.employers e where e.id = (select auth.uid()) and e.verified));