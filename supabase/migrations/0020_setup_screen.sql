-- İlk girişten sonra kurulum ekranı.
-- Google/Apple ile girişte kayıt formu yoktur: kullanıcı oluşur ama rol, çalışma düzeni ve ücret bilgisi gelmez.
-- Bu bilgiler ilk girişten sonra kurulum ekranında sorulur ve complete_setup() ile bir kez kaydedilir.

-- Mevcut kullanıcılar kurulumu (eski kayıt formunda) zaten yaptı: varsayılan true.
alter table public.profiles add column setup_done boolean not null default true;

-- Kayıt/kurulum verisinden (signupData biçimi) ayarları ve kısayolları yazar. 0019 handle_new_user ile aynı kurallar.
-- Yalnızca iç kullanım: tetikleyici ve complete_setup çağırır.
create or replace function public._apply_setup(uid uuid, m jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare
  h text;
  hv numeric;
  n int := 0;
  base numeric := nullif(_meta_num(m,'hourly_rate'), 0);
  wd numeric := least(greatest(coalesce(nullif(_meta_num(m,'weekday_percent'), 0), 150), 50), 500);
begin
  update user_settings set
    monthly_salary = _meta_num(m,'monthly_salary'),
    hourly_rate = coalesce(round(base * wd / 100, 2), 0),
    base_hourly_rate = base,
    weekday_percent = wd,
    sunday_percent = least(greatest(coalesce(nullif(_meta_num(m,'sunday_percent'), 0), 150), 50), 500),
    holiday_percent = least(greatest(coalesce(nullif(_meta_num(m,'holiday_percent'), 0), 200), 50), 500),
    included_overtime_hours = least(greatest(coalesce(_meta_num(m,'included_overtime_hours'), 0), 0), 200),
    sick_leave_unpaid = coalesce(m->>'sick_leave_unpaid','false') = 'true',
    daily_hours = least(coalesce(nullif(_meta_num(m,'daily_hours'), 0), 8), 24),
    has_shift = coalesce(m->>'has_shift','false') = 'true',
    shift_type = case when m->>'shift_type' in ('day','evening','night') then m->>'shift_type' else null end,
    work_start = _meta_time(m,'work_start'),
    work_end = _meta_time(m,'work_end'),
    sunday_rate = _meta_num(m,'sunday_rate'),
    holiday_rate = _meta_num(m,'holiday_rate'),
    saturday_off = coalesce(m->>'saturday_off','true') <> 'false',
    sick_deducts_overtime = coalesce(m->>'sick_deducts_overtime','false') = 'true',
    goal_mode = case when m->>'goal_mode' = 'hours' then 'hours' else 'amount' end,
    monthly_goal_amount = _meta_num(m,'monthly_goal_amount'),
    monthly_goal_hours = least(_meta_num(m,'monthly_goal_hours'), 9999),
    annual_leave_days = case when m ? 'annual_leave_days' then least(round(_meta_num(m,'annual_leave_days'))::int, 60) else 14 end
  where user_id = uid;

  -- "2.5,6.5" biçiminde gelen sık mesai saatleri kısayol olur (en fazla 8)
  foreach h in array string_to_array(left(coalesce(m->>'shortcut_hours',''), 200), ',') loop
    begin
      hv := h::numeric;
    exception when others then
      continue;
    end;
    if hv > 0 and hv <= 24 and n < 8 then
      n := n + 1;
      insert into shortcuts (user_id,label,hours,sort)
      values (uid, hv::float8::text || ' saat', hv, n);
    end if;
  end loop;
end $$;
revoke execute on function public._apply_setup(uuid, jsonb) from public, anon, authenticated;

-- Yeni kullanıcı. Kayıt verisinde rol varsa (eski e-posta kayıt formu, eski uygulama sürümleri) kurulum yapılmış sayılır;
-- yoksa (Google/Apple, yeni e-posta kaydı) setup_done = false ve uygulama kurulum ekranını açar.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  r text := coalesce(m->>'role','employee');
begin
  insert into profiles (id, full_name, role, setup_done)
  values (
    new.id,
    -- Google "full_name" ve "name" verir; Apple çoğu zaman ad vermez (kurulumda sorulur)
    left(btrim(coalesce(nullif(m->>'full_name',''), m->>'name', '')), 60),
    case when r='manager' then 'manager' else 'employee' end,
    m ? 'role'
  );
  insert into user_settings (user_id) values (new.id);
  perform _apply_setup(new.id, m);
  return new;
end $$;

-- Kurulum ekranı: rol, ad, çalışma düzeni, ücret ve hedef. Yalnızca bir kez (setup_done = false iken) çalışır;
-- böylece rol sonradan değiştirilemez (0010'daki sütun yetkileri gibi).
create or replace function public.complete_setup(m jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  r text := coalesce(m->>'role','employee');
begin
  if uid is null then
    raise exception 'not authenticated';
  end if;
  update profiles set
    role = case when r='manager' then 'manager' else 'employee' end,
    full_name = coalesce(nullif(left(btrim(coalesce(m->>'full_name','')), 60), ''), full_name),
    setup_done = true
  where id = uid and setup_done = false;
  if not found then
    raise exception 'setup_already_done';
  end if;
  perform _apply_setup(uid, m);
end $$;
revoke execute on function public.complete_setup(jsonb) from public, anon;
grant execute on function public.complete_setup(jsonb) to authenticated;
