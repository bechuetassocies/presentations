-- Multi 82 : avis de Clémence et projets réutilisables. S'ajoute à personnes.sql.
alter table public.table_people add column if not exists valid boolean not null default false;
-- l'administratrice et les personnes désignées peuvent donner un avis
create or replace function public.table_valid(tok text) returns boolean language plpgsql stable security definer set search_path = '' as $$
declare w record;
begin
  select * into w from public.table_who(tok);
  return coalesce(w.ok and (w.role = 'admin' or exists (select 1 from public.table_people where id = w.pid and valid)), false);
end $$;
-- un avis (champ v) envoyé par quelqu'un d'autre est ignoré ; le retirer après une modification reste possible
create or replace function public.table_clean(patch jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select coalesce(jsonb_object_agg(k, case when k ~ '^items/[a-z0-9]+$' and jsonb_typeof(x) = 'object' then x - 'v' else x end), '{}'::jsonb)
  from jsonb_each(patch) e(k, x) where not (k ~ '^items/[a-z0-9]+/v(/|$)' and (x <> 'null'::jsonb or k !~ '/v$')) $$;
create or replace function public.table_sync(b text, since bigint, patch jsonb, tok text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p boolean := public.table_guard(b, tok); r jsonb; ok boolean := public.table_valid(tok);
begin
  if not ok and patch is not null then patch := public.table_clean(patch); end if;
  r := public.table_sync_core(b, since, patch);
  if exists (select 1 from jsonb_object_keys(coalesce(patch, '{}'::jsonb)) k where k like 'items/%' or k = 'meta/title') then
    update public.table_boards x set touched = now(), title = y.t
      from (select coalesce(max(val ->> 'title'), '') t from public.table_items where board = b and key = 'meta') y
      where x.board = b and (x.title <> y.t or x.touched < now() - interval '1 minute');
  end if;
  return r || jsonb_build_object('priv', p, 'member', (select w.ok from public.table_who(tok) w), 'valid', ok,
    'cle', coalesce((select e.valid from public.table_people e join public.table_who(tok) w on w.pid = e.id), false));
end $$;
-- projets déjà saisis sur les boards auxquels la personne a accès, dans leur dernière version
create or replace function public.table_projects(tok text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.table_member(tok) then return '[]'::jsonb; end if;
  return (select coalesce(jsonb_agg(v order by v ->> 'n'), '[]'::jsonb) from (
    select distinct on (i.val ->> 'pk') i.val - 'x' - 'y' - 'z' - 'v' - 'votes' - 'com' v from public.table_items i join public.table_boards x on x.board = i.board
    where i.key like 'items/%' and i.val ->> 't' = 'proj' and i.val ->> 'pk' is not null and public.table_can(x.board, x.lvl, tok) order by i.val ->> 'pk', i.updated desc) q);
end $$;
create or replace function public.table_admin2(op text, x jsonb, tok text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare r jsonb := public.table_admin(op, x, tok);
begin
  if op = 'ajouter' and x ->> 'valid' = 'true' then update public.table_people set valid = true where id = (r ->> 'id')::bigint; end if;
  if op = 'liste' then return (select jsonb_agg(e || jsonb_build_object('v', (select valid from public.table_people where id = (e ->> 'id')::bigint)) order by o) from jsonb_array_elements(r) with ordinality t(e, o)); end if;
  return r;
end $$;
revoke all on function public.table_valid(text), public.table_clean(jsonb), public.table_sync(text, bigint, jsonb, text), public.table_projects(text), public.table_admin2(text, jsonb, text) from public, anon, authenticated;
grant execute on function public.table_sync(text, bigint, jsonb, text), public.table_projects(text), public.table_admin2(text, jsonb, text) to anon;
notify pgrst, 'reload schema';
