-- KVKK ve kullanım koşulları:
-- 1) Kullanım Koşulları kabulü kurulumda zorunlu; hangi sürümün ne zaman kabul edildiği saklanır (kanıt).
-- 2) "Raporlu" gün kaydı sağlık verisi (özel nitelikli) sayılabilir: ayrı ve isteğe bağlı açık rıza, zamanıyla saklanır.
--    Rıza geri çekilirse raporlu kayıtlar silinir.
-- 3) Yönetici çalışanın notlarını görmez: tabloya doğrudan okuma kapatılır, notsuz kayıtlar team_entries() ile okunur.

alter table public.profiles
  add column terms_version text,
  add column terms_accepted_at timestamptz,
  add column health_consent_at timestamptz;

-- Kurulum: 0020 ile aynı, ek olarak Kullanım Koşulları kabulü zorunlu ve kaydedilir.
create or replace function public.complete_setup(m jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  r text := coalesce(m->>'role','employee');
begin
  if uid is null then
    raise exception 'not authenticated';
  end if;
  if coalesce(m->>'terms_version','') = '' then
    raise exception 'terms_required';
  end if;
  update profiles set
    role = case when r='manager' then 'manager' else 'employee' end,
    full_name = coalesce(nullif(left(btrim(coalesce(m->>'full_name','')), 60), ''), full_name),
    setup_done = true,
    terms_version = left(m->>'terms_version', 20),
    terms_accepted_at = now()
  where id = uid and setup_done = false;
  if not found then
    raise exception 'setup_already_done';
  end if;
  perform _apply_setup(uid, m);
end $$;

-- Raporlu gün rızası: ver (zaman kaydedilir) ya da geri çek (raporlu kayıtlar silinir).
create or replace function public.set_health_consent(given boolean) returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not authenticated';
  end if;
  if given then
    update profiles set health_consent_at = now() where id = uid;
  else
    delete from entries where user_id = uid and type = 'sick';
    update profiles set health_consent_at = null where id = uid;
  end if;
end $$;
revoke execute on function public.set_health_consent(boolean) from public, anon;
grant execute on function public.set_health_consent(boolean) to authenticated;

-- Yönetici: bağlı çalışanların kayıtları, NOT OLMADAN.
drop policy "manager reads linked entries" on public.entries;

create or replace function public.team_entries(p_from date, p_to date)
returns table (id uuid, user_id uuid, work_date date, type text, hours numeric, start_time time, end_time time)
language sql stable security definer set search_path = public as $$
  select e.id, e.user_id, e.work_date, e.type, e.hours, e.start_time, e.end_time
  from entries e
  where is_manager_of(e.user_id) and e.work_date between p_from and p_to
  order by e.work_date, e.id
$$;
revoke execute on function public.team_entries(date, date) from public, anon;
grant execute on function public.team_entries(date, date) to authenticated;
