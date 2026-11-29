-- Kullanım Koşulları'nın güncel sürümünü onaylatma: kurulumdan önce açılmış hesaplar (onay kutusu yokken) ve
-- koşullar güncellendiğinde herkes, uygulamaya girmeden önce güncel sürümü kabul eder. Sürüm ve tarih saklanır.
create or replace function public.accept_terms(version text) returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not authenticated';
  end if;
  if coalesce(version, '') = '' then
    raise exception 'terms_required';
  end if;
  update profiles set terms_version = left(version, 20), terms_accepted_at = now() where id = uid;
end $$;
revoke execute on function public.accept_terms(text) from public, anon;
grant execute on function public.accept_terms(text) to authenticated;
