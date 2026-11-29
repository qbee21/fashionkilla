create or replace function public.get_post_engagement_summary(target_post_ids uuid[], period_start timestamptz)
returns table (post_id uuid, like_count bigint, comment_count bigint, weekly_like_count bigint)
language sql
stable
security definer
set search_path = public
as $$
  select
    post.id,
    (select count(*) from public.post_likes like_row where like_row.post_id = post.id),
    (select count(*) from public.comments comment_row where comment_row.post_id = post.id and comment_row.deleted_at is null),
    (select count(*) from public.post_likes weekly_like where weekly_like.post_id = post.id and weekly_like.created_at >= period_start)
  from public.posts post
  where post.id = any(target_post_ids)
    and post.status = 'published'
    and post.visibility = 'public'
    and post.deleted_at is null;
$$;

revoke all on function public.get_post_engagement_summary(uuid[], timestamptz) from public;
grant execute on function public.get_post_engagement_summary(uuid[], timestamptz) to anon, authenticated;

notify pgrst, 'reload schema';
