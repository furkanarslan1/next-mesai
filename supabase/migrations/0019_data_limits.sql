-- Veri sınırları: arayüzdeki maxLength'ler istemcide; uygulama anahtarı herkese açık olduğu için
-- biri kendi oturumuyla doğrudan REST'e istek atıp arayüzü atlayabilir. Sınırlar burada da olmalı.
-- (RLS zaten yalnızca kendi satırlarına yazdırır; bu migration veritabanının şişirilmesini engeller.)

-- 1) Mevcut veride sınırı aşan varsa kırp (kısıtlar eklenirken hata vermesin)
update public.profiles      set full_name = left(full_name, 60) where char_length(full_name) > 60;
update public.entries       set note      = left(note, 200)     where char_length(note) > 200;
update public.finance_items set category  = left(category, 30)  where char_length(category) > 30;
update public.shortcuts     set label     = left(label, 30)     where char_length(label) > 30;
update public.payslips      set note      = left(note, 200)     where char_length(note) > 200;

-- 2) Metin uzunlukları (arayüzle aynı: ad 60, not 200, kategori 30)
alter table public.profiles      add constraint profiles_full_name_len  check (char_length(full_name) <= 60);
alter table public.entries       add constraint entries_note_len        check (note is null or char_length(note) <= 200);
alter table public.finance_items add constraint finance_category_len    check (char_length(category) <= 30);
alter table public.shortcuts     add constraint shortcuts_label_len     check (char_length(label) <= 30);
alter table public.payslips      add constraint payslips_note_len       check (note is null or char_length(note) <= 200);

-- 3) JSON sütunlarının boyutu (gerçek kullanım birkaç yüz karakter)
alter table public.user_settings add constraint settings_budgets_size   check (octet_length(budgets::text) <= 4000);
alter table public.user_settings add constraint settings_rotation_size  check (shift_rotation is null or octet_length(shift_rotation::text) <= 2000);
alter table public.payslips      add constraint payslips_overtime_size  check (overtime_by_pct is null or octet_length(overtime_by_pct::text) <= 1000);

-- 4) Kullanıcı başına satır sayısı. Gerçek kullanımın çok üstünde (günde birkaç kayıtla onlarca yıl);
--    yalnızca toplu çöp eklemeyi durdurur. Sayım mevcut (user_id, ...) indeksleriyle yapılır.
create or replace function public.enforce_row_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  lim int := TG_ARGV[0]::int;
  n int;
begin
  execute format('select count(*) from %I.%I where user_id = $1', TG_TABLE_SCHEMA, TG_TABLE_NAME)
    into n using new.user_id;
  if n >= lim then
    raise exception 'row_limit: % en fazla % kayıt', TG_TABLE_NAME, lim using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke execute on function public.enforce_row_limit() from public, anon, authenticated;

create trigger entries_row_limit       before insert on public.entries       for each row execute function public.enforce_row_limit('20000');
create trigger finance_items_row_limit before insert on public.finance_items for each row execute function public.enforce_row_limit('10000');
create trigger shortcuts_row_limit     before insert on public.shortcuts     for each row execute function public.enforce_row_limit('20');
create trigger payslips_row_limit      before insert on public.payslips      for each row execute function public.enforce_row_limit('600');

create index if not exists payslips_user on public.payslips (user_id);

-- 5) Kayıt tetikleyicisi: ad kayıt verisinden (raw_user_meta_data) geliyor, istemci bunu dilediği gibi
--    gönderebilir. 0018 ile aynı, yalnız ad kırpılır (yoksa yeni kısıt kaydı tamamen düşürürdü).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  r text := coalesce(m->>'role','employee');
  h text;
  hv numeric;
  n int := 0;
  base numeric := nullif(_meta_num(m,'hourly_rate'), 0);
  wd numeric := least(greatest(coalesce(nullif(_meta_num(m,'weekday_percent'), 0), 150), 50), 500);
begin
  insert into profiles (id, full_name, role)
  values (new.id, left(btrim(coalesce(m->>'full_name','')), 60), case when r='manager' then 'manager' else 'employee' end);

  insert into user_settings (
    user_id, monthly_salary, hourly_rate, base_hourly_rate, weekday_percent, sunday_percent, holiday_percent,
    included_overtime_hours, sick_leave_unpaid, daily_hours, has_shift, shift_type, work_start, work_end,
    sunday_rate, holiday_rate,
    saturday_off, sick_deducts_overtime, goal_mode, monthly_goal_amount, monthly_goal_hours, annual_leave_days
  ) values (
    new.id,
    _meta_num(m,'monthly_salary'),
    coalesce(round(base * wd / 100, 2), 0),
    base,
    wd,
    least(greatest(coalesce(nullif(_meta_num(m,'sunday_percent'), 0), 150), 50), 500),
    least(greatest(coalesce(nullif(_meta_num(m,'holiday_percent'), 0), 200), 50), 500),
    least(greatest(coalesce(_meta_num(m,'included_overtime_hours'), 0), 0), 200),
    coalesce(m->>'sick_leave_unpaid','false') = 'true',
    least(coalesce(nullif(_meta_num(m,'daily_hours'), 0), 8), 24),
    coalesce(m->>'has_shift','false') = 'true',
    case when m->>'shift_type' in ('day','evening','night') then m->>'shift_type' else null end,
    _meta_time(m,'work_start'),
    _meta_time(m,'work_end'),
    _meta_num(m,'sunday_rate'),
    _meta_num(m,'holiday_rate'),
    coalesce(m->>'saturday_off','true') <> 'false',
    coalesce(m->>'sick_deducts_overtime','false') = 'true',
    case when m->>'goal_mode' = 'hours' then 'hours' else 'amount' end,
    _meta_num(m,'monthly_goal_amount'),
    least(_meta_num(m,'monthly_goal_hours'), 9999),
    case when m ? 'annual_leave_days' then least(round(_meta_num(m,'annual_leave_days'))::int, 60) else 14 end
  );

  -- Kayıt formundan "2.5,6.5" biçiminde gelen sık mesai saatleri kısayol olur (en fazla 8)
  foreach h in array string_to_array(left(coalesce(m->>'shortcut_hours',''), 200), ',') loop
    begin
      hv := h::numeric;
    exception when others then
      continue;
    end;
    if hv > 0 and hv <= 24 and n < 8 then
      n := n + 1;
      insert into shortcuts (user_id,label,hours,sort)
      values (new.id, hv::float8::text || ' saat', hv, n);
    end if;
  end loop;
  return new;
end $$;
