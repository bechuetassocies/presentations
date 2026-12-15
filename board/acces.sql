-- Bechu board : code d'agence, liste commune, boards réservés. S'ajoute à base.sql.
create extension if not exists pgcrypto with schema extensions;
create table if not exists public.table_boards (
  board text primary key, title text not null default '', by text not null default '',
  priv boolean not null default false, created timestamptz not null default now(), touched timestamptz not null default now());
create table if not exists public.table_agency (
  id int primary key default 1 check (id = 1), code_hash text, setup_hash text);
create table if not exists public.table_tokens (
  hash text primary key, name text not null default '', created timestamptz not null default now());
create table if not exists public.table_fails (at timestamptz not null default now());
insert into public.table_agency (id) values (1) on conflict do nothing;
insert into public.table_boards (board, title, touched)
  select board, coalesce(max(val ->> 'title') filter (where key = 'meta'), ''), max(updated)
  from public.table_items group by board on conflict do nothing;

alter table public.table_boards enable row level security;
alter table public.table_agency enable row level security;
alter table public.table_tokens enable row level security;
alter table public.table_fails enable row level security;
revoke all on public.table_boards, public.table_agency, public.table_tokens, public.table_fails from public, anon, authenticated;

create or replace function public.table_sha(t text) returns text language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to(t, 'UTF8')), 'hex') $$;
-- l'appareil a-t-il déjà donné le bon code ?
create or replace function public.table_member(tok text) returns boolean language sql stable security definer set search_path = '' as $$
  select tok is not null and exists (select 1 from public.table_tokens where hash = public.table_sha(tok)) $$;
create or replace function public.table_guard(b text, tok text) returns boolean language plpgsql stable security definer set search_path = '' as $$
declare p boolean;
begin
  select priv into p from public.table_boards where board = b;
  if not found then raise sqlstate 'PT404' using message = 'board inconnu'; end if;
  if p and not public.table_member(tok) then raise sqlstate 'PT403' using message = 'board réservé'; end if;
  return p;
end $$;
create or replace function public.table_issue(name text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare t text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  insert into public.table_tokens (hash, name) values (public.table_sha(t), left(coalesce(name, ''), 24));
  return jsonb_build_object('tok', t);
end $$;

create or replace function public.table_unlock(code text, name text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare h text;
begin
  perform pg_advisory_xact_lock(8201);
  delete from public.table_fails where at < now() - interval '10 minutes';
  if (select count(*) from public.table_fails) >= 40 then return '{"err":"attente"}'::jsonb; end if;
  select code_hash into h from public.table_agency where id = 1;
  if h is null or length(code) > 72 or extensions.crypt(code, h) <> h then
    insert into public.table_fails default values;
    return '{"err":"code"}'::jsonb;
  end if;
  return public.table_issue(name);
end $$;
-- choix du code, avec un lien à usage unique ; déconnecte tous les appareils
create or replace function public.table_setup(s text, code text, name text) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(8201);
  if not exists (select 1 from public.table_agency where setup_hash = public.table_sha(s)) then return '{"err":"lien"}'::jsonb; end if;
  if length(coalesce(code, '')) not between 8 and 64 then return '{"err":"court"}'::jsonb; end if;
  update public.table_agency set code_hash = extensions.crypt(code, extensions.gen_salt('bf', 9)), setup_hash = null where id = 1;
  delete from public.table_tokens where hash is not null;
  return public.table_issue(name);
end $$;
create or replace function public.table_create(b text, title text, who text, tok text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.table_member(tok) then raise sqlstate 'PT403' using message = 'code requis'; end if;
  if b !~ '^[a-z0-9]{20,40}$' then raise exception 'board invalide'; end if;
  insert into public.table_boards (board, title, by) values (b, left(title, 120), left(who, 24)) on conflict do nothing;
end $$;
create or replace function public.table_list(tok text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.table_member(tok) then return null; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', board, 't', title, 'by', by, 'p', priv, 'at', (extract(epoch from touched) * 1000)::bigint) order by touched desc), '[]'::jsonb) from public.table_boards);
end $$;
create or replace function public.table_access(b text, p boolean, tok text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.table_member(tok) then raise sqlstate 'PT403' using message = 'code requis'; end if;
  update public.table_boards set priv = p where board = b;
end $$;

-- mêmes fonctions qu'avant, avec le contrôle d'accès devant
do $$ begin
  if to_regprocedure('public.table_sync(text,bigint,jsonb)') is not null then
    alter function public.table_sync(text, bigint, jsonb) rename to table_sync_core;
    alter function public.table_image_put(text, text, text) rename to table_image_put_core;
    alter function public.table_image_get(text, text) rename to table_image_get_core;
  end if; end $$;
create or replace function public.table_sync(b text, since bigint, patch jsonb, tok text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p boolean := public.table_guard(b, tok); r jsonb;
begin
  r := public.table_sync_core(b, since, patch);
  if exists (select 1 from jsonb_object_keys(coalesce(patch, '{}'::jsonb)) k where k like 'items/%' or k = 'meta/title') then
    update public.table_boards x set touched = now(), title = y.t
      from (select coalesce(max(val ->> 'title'), '') t from public.table_items where board = b and key = 'meta') y
      where x.board = b and (x.title <> y.t or x.touched < now() - interval '1 minute');
  end if;
  return r || jsonb_build_object('priv', p, 'member', public.table_member(tok));
end $$;
create or replace function public.table_image_put(b text, k text, d text, tok text default null) returns void language plpgsql security definer set search_path = '' as $$
begin perform public.table_guard(b, tok); perform public.table_image_put_core(b, k, d); end $$;
create or replace function public.table_image_get(b text, k text, tok text default null) returns text language plpgsql stable security definer set search_path = '' as $$
begin perform public.table_guard(b, tok); return public.table_image_get_core(b, k); end $$;

-- fonctions internes fermées, fonctions publiques ouvertes
revoke all on function public.table_sha(text), public.table_member(text), public.table_guard(text, text), public.table_issue(text),
  public.table_sync_core(text, bigint, jsonb), public.table_image_put_core(text, text, text), public.table_image_get_core(text, text),
  public.table_unlock(text, text), public.table_setup(text, text, text), public.table_create(text, text, text, text), public.table_list(text),
  public.table_access(text, boolean, text), public.table_sync(text, bigint, jsonb, text), public.table_image_put(text, text, text, text), public.table_image_get(text, text, text)
  from public, anon, authenticated;
grant execute on function public.table_unlock(text, text), public.table_setup(text, text, text), public.table_create(text, text, text, text), public.table_list(text),
  public.table_access(text, boolean, text), public.table_sync(text, bigint, jsonb, text), public.table_image_put(text, text, text, text), public.table_image_get(text, text, text) to anon;
notify pgrst, 'reload schema';
