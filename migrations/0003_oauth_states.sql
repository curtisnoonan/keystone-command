create table if not exists oauth_states (
  state text primary key,
  provider text not null,
  redirect_uri text not null,
  user_id text,
  code_verifier text,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists oauth_states_expires_idx on oauth_states (expires_at);

create table if not exists audit_events (
  id text primary key,
  user_id text,
  kind text not null,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists audit_events_user_idx on audit_events (user_id, created_at);
