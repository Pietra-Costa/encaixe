-- Cada visitante recebe um espaço: uma cópia própria dos dados fictícios (RN-60).
create table public.espacos (
  id uuid primary key default gen_random_uuid(),
  dados jsonb not null,
  versao integer not null default 1,
  usos_ia integer not null default 0,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table public.links (
  token text primary key check (length(token) >= 22),
  espaco_id uuid not null references public.espacos(id) on delete cascade,
  tipo text not null check (tipo in ('pedido', 'proposta')),
  pedido_id text,
  criado_em timestamptz not null default now(),
  check (tipo = 'pedido' or pedido_id is not null)
);
create index links_espaco_id_idx on public.links (espaco_id);

-- Só o servidor acessa. Sem políticas, e sem permissão para as chaves públicas.
alter table public.espacos enable row level security;
alter table public.links enable row level security;
revoke all on public.espacos, public.links from anon, authenticated;
grant select, insert, update, delete on public.espacos, public.links to service_role;
