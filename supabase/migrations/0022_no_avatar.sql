-- Veri azaltma (KVKK ölçülülük): Google ile girişte gelen profil fotoğrafı bağlantısı uygulamada kullanılmıyor,
-- saklanmaz. Supabase her girişte sağlayıcı bilgisini yeniden yazdığı için tetikleyiciyle her seferinde temizlenir.

create or replace function public.strip_avatar_meta() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_table_name = 'users' then
    new.raw_user_meta_data := coalesce(new.raw_user_meta_data, '{}'::jsonb) - 'avatar_url' - 'picture';
  else
    new.identity_data := coalesce(new.identity_data, '{}'::jsonb) - 'avatar_url' - 'picture';
  end if;
  return new;
end $$;
revoke execute on function public.strip_avatar_meta() from public, anon, authenticated;

drop trigger if exists strip_avatar_users on auth.users;
create trigger strip_avatar_users before insert or update of raw_user_meta_data on auth.users
  for each row execute function public.strip_avatar_meta();
update auth.users set raw_user_meta_data = raw_user_meta_data - 'avatar_url' - 'picture'
  where raw_user_meta_data ?| array['avatar_url', 'picture'];

-- auth.identities (sağlayıcı kaydı) da fotoğraf bağlantısını tutar. Bu tabloda tetikleyici yetkisi yoksa
-- migration durmasın: users tarafı yine temizlenir.
do $$
begin
  drop trigger if exists strip_avatar_identities on auth.identities;
  create trigger strip_avatar_identities before insert or update of identity_data on auth.identities
    for each row execute function public.strip_avatar_meta();
  update auth.identities set identity_data = identity_data - 'avatar_url' - 'picture'
    where identity_data ?| array['avatar_url', 'picture'];
exception when insufficient_privilege then
  raise notice 'auth.identities tetikleyicisi eklenemedi (yetki yok); yalnızca auth.users temizleniyor';
end $$;
