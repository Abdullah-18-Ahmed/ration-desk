create table if not exists families (
  id bigint generated always as identity primary key,
  cnic text not null unique,
  name text not null,
  phone text not null,
  area text not null,
  members integer not null check (members between 1 and 20),
  income integer not null check (income >= 0),
  status text not null check (status in ('eligible', 'review', 'not_eligible')),
  created_at timestamptz not null default now()
);

create table if not exists stock (
  item text primary key check (item in ('flour', 'rice', 'sugar', 'oil', 'daal')),
  quantity integer not null default 0 check (quantity >= 0)
);

create table if not exists distributions (
  id bigint generated always as identity primary key,
  slip text not null unique,
  cnic text not null references families(cnic),
  given_on date not null,
  flour integer not null check (flour >= 0),
  rice integer not null check (rice >= 0),
  sugar integer not null check (sugar >= 0),
  oil integer not null check (oil >= 0),
  daal integer not null check (daal >= 0),
  created_at timestamptz not null default now()
);

create table if not exists slip_counters (
  month text primary key,
  last_number integer not null check (last_number >= 0),
  updated_at timestamptz not null default now()
);

insert into stock (item, quantity)
values ('flour', 0), ('rice', 0), ('sugar', 0), ('oil', 0), ('daal', 0)
on conflict (item) do nothing;

create index if not exists distributions_cnic_date on distributions (cnic, given_on desc);
