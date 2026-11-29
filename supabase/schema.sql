-- Asteria Online — Estrutura inicial no Supabase (Postgres 17)
-- Tabelas principais: asteria_metadata, asteria_accounts, asteria_characters

CREATE TABLE IF NOT EXISTS public.asteria_metadata (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.asteria_accounts (
  account_key TEXT PRIMARY KEY,
  username TEXT NOT NULL,
  salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at BIGINT NOT NULL,
  last_login_at BIGINT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.asteria_characters (
  storage_key TEXT PRIMARY KEY,
  user_id TEXT NOT NULL DEFAULT '',
  account TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL,
  class_name TEXT NOT NULL,
  level INTEGER NOT NULL DEFAULT 1,
  gold BIGINT NOT NULL DEFAULT 0,
  floor INTEGER NOT NULL DEFAULT 1,
  payload JSONB NOT NULL,
  updated_at BIGINT NOT NULL
);

-- Índices para consultas rápidas de contas, personagens e ranking
CREATE INDEX IF NOT EXISTS idx_asteria_accounts_username ON public.asteria_accounts (LOWER(username));
CREATE INDEX IF NOT EXISTS idx_asteria_characters_account ON public.asteria_characters (account);
CREATE INDEX IF NOT EXISTS idx_asteria_characters_user ON public.asteria_characters (user_id);
CREATE INDEX IF NOT EXISTS idx_asteria_characters_level ON public.asteria_characters (level DESC);
CREATE INDEX IF NOT EXISTS idx_asteria_characters_updated_at ON public.asteria_characters (updated_at DESC);

-- Segurança: Row Level Security (RLS) ativado em todas as tabelas
-- Sem políticas públicas: apenas o backend (service_role / secret key) acessa os dados.
ALTER TABLE public.asteria_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.asteria_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.asteria_characters ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.asteria_metadata FROM anon, authenticated;
REVOKE ALL ON TABLE public.asteria_accounts FROM anon, authenticated;
REVOKE ALL ON TABLE public.asteria_characters FROM anon, authenticated;

GRANT ALL ON TABLE public.asteria_metadata TO service_role;
GRANT ALL ON TABLE public.asteria_accounts TO service_role;
GRANT ALL ON TABLE public.asteria_characters TO service_role;
