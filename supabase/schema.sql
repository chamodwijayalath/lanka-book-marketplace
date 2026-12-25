-- PothaPola database schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;

create type public.user_role as enum ('user','admin');
create type public.book_status as enum ('pending','available','sold','removed');
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role public.user_role not null default 'user',
  created_at timestamptz not null default now()
);
create table public.books (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  author text,
  category text not null default 'Other',
  condition text not null default 'Good',
  price numeric(12,2) not null check (price > 0),
  district text,
  seller_name text,
  seller_phone text,
  description text,
  image_url text,
  status public.book_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index books_search_idx on public.books using gin (to_tsvector('simple', coalesce(title,'') || ' ' || coalesce(author,'')));
create index books_status_created_idx on public.books(status, created_at desc);

create table public.wishlists (
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(user_id,book_id)
);
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  reporter_id uuid references auth.users(id) on delete set null,
  reason text not null,
  status text not null default 'open' check(status in ('open','reviewed','dismissed')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.profiles(id,email,full_name) values(new.id,new.email,coalesce(new.raw_user_meta_data->>'full_name',''));
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.profiles where id=auth.uid() and role='admin');
$$;
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$ begin new.updated_at=now(); return new; end; $$;
create trigger books_updated_at before update on public.books for each row execute procedure public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.books enable row level security;
alter table public.wishlists enable row level security;
alter table public.reports enable row level security;

create policy "Profiles readable by owner or admin" on public.profiles for select using(id=auth.uid() or public.is_admin());
create policy "Users update own basic profile" on public.profiles for update using(id=auth.uid()) with check(id=auth.uid() and role='user');
create policy "Public can read approved books" on public.books for select using(status='available' or seller_id=auth.uid() or public.is_admin());
create policy "Authenticated users create own listings" on public.books for insert to authenticated with check(seller_id=auth.uid() and status='pending');
create policy "Sellers update own listings" on public.books for update to authenticated using(seller_id=auth.uid() or public.is_admin()) with check(seller_id=auth.uid() or public.is_admin());
create policy "Sellers delete own listings or admin" on public.books for delete to authenticated using(seller_id=auth.uid() or public.is_admin());
create policy "Wishlist owner manages rows" on public.wishlists for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy "Anyone can submit a report" on public.reports for insert with check(reporter_id=auth.uid() or reporter_id is null);
create policy "Admin reads and manages reports" on public.reports for all to authenticated using(public.is_admin()) with check(public.is_admin());

-- Storage: public image reads; only authenticated users can upload to their own folder.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('book-images','book-images',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict(id) do nothing;
create policy "Public book image access" on storage.objects for select using(bucket_id='book-images');
create policy "Users upload book images to own folder" on storage.objects for insert to authenticated
with check(bucket_id='book-images' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "Users update own book images" on storage.objects for update to authenticated
using(bucket_id='book-images' and (storage.foldername(name))[1]=auth.uid()::text)
with check(bucket_id='book-images' and (storage.foldername(name))[1]=auth.uid()::text);
