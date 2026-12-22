ALTER TABLE public.profiles ADD COLUMN job_alert_categories text[] NOT NULL DEFAULT '{}', ADD COLUMN job_alerts_enabled boolean NOT NULL DEFAULT false, ADD COLUMN job_alert_channel text NOT NULL DEFAULT 'email' CHECK (job_alert_channel IN ('email','whatsapp','both'));
CREATE TABLE public.job_alerts (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, job_id uuid NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(student_id,job_id));
CREATE INDEX job_alerts_student_created_idx ON public.job_alerts(student_id,created_at DESC,id DESC);
CREATE INDEX job_alerts_job_idx ON public.job_alerts(job_id);
GRANT SELECT ON public.job_alerts TO authenticated;
GRANT ALL ON public.job_alerts TO service_role;
ALTER TABLE public.job_alerts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "students read own job matches" ON public.job_alerts FOR SELECT TO authenticated USING (student_id = (SELECT auth.uid()));
CREATE FUNCTION public.job_matches_interests(student_city text, interested_categories text[], available_shifts text[], posted_city text, posted_category text, posted_shift text) RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = public AS $$ SELECT student_city = posted_city AND posted_category = ANY(interested_categories) AND (cardinality(available_shifts) = 0 OR posted_shift = ANY(available_shifts)); $$;
REVOKE EXECUTE ON FUNCTION public.job_matches_interests(text,text[],text[],text,text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.job_matches_interests(text,text[],text[],text,text,text) TO authenticated, service_role;
CREATE FUNCTION public.validate_job_alert_preferences() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN
IF cardinality(NEW.job_alert_categories) > 30 OR EXISTS (SELECT 1 FROM unnest(NEW.job_alert_categories) AS chosen(name) WHERE NOT EXISTS (SELECT 1 FROM public.categories c WHERE c.name=chosen.name)) THEN RAISE EXCEPTION 'Choose valid job categories'; END IF;
IF NEW.job_alerts_enabled AND cardinality(NEW.job_alert_categories)=0 THEN RAISE EXCEPTION 'Choose at least one job category'; END IF;
IF NEW.job_alerts_enabled AND NOT public.has_role(NEW.id,'student') THEN RAISE EXCEPTION 'Job interests are for students'; END IF;
RETURN NEW; END $$;
REVOKE EXECUTE ON FUNCTION public.validate_job_alert_preferences() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER validate_job_alert_preferences BEFORE UPDATE OF job_alert_categories,job_alerts_enabled,job_alert_channel ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.validate_job_alert_preferences();
CREATE FUNCTION public.save_new_job_matches() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN
IF NEW.status='open' AND NEW.job_date >= (now() AT TIME ZONE 'Asia/Kolkata')::date THEN
INSERT INTO public.job_alerts(student_id,job_id) SELECT p.id,NEW.id FROM public.profiles p WHERE p.job_alerts_enabled AND public.job_matches_interests(p.city,p.job_alert_categories,p.availability,NEW.city,NEW.category,NEW.shift_type) AND EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id=p.id AND r.role='student') ON CONFLICT (student_id,job_id) DO NOTHING;
END IF;
RETURN NEW; END $$;
REVOKE EXECUTE ON FUNCTION public.save_new_job_matches() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER save_new_job_matches AFTER INSERT ON public.jobs FOR EACH ROW EXECUTE FUNCTION public.save_new_job_matches();