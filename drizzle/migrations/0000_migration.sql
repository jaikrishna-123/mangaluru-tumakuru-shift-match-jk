create type public.app_role as enum ('student','employer','admin');
create type public.app_status as enum ('pending','shortlisted','accepted','rejected');
create type public.job_status as enum ('open','completed','flagged','removed');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "own roles" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));

-- private student/user profile
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  email text not null default '',
  city text not null default 'Mangaluru',
  skills text[] not null default '{}',
  availability text[] not null default '{}',
  experience text not null default '',
  created_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "own profile read" on public.profiles for select to authenticated using (id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "own profile update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create table public.cities (name text primary key, active boolean not null default true);
create table public.categories (name text primary key, active boolean not null default true);
grant select on public.cities, public.categories to anon, authenticated;
grant insert, update, delete on public.cities, public.categories to authenticated;
grant all on public.cities, public.categories to service_role;
alter table public.cities enable row level security;
alter table public.categories enable row level security;
create policy "read cities" on public.cities for select using (true);
create policy "admin cities" on public.cities for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "read cats" on public.categories for select using (true);
create policy "admin cats" on public.categories for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- public employer profile (no phone, no exact address)
create table public.employers (
  id uuid primary key,
  business_name text not null,
  city text not null default 'Mangaluru',
  area text not null default '',
  about text not null default '',
  tags text[] not null default '{}',
  verified boolean not null default false,
  rating numeric(2,1) not null default 0,
  pays_on_time_pct int not null default 100,
  created_at timestamptz not null default now()
);
grant select on public.employers to anon, authenticated;
grant update on public.employers to authenticated;
grant all on public.employers to service_role;
alter table public.employers enable row level security;
create policy "public employers" on public.employers for select using (true);
create policy "own employer update" on public.employers for update to authenticated using (id = auth.uid() or public.has_role(auth.uid(),'admin')) with check (id = auth.uid() or public.has_role(auth.uid(),'admin'));
-- employers cannot self-verify
create or replace function public.guard_employer_update() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if not public.has_role(auth.uid(),'admin') then
    new.verified := old.verified; new.rating := old.rating; new.pays_on_time_pct := old.pays_on_time_pct;
  end if;
  return new;
end $$;
create trigger employers_guard before update on public.employers for each row execute function public.guard_employer_update();

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  employer_id uuid not null references public.employers(id) on delete cascade,
  reviewer_display text not null,
  rating int not null default 5,
  body text not null default '',
  created_at timestamptz not null default now()
);
grant select on public.reviews to anon, authenticated;
grant all on public.reviews to service_role;
alter table public.reviews enable row level security;
create policy "public reviews" on public.reviews for select using (true);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  employer_id uuid not null references public.employers(id) on delete cascade,
  title text not null,
  description text not null default '',
  category text not null,
  city text not null,
  area text not null default '',
  venue_address text not null default '',
  job_date date not null,
  hours text not null,
  shift_type text not null default 'flexible',
  pay_amount int not null,
  pay_unit text not null default 'day',
  workers_needed int not null default 1,
  payment_date date,
  women_friendly boolean not null default false,
  women_friendly_checked boolean not null default false,
  safety_notes text[] not null default '{}',
  status job_status not null default 'open',
  created_at timestamptz not null default now()
);
-- venue_address is hidden from public via column grants
grant select (id, employer_id, title, description, category, city, area, job_date, hours, shift_type, pay_amount, pay_unit, workers_needed, payment_date, women_friendly, women_friendly_checked, safety_notes, status, created_at) on public.jobs to anon, authenticated;
grant insert, update, delete on public.jobs to authenticated;
grant all on public.jobs to service_role;
alter table public.jobs enable row level security;
create policy "public open jobs" on public.jobs for select using (status in ('open','completed') or employer_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "employer insert jobs" on public.jobs for insert to authenticated with check (employer_id = auth.uid() and public.has_role(auth.uid(),'employer'));
create policy "employer update jobs" on public.jobs for update to authenticated using (employer_id = auth.uid() or public.has_role(auth.uid(),'admin')) with check (employer_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "employer delete jobs" on public.jobs for delete to authenticated using (employer_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create or replace function public.guard_job_update() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if not public.has_role(auth.uid(),'admin') then
    new.women_friendly_checked := case when new.women_friendly = old.women_friendly then old.women_friendly_checked else false end;
    if new.status in ('flagged','removed') and old.status not in ('flagged','removed') then new.status := old.status; end if;
    if old.status in ('flagged','removed') then new.status := old.status; end if;
  end if;
  return new;
end $$;
create trigger jobs_guard before update on public.jobs for each row execute function public.guard_job_update();

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  status app_status not null default 'pending',
  note text not null default '',
  created_at timestamptz not null default now(),
  unique (job_id, student_id)
);
grant select, insert, update, delete on public.applications to authenticated;
grant all on public.applications to service_role;
alter table public.applications enable row level security;
create policy "student own apps" on public.applications for select to authenticated using (student_id = auth.uid() or public.has_role(auth.uid(),'admin') or exists (select 1 from public.jobs j where j.id = job_id and j.employer_id = auth.uid()));
create policy "student apply" on public.applications for insert to authenticated with check (student_id = auth.uid() and status = 'pending' and public.has_role(auth.uid(),'student'));
create policy "student withdraw" on public.applications for delete to authenticated using (student_id = auth.uid() and status = 'pending');
create policy "employer decide" on public.applications for update to authenticated using (exists (select 1 from public.jobs j where j.id = job_id and j.employer_id = auth.uid())) with check (exists (select 1 from public.jobs j where j.id = job_id and j.employer_id = auth.uid()));

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('job','employer')),
  target_id uuid not null,
  reason text not null,
  reporter_id uuid not null,
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);
grant select, insert, update on public.reports to authenticated;
grant all on public.reports to service_role;
alter table public.reports enable row level security;
create policy "report insert" on public.reports for insert to authenticated with check (reporter_id = auth.uid());
create policy "admin reports" on public.reports for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin resolve" on public.reports for update to authenticated using (public.has_role(auth.uid(),'admin'));

