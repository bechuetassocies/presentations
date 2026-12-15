-- La Table : à coller une seule fois dans Supabase > SQL Editor, puis "Run".
create table if not exists public.table_items (
  board text not null, key text not null, val jsonb, seq bigint not null,
  updated timestamptz not null default now(), primary key (board, key));
create index if not exists table_items_seq on public.table_items (board, seq);
create table if not exists public.table_images (
  board text not null, key text not null, data text not null, primary key (board, key));
create sequence if not exists public.table_seq;

-- Aucun accès direct : on ne passe que par les fonctions ci-dessous, avec l'identifiant du board.
alter table public.table_items enable row level security;
alter table public.table_images enable row level security;
revoke all on public.table_items, public.table_images from public, anon, authenticated;
revoke all on sequence public.table_seq from public, anon, authenticated;

create or replace function public.table_sync(b text, since bigint, patch jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare ms bigint := (extract(epoch from clock_timestamp()) * 1000)::bigint;
  r record; s text[]; k text; d text[]; cur jsonb; v jsonb; n bigint; res jsonb;
begin
  if b !~ '^[a-z0-9]{20,40}$' then raise exception 'board invalide'; end if;
  if patch is not null and patch <> '{}'::jsonb then
    if octet_length(patch::text) > 3000000 then raise exception 'envoi trop lourd'; end if;
    perform pg_advisory_xact_lock(hashtext(b));
    patch := replace(patch::text, '{".sv": "timestamp"}', ms::text)::jsonb;
    for r in select * from jsonb_each(patch) loop
      s := string_to_array(r.key, '/');
      if s[1] = 'meta' then k := 'meta'; d := s[2:];
      elsif s[1] in ('items', 'people') and s[2] ~ '^[a-z0-9]{1,40}$' then k := s[1] || '/' || s[2]; d := s[3:];
      else raise exception 'chemin invalide'; end if;
      v := nullif(r.value, 'null'::jsonb);
      select val into cur from public.table_items where board = b and key = k;
      if not found then cur := null; end if;
      if coalesce(cardinality(d), 0) = 0 then cur := v;
      else
        if cur is null then
          if s[1] = 'items' then continue; end if; -- élément déjà effacé par quelqu'un
          cur := '{}'::jsonb;
        end if;
        if v is null then cur := cur #- d;
        else
          if cardinality(d) = 2 and jsonb_typeof(cur -> d[1]) is distinct from 'object' then
            cur := jsonb_set(cur, d[1:1], '{}'::jsonb, true); end if;
          cur := jsonb_set(cur, d, v, true);
        end if;
      end if;
      insert into public.table_items (board, key, val, seq) values (b, k, cur, nextval('public.table_seq'))
      on conflict (board, key) do update set val = excluded.val, seq = excluded.seq, updated = now();
    end loop;
    delete from public.table_items where board = b and key like 'people/%' and updated < now() - interval '1 day';
  end if;
  select coalesce(max(seq), since), coalesce(jsonb_object_agg(key, val), '{}'::jsonb) into n, res
    from public.table_items where board = b and seq > since and (since > 0 or val is not null);
  return jsonb_build_object('now', ms, 'seq', n, 'rows', res);
end $$;

create or replace function public.table_image_put(b text, k text, d text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if b !~ '^[a-z0-9]{20,40}$' or k !~ '^[a-z0-9]{10,40}$' then raise exception 'identifiant invalide'; end if;
  if length(d) > 1200000 or d !~ '^data:image/(webp|jpeg|png);base64,' then raise exception 'image invalide'; end if;
  insert into public.table_images values (b, k, d) on conflict do nothing;
end $$;

create or replace function public.table_image_get(b text, k text)
returns text language sql stable security definer set search_path = '' as $$
  select data from public.table_images where board = b and key = k $$;

revoke all on function public.table_sync(text, bigint, jsonb), public.table_image_put(text, text, text), public.table_image_get(text, text) from public;
grant usage on schema public to anon;
grant execute on function public.table_sync(text, bigint, jsonb), public.table_image_put(text, text, text), public.table_image_get(text, text) to anon;
notify pgrst, 'reload schema';
