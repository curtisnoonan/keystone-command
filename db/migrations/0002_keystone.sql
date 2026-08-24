create table if not exists characters (
  id text primary key,
  user_id text not null,
  region text not null,
  realm text not null,
  realm_slug text not null,
  name text not null,
  class_name text,
  spec_name text,
  role text,
  is_main boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, region, realm_slug, name)
);
create index if not exists characters_user_id_idx on characters (user_id);

create table if not exists character_snapshots (
  id text primary key,
  user_id text not null,
  character_id text not null references characters(id) on delete cascade,
  season_key text not null,
  payload jsonb not null,
  provider text not null,
  observed_at timestamptz not null default now()
);
create index if not exists character_snapshots_user_idx on character_snapshots (user_id, character_id);

create table if not exists provider_connections (
  id text primary key,
  user_id text not null,
  provider text not null,
  status text not null,
  expires_at timestamptz,
  last_success_at timestamptz,
  unique (user_id, provider)
);

create table if not exists oauth_connections (
  id text primary key,
  user_id text not null,
  provider text not null,
  token_ciphertext text not null,
  key_version text not null,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists application_attempts (
  id text primary key,
  user_id text not null,
  character_id text,
  target text not null,
  role text not null,
  outcome text not null,
  notes text,
  applied_at timestamptz not null default now()
);
create index if not exists application_attempts_user_idx on application_attempts (user_id);

create table if not exists addon_imports (
  id text primary key,
  user_id text not null,
  character_id text,
  schema_version int not null,
  payload jsonb not null,
  checksum text not null,
  imported_at timestamptz not null default now()
);

create table if not exists sync_jobs (
  id text primary key,
  user_id text not null,
  character_id text,
  kind text not null,
  status text not null,
  attempts int not null default 0,
  last_error text,
  run_after timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists provider_request_cache (
  id text primary key,
  cache_key text not null unique,
  provider text not null,
  payload jsonb not null,
  expires_at timestamptz not null
);

create table if not exists provider_health_events (
  id text primary key,
  provider text not null,
  status text not null,
  detail text,
  created_at timestamptz not null default now()
);

create table if not exists audit_events (
  id text primary key,
  user_id text,
  kind text not null,
  detail text,
  created_at timestamptz not null default now()
);

create table if not exists recommendation_runs (
  id text primary key,
  user_id text not null,
  character_id text,
  mode text not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public_profile_settings (
  user_id text primary key,
  enabled boolean not null default false
);
