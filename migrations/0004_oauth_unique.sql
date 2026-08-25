create unique index if not exists oauth_connections_user_provider_idx
  on oauth_connections (user_id, provider);
