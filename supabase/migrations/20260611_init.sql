-- CoinSnap schema: profiles, user coins, public catalog, photo storage.

-- ============ PROFILES ============
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text,
  premium boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "read own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "update own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(coalesce(new.email, 'collector'), '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Backfill profiles for any users that signed up before this migration.
insert into public.profiles (id, email, display_name)
select u.id, u.email, split_part(coalesce(u.email, 'collector'), '@', 1)
from auth.users u
on conflict (id) do nothing;

-- ============ USER COINS ============
create table if not exists public.coins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  sub text not null default '',
  year text not null default '',
  value_text text not null default '',
  value_est numeric not null default 0,
  grade text not null default '',
  rarity text not null default 'Common',
  rarity_pct int not null default 20 check (rarity_pct between 0 and 100),
  mintage text not null default '',
  survival text not null default '',
  diameter text not null default '',
  weight text not null default '',
  composition text not null default '',
  edge text not null default '',
  designer text not null default '',
  trend text not null default '',
  coin_mark text not null default '',
  reverse_mark text not null default '',
  obverse text not null default '',
  ob_letter text not null default '',
  reverse text not null default '',
  rev_letter text not null default '',
  palette text not null default 'silver',
  image_url text,
  in_collection boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.coins enable row level security;

create policy "own coins" on public.coins
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists coins_user_idx on public.coins (user_id, in_collection, value_est desc);

-- ============ PUBLIC CATALOG (expert picks, coin of the day) ============
create table if not exists public.catalog_coins (
  id text primary key,
  name text not null,
  sub text not null default '',
  year text not null default '',
  value_text text not null default '',
  value_est numeric not null default 0,
  grade text not null default '',
  rarity text not null default 'Common',
  rarity_pct int not null default 20,
  mintage text not null default '',
  survival text not null default '',
  diameter text not null default '',
  weight text not null default '',
  composition text not null default '',
  edge text not null default '',
  designer text not null default '',
  trend text not null default '',
  coin_mark text not null default '',
  reverse_mark text not null default '',
  obverse text not null default '',
  ob_letter text not null default '',
  reverse text not null default '',
  rev_letter text not null default '',
  palette text not null default 'silver',
  pick_rank int,
  pick_tag text,
  pick_card_bg text,
  coin_of_day boolean not null default false,
  country_label text,
  price_label text
);

alter table public.catalog_coins enable row level security;

create policy "catalog readable by everyone" on public.catalog_coins
  for select using (true);

-- ============ STORAGE: captured coin photos ============
insert into storage.buckets (id, name, public)
values ('coin-photos', 'coin-photos', true)
on conflict (id) do nothing;

create policy "upload own coin photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'coin-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "read coin photos" on storage.objects
  for select using (bucket_id = 'coin-photos');

-- ============ CATALOG SEED ============
insert into public.catalog_coins
  (id, name, sub, year, value_text, value_est, grade, rarity, rarity_pct, mintage, survival,
   diameter, weight, composition, edge, designer, trend, coin_mark, reverse_mark,
   obverse, ob_letter, reverse, rev_letter, palette, pick_rank, pick_tag, pick_card_bg,
   coin_of_day, country_label, price_label)
values
  ('doubled', '1955 Doubled Die Cent', 'Error Coin · United States', '1955', '$1,100 – $1,800', 1450,
   'XF-40', 'Rare', 78, '~24,000', '~15,000', '19.05 mm', '3.11 g', 'Bronze', 'Plain',
   'Victor D. Brenner', '+11.2% past year', '1¢', 'ONE CENT · DOUBLED',
   'The most famous die error in US coinage — dramatic doubling visible in the date and lettering, caused by a misaligned hub.',
   'IN GOD WE TRUST · LIBERTY · 1955',
   'Standard wheat reverse; all the doubling appears on the obverse die.',
   'ONE CENT · UNITED STATES OF AMERICA', 'copper', 1, 'Error coins', '#F7EEDC', false, null, null),

  ('morgan', '1921 Morgan Dollar', 'Silver Dollar · United States', '1921', '$28 – $46', 38.5,
   'XF-45', 'Common', 24, '44.7M', '~18M', '38.10 mm', '26.73 g', 'Silver .900', 'Reeded',
   'George T. Morgan', '+6.8% past year', '$1', 'EAGLE · ONE DOLLAR',
   'Liberty in profile wearing a Phrygian cap, the final year of the beloved Morgan design before the Peace Dollar.',
   'E PLURIBUS UNUM · LIBERTY · 1921',
   'An eagle with outstretched wings clasping arrows and an olive branch, encircled by a laurel wreath.',
   'UNITED STATES OF AMERICA · ONE DOLLAR', 'silver', 2, 'Classic silver', '#EDF1F4', false, null, null),

  ('peso', '1948 Mexico 5 Pesos', 'Silver · Mexico', '1948', '$18 – $26', 21.25,
   'AU-53', 'Common', 27, '26.0M', '~9M', '40.00 mm', '30.00 g', 'Silver .900', 'Lettered',
   'Manuel L. Negrete', '+5.2% past year', '5P', 'CUAUHTÉMOC',
   'The Mexican national emblem — a golden eagle on a cactus devouring a serpent.',
   'ESTADOS UNIDOS MEXICANOS',
   'Portrait of Cuauhtémoc, the last Aztec emperor, struck in nearly a full ounce of silver.',
   'CINCO PESOS · 1948', 'silverDim', null, null, null, false, null, null),

  ('franc', '1976 France 10 Francs', 'Hercule · France', '1976', '$14 – $22', 17.8,
   'MS-62', 'Common', 22, '12.0M', '~7M', '37.00 mm', '25.00 g', 'Silver .900', 'Lettered',
   'Augustin Dupré', '+3.4% past year', '10F', 'LIBERTÉ ÉGALITÉ FRATERNITÉ',
   'Hercules standing between Liberty and Equality — Dupré’s classic group, revived for this heavy silver issue.',
   'LIBERTÉ ÉGALITÉ FRATERNITÉ',
   'Denomination and date within a laurel and oak wreath.',
   'RÉPUBLIQUE FRANÇAISE · 10 FRANCS', 'silver', null, null, null, true, 'France · 1976', '$14 – $22 · Silver .900'),

  ('steel', '1943 Lincoln Cent', 'Steel Wheat Penny · United States', '1943', '$0.45 – $12.40', 6.2,
   'AU-55', 'Common', 30, '684.6M', '~210M', '19.05 mm', '2.70 g', 'Steel, zinc-coated', 'Plain',
   'Victor D. Brenner', '+4.1% past year', '1¢', 'ONE CENT · WHEAT EARS',
   'Abraham Lincoln facing right — the wartime steel issue, struck for a single year when copper was diverted to the war effort.',
   'IN GOD WE TRUST · LIBERTY · 1943',
   'Two stylized wheat ears framing the denomination, the classic "Wheat Cent" reverse used from 1909 to 1958.',
   'ONE CENT · UNITED STATES OF AMERICA', 'steel', null, null, null, false, null, null)
on conflict (id) do nothing;
