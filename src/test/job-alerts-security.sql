-- Read-only regression checks for the production matching function and grants.
SELECT rule, actual IS NOT DISTINCT FROM expected AS passed FROM (VALUES
('interested job type matches', public.job_matches_interests('Mangaluru', ARRAY['Catering'], ARRAY['evening'], 'Mangaluru', 'Catering', 'evening'), true),
('uninterested job type does not match', public.job_matches_interests('Mangaluru', ARRAY['Retail'], ARRAY['evening'], 'Mangaluru', 'Catering', 'evening'), false),
('another city does not match', public.job_matches_interests('Mangaluru', ARRAY['Catering'], ARRAY['evening'], 'Tumakuru', 'Catering', 'evening'), false),
('unavailable shift does not match', public.job_matches_interests('Mangaluru', ARRAY['Catering'], ARRAY['weekend'], 'Mangaluru', 'Catering', 'evening'), false),
('no availability restriction matches any shift', public.job_matches_interests('Mangaluru', ARRAY['Catering'], ARRAY[]::text[], 'Mangaluru', 'Catering', 'evening'), true),
('no interests never matches', public.job_matches_interests('Mangaluru', ARRAY[]::text[], ARRAY[]::text[], 'Mangaluru', 'Catering', 'evening'), false),
('students cannot forge job matches', has_table_privilege('authenticated','public.job_alerts','INSERT'), false),
('public cannot read student matches', has_table_privilege('anon','public.job_alerts','SELECT'), false),
('students cannot modify another match', has_table_privilege('authenticated','public.job_alerts','UPDATE'), false)
) AS checks(rule, actual, expected);
