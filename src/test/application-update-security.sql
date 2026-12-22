-- Database regression test: run in a privileged transaction; no application rows are changed.
-- The same checks ran successfully with the application-update permission migration.
DO $regression$
BEGIN
  IF has_column_privilege('authenticated', 'public.applications', 'student_id', 'UPDATE')
    OR has_column_privilege('authenticated', 'public.applications', 'job_id', 'UPDATE')
    OR has_column_privilege('authenticated', 'public.applications', 'id', 'UPDATE')
    OR has_column_privilege('authenticated', 'public.applications', 'note', 'UPDATE')
    OR has_column_privilege('authenticated', 'public.applications', 'created_at', 'UPDATE') THEN
    RAISE EXCEPTION 'Application identity and submission fields must not be editable';
  END IF;
  IF NOT has_column_privilege('authenticated', 'public.applications', 'status', 'UPDATE') THEN
    RAISE EXCEPTION 'Application decisions must remain available';
  END IF;
  SET LOCAL ROLE authenticated;
  UPDATE public.applications SET status = 'accepted' WHERE false;
  BEGIN
    UPDATE public.applications SET student_id = '00000000-0000-0000-0000-000000000001', status = 'accepted' WHERE false;
    RAISE EXCEPTION 'Changing the applicant must be denied';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    UPDATE public.applications SET job_id = '00000000-0000-0000-0000-000000000001' WHERE false;
    RAISE EXCEPTION 'Changing the job must be denied';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  RESET ROLE;
END
$regression$;