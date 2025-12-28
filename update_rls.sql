-- Add 'admin' role to the user_role enum if it doesn't exist
-- Note: 'alter type ... add value' cannot run inside a transaction properly in some editors, 
-- but works in Supabase SQL editor.
alter type user_role add value if not exists 'admin';

-- Allow employees to see their own contracts based on email match
create policy "Employees can view own contracts" on contrat
  for select using (
    exists (
      select 1 from salarie
      where salarie.id = contrat.salarie_id
      and salarie.email = auth.email()
    )
  );

-- Allow employees to view their own employee record
create policy "Employees can view own employee record" on salarie
  for select using (
    email = auth.email()
  );

-- Make the contracts bucket public so email links work and simple downloads work
update storage.buckets
set public = true
where id = 'contracts';

-- Ensure authenticated users can still upload (HR policies were already added)
-- We don't need to add generic read policies if the bucket is public for reading.
