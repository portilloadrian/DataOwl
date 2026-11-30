-- Increment the view count for a published story.
-- The function is security-definer so public readers can record views
-- without receiving direct update access to the stories table.

create or replace function public.increment_story_view(story_uuid uuid)
returns void
language sql
security definer
set search_path to ''
as $function$
    update public.stories
    set view_count = view_count + 1
    where id = story_uuid
      and status = 'published';
$function$;

grant execute on function public.increment_story_view(uuid)
to anon, authenticated;
