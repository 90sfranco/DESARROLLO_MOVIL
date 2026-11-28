create table if not exists public.reportes (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  categoria text not null check (categoria in ('Obstáculo', 'Infraestructura', 'Otro')),
  descripcion text not null check (char_length(trim(descripcion)) > 0),
  latitud double precision not null,
  longitud double precision not null,
  accel_x double precision not null,
  accel_y double precision not null,
  accel_z double precision not null,
  elevation double precision not null,
  temperatura_c double precision not null,
  humedad_pct double precision not null
);

create index if not exists reportes_created_at_idx on public.reportes (created_at desc);
create index if not exists reportes_user_id_idx on public.reportes (user_id);

alter table public.reportes enable row level security;

grant select, insert on public.reportes to authenticated;

create policy "ver reportes del campus"
  on public.reportes
  for select
  to authenticated
  using (true);

create policy "crear mis reportes"
  on public.reportes
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);
