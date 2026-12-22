-- Run after schema.sql. Use the UUID of an existing user from Authentication → Users.
-- New rows belong to that user and are governed by the same RLS policies.
with owner as (
  select 'PASTE_TEST_USER_UUID_HERE'::uuid as id
), samples(title, status, priority, due_date) as (
  values
  ('Finalize launch messaging', 'in_progress', 1, date '2027-01-21'),
  ('Publish launch landing page', 'todo', 1, date '2027-01-29'),
  ('Review signup flow', 'in_progress', 2, date '2027-01-23'),
  ('Set up activation tracking', 'done', 2, date '2027-01-19'),
  ('Draft release announcement', 'todo', 1, date '2027-01-26'),
  ('Prepare customer FAQ', 'in_progress', 2, date '2027-01-27'),
  ('Write onboarding checklist', 'done', 3, date '2027-01-20'),
  ('Test billing changes', 'todo', 1, date '2027-01-28'),
  ('Record product walkthrough', 'todo', 2, date '2027-01-30'),
  ('Confirm support coverage', 'in_progress', 2, date '2027-01-29'),
  ('Schedule launch review', 'done', 3, date '2027-01-16'),
  ('Compile early customer feedback', 'todo', 3, date '2027-02-03')
)
insert into public.tasks (owner_id, title, status, priority, due_date)
select owner.id, samples.title, samples.status, samples.priority, samples.due_date
from owner cross join samples
where not exists (
  select 1 from public.tasks
  where owner_id = owner.id and title = samples.title
);
