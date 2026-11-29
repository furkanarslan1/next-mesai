-- Supabase Security Advisor uyarıları (2026-11-29).

-- 1) search_path sabitlenir (yardımcılar yalnız pg_catalog fonksiyonları kullanıyor).
alter function public._meta_num(jsonb, text) set search_path = public;
alter function public._meta_time(jsonb, text) set search_path = public;

-- 2) Tetikleyici fonksiyonu dışarıdan çağrılamaz (tetikleyici olarak çalışmaya devam eder; yetki yalnız oluştururken bakılır).
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- 3) Giriş yapmamış (anon) biri çağıramaz. Giriş yapmış kullanıcı çağırabilir: is_manager_of yönetici satır kurallarında
--    (RLS) kullanılıyor, request_link yöneticinin davet koduyla bağlantı isteği. İkisi de yalnız çağıranın kendisiyle ilgili sonuç verir.
revoke execute on function public.is_manager_of(uuid) from public, anon;
grant execute on function public.is_manager_of(uuid) to authenticated;
revoke execute on function public.request_link(text) from public, anon;
grant execute on function public.request_link(text) to authenticated;
