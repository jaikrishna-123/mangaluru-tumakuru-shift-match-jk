CREATE OR REPLACE FUNCTION public.guard_employer_update()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
begin
  if auth.uid() is not null and not public.has_role(auth.uid(),'admin') then
    new.verified := old.verified; new.rating := old.rating; new.pays_on_time_pct := old.pays_on_time_pct;
  end if;
  return new;
end $$;