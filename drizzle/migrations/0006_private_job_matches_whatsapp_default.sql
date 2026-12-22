ALTER TABLE public.profiles ALTER COLUMN job_alert_channel SET DEFAULT 'whatsapp';
REVOKE ALL ON public.job_alerts FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.job_alerts TO authenticated;
GRANT ALL ON public.job_alerts TO service_role;