-- Bechu board : personnes, liens personnels et accès board par board. S'ajoute à acces.sql.
create table if not exists public.table_people (
  id bigint generated always as identity primary key, name text not null, role text not null check (role in ('admin', 'agence', 'invite')),
  key_hash text unique, key_until timestamptz, key_once boolean not null default false, seen timestamptz, created timestamptz not null default now());
alter table public.table_tokens add column if not exists person bigint references public.table_people (id) on delete cascade;
create table if not exists public.table_rights (
  board text not null references public.table_boards (board) on delete cascade,
  person bigint not null references public.table_people (id) on delete cascade, primary key (board, person));
-- 0 : toute personne qui a le lien ; 1 : l'agence ; 2 : seulement les personnes choisies
alter table public.table_boards add column if not exists lvl int not null default 0 check (lvl between 0 and 2);
update public.table_boards set lvl = 1, priv = false where priv;
alter table public.table_people enable row level security;
alter table public.table_rights enable row level security;
revoke all on public.table_people, public.table_rights from public, anon, authenticated;

create or replace function public.table_who(tok text, out ok boolean, out pid bigint, out role text, out name text) language plpgsql stable security definer set search_path = '' as $$
begin
  select true, t.person, coalesce(p.role, 'agence'), p.name into ok, pid, role, name
    from public.table_tokens t left join public.table_people p on p.id = t.person where tok is not null and t.hash = public.table_sha(tok);
  ok := coalesce(ok, false);
end $$;
create or replace function public.table_member(tok text) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select w.ok and w.role in ('admin', 'agence') from public.table_who(tok) w), false) $$;
create or replace function public.table_can(b text, l int, tok text) returns boolean language plpgsql stable security definer set search_path = '' as $$
declare w record;
begin
  if l = 0 then return true; end if;
  select * into w from public.table_who(tok);
  if not w.ok then return false; end if;
  return w.role = 'admin' or (l = 1 and w.role = 'agence') or exists (select 1 from public.table_rights where board = b and person = w.pid);
end $$;
drop function if exists public.table_access(text, boolean, text);
create or replace function public.table_guard(b text, tok text) returns boolean language plpgsql stable security definer set search_path = '' as $$
declare l int;
begin
  select lvl into l from public.table_boards where board = b;
  if not found then raise sqlstate 'PT404' using message = 'board inconnu'; end if;
  if not public.table_can(b, l, tok) then raise sqlstate 'PT403' using message = case l when 2 then 'personnes' else 'agence' end; end if;
  return l > 0;
