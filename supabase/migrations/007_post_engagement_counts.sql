create or replace function public.get_post_engagement_counts(target_post_ids uuid[])
returns table (post_id uuid, like_count bigint, comment_count bigint)
language sql
stable
security definer
set search_path = public
as $$
  select
    post.id,
    (select count(*) from public.post_likes like_row where like_row.post_id = post.id),
    (select count(*) from public.comments comment_row where comment_row.post_id = post.id and comment_row.deleted_at is null)
  from public.posts post
  where post.id = any(target_post_ids)
    and post.status = 'published'
    and post.visibility = 'public'
    and post.deleted_at is null;
$$;

revoke all on function public.get_post_engagement_counts(uuid[]) from public;
grant execute on function public.get_post_engagement_counts(uuid[]) to anon, authenticated;