create table public.visits (
  id bigserial primary key,
  visitor_id text not null,
  path text not null default '/',
  created_at timestamptz not null default now()
);
grant insert on public.visits to anon, authenticated;
grant usage on sequence public.visits_id_seq to anon, authenticated;
grant all on public.visits to service_role;
alter table public.visits enable row level security;
create policy "log visit" on public.visits for insert to anon, authenticated with check (length(visitor_id) between 8 and 64 and length(path) < 200);
create policy "admin visits" on public.visits for select to authenticated using (public.has_role(auth.uid(),'admin'));

-- signup: role from metadata, only student/employer
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
declare r text := coalesce(new.raw_user_meta_data->>'role','student');
begin
  if r not in ('student','employer') then r := 'student'; end if;
  insert into public.profiles(id, full_name, email, city) values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), coalesce(new.email,''), coalesce(new.raw_user_meta_data->>'city','Mangaluru'));
  insert into public.user_roles(user_id, role) values (new.id, r::app_role);
  if r = 'employer' then
    insert into public.employers(id, business_name, city) values (new.id, coalesce(nullif(new.raw_user_meta_data->>'business_name',''),'My business'), coalesce(new.raw_user_meta_data->>'city','Mangaluru'));
  end if;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- applicants for employer: first name only until accepted
create or replace function public.get_applicants(_job_id uuid)
returns table(application_id uuid, status app_status, created_at timestamptz, display_name text, skills text[], availability text[], experience text, phone text, email text)
language sql stable security definer set search_path=public as $$
  select a.id, a.status, a.created_at,
    case when a.status='accepted' then p.full_name else split_part(p.full_name,' ',1) end,
    p.skills, p.availability, p.experience,
    case when a.status='accepted' then p.phone else null end,
    case when a.status='accepted' then p.email else null end
  from public.applications a join public.profiles p on p.id=a.student_id join public.jobs j on j.id=a.job_id
  where a.job_id=_job_id and (j.employer_id=auth.uid() or public.has_role(auth.uid(),'admin'))
  order by a.created_at
