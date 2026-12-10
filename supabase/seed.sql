-- Local development seed data. `supabase db reset` runs this after the migrations.
-- These accounts have known passwords: never run this file against a real project.
--
-- Test accounts (password for both: password123):
--   alice@example.com
--   bob@example.com

-- Users. GoTrue fails to read rows where its token columns are null, so they are set to ''.
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new,
  email_change_token_current, phone_change, phone_change_token, reauthentication_token
)
select
  '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.email,
  extensions.crypt('password123', extensions.gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', '{}', now(), now(),
  '', '', '', '', '', '', '', ''
from (values
  ('11111111-1111-1111-1111-111111111111'::uuid, 'alice@example.com'),
  ('22222222-2222-2222-2222-222222222222'::uuid, 'bob@example.com')
) as u (id, email);

-- Email identities, which password sign in needs.
insert into auth.identities (
  id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at
)
select
  gen_random_uuid(), u.id, u.id::text, 'email',
  jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
  now(), now(), now()
from auth.users u
where u.id in ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222');

-- The sign up trigger has already created empty profiles; give them names.
update public.profiles set display_name = 'Alice' where id = '11111111-1111-1111-1111-111111111111';
update public.profiles set display_name = 'Bob' where id = '22222222-2222-2222-2222-222222222222';

-- Notes. user_id is set explicitly because auth.uid() is null while seeding.
insert into public.notes (user_id, title, body, created_at) values
  ('11111111-1111-1111-1111-111111111111', 'Welcome', 'This is Alice''s first note.', now() - interval '3 days'),
  ('11111111-1111-1111-1111-111111111111', 'Groceries', 'Milk, eggs, bread, coffee.', now() - interval '2 days'),
  ('11111111-1111-1111-1111-111111111111', 'Ideas', 'Try the notes API endpoint from the README.', now() - interval '1 day'),
  ('22222222-2222-2222-2222-222222222222', 'Meeting notes', 'Discussed the roadmap for Q1.', now() - interval '2 days'),
  ('22222222-2222-2222-2222-222222222222', 'Reading list', 'Supabase row level security guide.', now() - interval '1 hour');