end $$;
create or replace function public.table_sync(b text, since bigint, patch jsonb, tok text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p boolean := public.table_guard(b, tok); r jsonb;
begin
  r := public.table_sync_core(b, since, patch);
  if exists (select 1 from jsonb_object_keys(coalesce(patch, '{}'::jsonb)) k where k like 'items/%' or k = 'meta/title') then
    update public.table_boards x set touched = now(), title = y.t
      from (select coalesce(max(val ->> 'title'), '') t from public.table_items where board = b and key = 'meta') y
      where x.board = b and (x.title <> y.t or x.touched < now() - interval '1 minute');
  end if;
  return r || jsonb_build_object('priv', p, 'member', (select ok from public.table_who(tok)));
end $$;

-- un lien personnel : valable 7 jours, sur plusieurs appareils
create or replace function public.table_newkey(i bigint) returns text language plpgsql security definer set search_path = '' as $$
declare k text := encode(extensions.gen_random_bytes(20), 'hex');
begin
  update public.table_people set key_hash = public.table_sha(k), key_until = now() + interval '7 days', key_once = false where id = i;
  return k;
end $$;
create or replace function public.table_key(k text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p record; t text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  select * into p from public.table_people where key_hash = public.table_sha(k) and key_until > now() for update;
  if not found then return '{"err":"lien"}'::jsonb; end if;
  update public.table_people set seen = now(), key_hash = case when key_once then null else key_hash end where id = p.id;
  insert into public.table_tokens (hash, name, person) values (public.table_sha(t), p.name, p.id);
  return jsonb_build_object('tok', t, 'name', p.name);
end $$;
-- premier choix du code : la personne devient administratrice
create or replace function public.table_setup(s text, code text, name text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare a bigint; r jsonb;
begin
  perform pg_advisory_xact_lock(8201);
  if not exists (select 1 from public.table_agency where setup_hash = public.table_sha(s)) then return '{"err":"lien"}'::jsonb; end if;
  if length(coalesce(code, '')) not between 8 and 64 then return '{"err":"court"}'::jsonb; end if;
  update public.table_agency set code_hash = extensions.crypt(code, extensions.gen_salt('bf', 9)), setup_hash = null where id = 1;
  delete from public.table_tokens where person is null;
  select id into a from public.table_people where role = 'admin' order by id limit 1;
  r := public.table_issue(name);
  update public.table_tokens set person = a where hash = public.table_sha(r ->> 'tok');
  return r;
end $$;
create or replace function public.table_create(b text, title text, who text, tok text) returns void language plpgsql security definer set search_path = '' as $$
declare w record;
begin
  select * into w from public.table_who(tok);
  if not w.ok or w.role = 'invite' then raise sqlstate 'PT403' using message = 'code requis'; end if;
  if b !~ '^[a-z0-9]{20,40}$' then raise exception 'board invalide'; end if;
  insert into public.table_boards (board, title, by) values (b, left(title, 120), left(who, 24));
  if w.pid is not null then insert into public.table_rights values (b, w.pid); end if;
end $$;
create or replace function public.table_list(tok text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare w record;
begin
  select * into w from public.table_who(tok);
  if not w.ok then return null; end if;
  return jsonb_build_object('role', w.role, 'name', w.name, 'boards', (select coalesce(jsonb_agg(jsonb_build_object('id', board, 't', title, 'l', lvl, 'at', (extract(epoch from touched) * 1000)::bigint) order by touched desc), '[]'::jsonb)
    from public.table_boards x where case when w.role = 'invite' then exists (select 1 from public.table_rights r where r.board = x.board and r.person = w.pid) else public.table_can(x.board, x.lvl, tok) end));
end $$;

-- partage d'un board
create or replace function public.table_share(b text, tok text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare w record; l int; ed boolean;
begin
  perform public.table_guard(b, tok);
  select * into w from public.table_who(tok); select lvl into l from public.table_boards where board = b;
  ed := w.ok and w.role in ('admin', 'agence');
  return jsonb_build_object('lvl', l, 'can', ed, 'moi', w.pid, 'people', case when ed and w.pid is not null then
    (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'n', name, 'r', role, 'on', exists (select 1 from public.table_rights r where r.board = b and r.person = p.id)) order by role, lower(name)), '[]'::jsonb) from public.table_people p) end);
end $$;
create or replace function public.table_share_set(b text, l int, ids jsonb, tok text) returns void language plpgsql security definer set search_path = '' as $$
declare w record;
begin
  perform public.table_guard(b, tok);
  select * into w from public.table_who(tok);
  if not w.ok or w.role = 'invite' or (w.pid is null and (l = 2 or ids is not null)) then raise sqlstate 'PT403' using message = 'lien personnel requis'; end if;
  if ids is not null then
    delete from public.table_rights where board = b and person <> w.pid;
    insert into public.table_rights select b, p.id from public.table_people p where ids @> to_jsonb(p.id) on conflict do nothing;
  end if;
  if l = 2 then insert into public.table_rights values (b, w.pid) on conflict do nothing; end if;
  update public.table_boards set lvl = l where board = b;
end $$;
-- gestion de l'équipe, réservée à l'administratrice
create or replace function public.table_admin(op text, x jsonb, tok text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare w record; i bigint := (x ->> 'id')::bigint;
begin
  select * into w from public.table_who(tok);
  if not w.ok or w.role <> 'admin' then raise sqlstate 'PT403' using message = 'administration'; end if;
  if op = 'liste' then
    return (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'n', name, 'r', role, 'vu', (extract(epoch from seen) * 1000)::bigint,
      'b', (select count(*) from public.table_rights r where r.person = p.id)) order by role, lower(name)), '[]'::jsonb) from public.table_people p);
  elsif op = 'ajouter' then
    if length(trim(coalesce(x ->> 'name', ''))) not between 1 and 40 or x ->> 'role' not in ('agence', 'invite') then raise exception 'personne invalide'; end if;
    insert into public.table_people (name, role) values (trim(x ->> 'name'), x ->> 'role') returning id into i;
    return jsonb_build_object('id', i, 'key', public.table_newkey(i));
  elsif op = 'code' then
    if length(coalesce(x ->> 'code', '')) not between 8 and 64 then return '{"err":"court"}'::jsonb; end if;
    update public.table_agency set code_hash = extensions.crypt(x ->> 'code', extensions.gen_salt('bf', 9)), setup_hash = null where id = 1;
    delete from public.table_tokens where person is null;
    return '{"ok":true}'::jsonb;
  end if;
  if not exists (select 1 from public.table_people where id = i and (role <> 'admin' or op = 'lien')) then raise exception 'personne inconnue'; end if;
  if op = 'lien' then return jsonb_build_object('id', i, 'key', public.table_newkey(i));
  elsif op = 'retirer' then delete from public.table_people where id = i; return '{"ok":true}'::jsonb; end if;
  raise exception 'action inconnue';
end $$;

revoke all on function public.table_who(text), public.table_member(text), public.table_can(text, int, text), public.table_guard(text, text), public.table_newkey(bigint),
  public.table_key(text), public.table_setup(text, text, text), public.table_create(text, text, text, text), public.table_list(text), public.table_sync(text, bigint, jsonb, text),
  public.table_share(text, text), public.table_share_set(text, int, jsonb, text), public.table_admin(text, jsonb, text) from public, anon, authenticated;
grant execute on function public.table_key(text), public.table_setup(text, text, text), public.table_create(text, text, text, text), public.table_list(text), public.table_sync(text, bigint, jsonb, text),
  public.table_share(text, text), public.table_share_set(text, int, jsonb, text), public.table_admin(text, jsonb, text) to anon;
notify pgrst, 'reload schema';