$$;
revoke execute on function public.get_applicants(uuid) from public, anon;
grant execute on function public.get_applicants(uuid) to authenticated;

-- venue address only for accepted student, owner, admin
create or replace function public.get_venue(_job_id uuid) returns text language sql stable security definer set search_path=public as $$
  select j.venue_address from public.jobs j where j.id=_job_id and (j.employer_id=auth.uid() or public.has_role(auth.uid(),'admin')
    or exists(select 1 from public.applications a where a.job_id=j.id and a.student_id=auth.uid() and a.status='accepted'))
$$;
revoke execute on function public.get_venue(uuid) from public, anon;
grant execute on function public.get_venue(uuid) to authenticated;

-- employer contact info for accepted student: employer's account email/phone from profiles
create or replace function public.get_employer_contact(_job_id uuid) returns table(phone text, email text) language sql stable security definer set search_path=public as $$
  select p.phone, p.email from public.jobs j join public.profiles p on p.id=j.employer_id
  where j.id=_job_id and exists(select 1 from public.applications a where a.job_id=j.id and a.student_id=auth.uid() and a.status='accepted')
$$;
revoke execute on function public.get_employer_contact(uuid) from public, anon;
grant execute on function public.get_employer_contact(uuid) to authenticated;

create or replace function public.admin_stats() returns json language plpgsql stable security definer set search_path=public as $$
declare res json;
begin
  if not public.has_role(auth.uid(),'admin') then raise exception 'not allowed'; end if;
  select json_build_object(
    'students', (select count(*) from user_roles where role='student'),
    'employers', (select count(*) from user_roles where role='employer'),
    'unverified', (select count(*) from employers e where not verified and exists(select 1 from user_roles r where r.user_id=e.id)),
    'live_jobs', (select count(*) from jobs where status='open'),
    'apps_week', (select count(*) from applications where created_at > now()-interval '7 days'),
    'visitors_week', (select count(distinct visitor_id) from visits where created_at > now()-interval '7 days'),
    'visitors_total', (select count(distinct visitor_id) from visits),
    'by_city', (select coalesce(json_agg(x),'[]') from (select city, count(*) filter (where status='open') as jobs from jobs group by city) x),
    'weekly', (select coalesce(json_agg(w order by w.week),'[]') from (
       select to_char(g.wk,'DD Mon') as week, g.wk,
         (select count(*) from user_roles where role='student' and date_trunc('week',created_at)=g.wk) students,
         (select count(*) from user_roles where role='employer' and date_trunc('week',created_at)=g.wk) employers,
         (select count(distinct visitor_id) from visits where date_trunc('week',created_at)=g.wk) visitors
       from generate_series(date_trunc('week',now())-interval '7 weeks', date_trunc('week',now()), interval '1 week') g(wk)) w)
  ) into res;
  return res;
end $$;
revoke execute on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;

create or replace function public.admin_list_users() returns table(user_id uuid, role app_role, full_name text, email text, city text, created_at timestamptz) language plpgsql stable security definer set search_path=public as $$
begin
  if not public.has_role(auth.uid(),'admin') then raise exception 'not allowed'; end if;
  return query select r.user_id, r.role, p.full_name, p.email, p.city, r.created_at from user_roles r left join profiles p on p.id=r.user_id order by r.created_at desc;
end $$;
revoke execute on function public.admin_list_users() from public, anon;
grant execute on function public.admin_list_users() to authenticated;

insert into public.cities(name) values ('Mangaluru'),('Tumakuru');
insert into public.categories(name) values ('Catering'),('Waiter'),('Wedding helper'),('Event decoration'),('Delivery'),('Retail'),('Office assistant'),('Other');

