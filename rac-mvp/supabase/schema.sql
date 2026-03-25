create table if not exists trades (
  id uuid primary key default gen_random_uuid(),
  wallet_address text not null,
  side text not null check (side in ('LONG', 'SHORT')),
  entry_price numeric not null,
  exit_price numeric not null,
  size numeric not null,
  pnl numeric not null,
  created_at timestamptz not null default now(),
  closed_at timestamptz not null default now(),
  status text not null default 'CLOSED'
);

create index if not exists trades_wallet_address_idx on trades (wallet_address);
create index if not exists trades_closed_at_idx on trades (closed_at desc);
