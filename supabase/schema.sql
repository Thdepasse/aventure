-- Base du voyage. À exécuter une fois dans Supabase > SQL Editor.
-- Choix assumé : tout visiteur du site peut lire ET modifier le programme.
-- L'historique ci-dessous permet de revenir en arrière.

create table public.voyage (
  id         text primary key,
  data       jsonb,
  version    integer not null default 0,
  updated_at timestamptz not null default now(),
  constraint voyage_forme check (data is null or jsonb_typeof(data -> 'etapes') = 'array'),
  constraint voyage_taille check (data is null or octet_length(data::text) < 8000000)
);

-- Versions précédentes : lisibles uniquement depuis le tableau de bord Supabase.
create table public.voyage_history (
  id       bigint generated always as identity primary key,
  saved_at timestamptz not null default now(),
  version  integer not null,
  data     jsonb not null
);

alter table public.voyage enable row level security;
alter table public.voyage_history enable row level security;

revoke all on public.voyage, public.voyage_history from anon, authenticated;
grant select on public.voyage to anon;
grant update (data, version) on public.voyage to anon;

create policy "lecture publique" on public.voyage for select to anon using (true);
create policy "modification publique" on public.voyage for update to anon
  using (true) with check (data is not null);

create function public.voyage_archive() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.version <> old.version + 1 then
    raise exception 'version inattendue';
  end if;
  new.updated_at := now();
  -- au plus une copie par minute
  if old.data is not null and not exists (
    select 1 from public.voyage_history where saved_at > now() - interval '1 minute'
  ) then
    insert into public.voyage_history (version, data) values (old.version, old.data);
    -- on garde les 100 dernières copies, plus la première de chaque jour
    delete from public.voyage_history
     where id not in (select id from public.voyage_history order by id desc limit 100)
       and id not in (select min(id) from public.voyage_history group by saved_at::date);
  end if;
  return new;
end $$;

create trigger voyage_archive before update on public.voyage
  for each row execute function public.voyage_archive();

insert into public.voyage (id) values ('asie');

-- Pour restaurer une version :
--   select id, saved_at, version from public.voyage_history order by id desc;
--   update public.voyage set version = version + 1,
--     data = (select data from public.voyage_history where id = 123) where id = 'asie';
