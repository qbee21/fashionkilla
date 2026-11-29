do $$
declare
  existing_user record;
  candidate_username text;
begin
  for existing_user in
    select u.id, u.raw_user_meta_data ->> 'username' as requested_username
    from auth.users u
    left join public.profiles profile on profile.id = u.id
    where profile.id is null
  loop
    candidate_username := lower(btrim(coalesce(existing_user.requested_username, '')));

    if candidate_username !~ '^[a-z0-9_]{3,30}$'
      or exists (select 1 from public.profiles profile where profile.username = candidate_username)
    then
      candidate_username := 'user_' || replace(existing_user.id::text, '-', '');
    end if;

    insert into public.profiles (id, username)
    values (existing_user.id, candidate_username)
    on conflict (id) do nothing;

    insert into public.user_settings (user_id)
    values (existing_user.id)
    on conflict (user_id) do nothing;
  end loop;
end;
$$;
