-- Gelir/gider kötüye kullanım sınırları (arayüzle aynı: @mesai/core/finance MAX_FINANCE_AMOUNT, MAX_FINANCE_PER_MONTH).
-- Uygulama anahtarı herkese açık olduğu için arayüz atlanıp doğrudan REST'e yazılabilir; sınırlar burada da olmalı.

-- 1) Tek kalem en fazla 1.000.000 ₺. NOT VALID: mevcut satırlara dokunulmaz (kullanıcı verisi sessizce
--    değiştirilmez), yeni eklenen ve güncellenen her satır denetlenir.
alter table public.finance_items
  add constraint finance_amount_max check (amount <= 1000000) not valid;

-- 2) Kullanıcı başına bir ayda en fazla 200 kalem (toplam 10.000 sınırı 0019'da). Sayım (user_id, month)
--    indeksiyle yapılır. Kalem başka aya taşınırken (month değişirse) de denetlenir.
create or replace function public.enforce_finance_month_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  n int;
begin
  if tg_op = 'UPDATE' and new.month = old.month and new.user_id = old.user_id then
    return new;
  end if;
  select count(*) into n from public.finance_items where user_id = new.user_id and month = new.month;
  if n >= 200 then
    raise exception 'month_limit: bir ayda en fazla 200 kalem' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke execute on function public.enforce_finance_month_limit() from public, anon, authenticated;

create trigger finance_items_month_limit
  before insert or update of month, user_id on public.finance_items
  for each row execute function public.enforce_finance_month_limit();