insert into public.employers(id,business_name,city,area,about,tags,verified,rating,pays_on_time_pct) values
('11111111-0000-0000-0000-000000000001','Ganesh Caterers','Mangaluru','Hampankatta','Family-run catering for weddings and functions across Dakshina Kannada since 2009.','{Wedding,Catering,Meals provided}',true,4.6,96),
('11111111-0000-0000-0000-000000000002','Sea Breeze Restaurant','Mangaluru','Kadri','Coastal seafood restaurant hiring evening waiters and kitchen helpers.','{Restaurant,Evening shifts}',true,4.4,98),
('11111111-0000-0000-0000-000000000003','City Mall Retail','Mangaluru','Bejai','Retail stores inside City Centre Mall. Women supervisors on every floor.','{Retail,Women supervisor,Air-conditioned}',true,4.7,100),
('11111111-0000-0000-0000-000000000004','QuickMart','Tumakuru','SIT Road','Grocery delivery across Tumakuru city. Bike needed for delivery roles.','{Delivery,Flexible}',true,4.2,94),
('11111111-0000-0000-0000-000000000005','Shubh Events','Tumakuru','BH Road','Event decoration and registration desks for college fests and expos.','{Events,Daytime,Public venue}',false,4.5,92);

insert into public.reviews(employer_id,reviewer_display,rating,body) values
('11111111-0000-0000-0000-000000000001','Priya K.',5,'Paid on the day, food was provided and staff were respectful.'),
('11111111-0000-0000-0000-000000000001','Rahul S.',4,'Long evening but well organised. Would work again.'),
('11111111-0000-0000-0000-000000000003','Ananya R.',5,'Women supervisor was helpful. Very safe workplace.');

insert into public.jobs(employer_id,title,description,category,city,area,venue_address,job_date,hours,shift_type,pay_amount,workers_needed,payment_date,women_friendly,women_friendly_checked,safety_notes) values
('11111111-0000-0000-0000-000000000001','Wedding helper','Help serve guests, set up tables and manage the buffet at a wedding reception. Food provided.','Wedding helper','Mangaluru','Hampankatta','Shree Hall, 2nd Cross, Hampankatta',current_date+6,'6pm–11pm','evening',800,6,current_date+8,false,false,'{}'),
('11111111-0000-0000-0000-000000000001','Catering staff','Serve lunch at a corporate event. Uniform provided.','Catering','Mangaluru','Lalbagh','Ocean Pearl, Lalbagh',current_date+3,'11am–4pm','one-day',650,10,current_date+4,true,true,'{"Daytime hours","Public venue"}'),
('11111111-0000-0000-0000-000000000002','Waiter','Take orders and serve tables during dinner service.','Waiter','Mangaluru','Kadri','Sea Breeze, Kadri Main Road',current_date+2,'7pm–11pm','evening',600,3,current_date+9,false,false,'{}'),
('11111111-0000-0000-0000-000000000003','Retail assistant','Help customers and arrange stock at a clothing store over the weekend.','Retail','Mangaluru','Bejai','City Centre Mall, Bejai, 1st floor',current_date+5,'10am–6pm','weekend',550,4,current_date+12,true,true,'{"Women supervisor on site","Daytime hours","Public venue"}'),
('11111111-0000-0000-0000-000000000005','Event registration desk','Register visitors and hand out passes at a college tech expo.','Event decoration','Tumakuru','BH Road','Glass House, BH Road',current_date+7,'9am–3pm','one-day',700,5,current_date+8,true,true,'{"Daytime hours","Public venue","Women coordinators"}'),
('11111111-0000-0000-0000-000000000005','Event decoration','Set up flowers and stage decoration for a college fest.','Event decoration','Tumakuru','BH Road','SIT Auditorium',current_date+9,'2pm–8pm','weekend',750,8,current_date+10,true,false,'{"Public venue"}'),
('11111111-0000-0000-0000-000000000004','Delivery partner','Deliver groceries within 5 km. Own bike and licence needed. Choose your hours.','Delivery','Tumakuru','SIT Road','QuickMart hub, SIT Road',current_date+1,'Any 4 hours','flexible',120,6,current_date+7,false,false,'{}'),
('11111111-0000-0000-0000-000000000004','Office assistant','Filing, data entry and phone calls at our office. Part-time weekday afternoons.','Office assistant','Tumakuru','Ashok Nagar','QuickMart office, Ashok Nagar',current_date+4,'2pm–6pm','evening',450,1,current_date+30,true,true,'{"Daytime hours","Women staff in office"}');
update public.jobs set pay_unit='hour' where title='Delivery partner';