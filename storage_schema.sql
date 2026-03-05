-- 1. Create a new public bucket for project files
insert into storage.buckets (id, name, public)
values ('project-files', 'project-files', true);

-- 2. Enable RLS on storage.objects
alter table storage.objects enable row level security;

-- 3. Create policies for storage access
-- Allow users to view any file in the bucket (since we use public URLs, this is fine, or we can restrict by company_id logic if we store metadata)
-- For simplicity, let's allow authenticated users to select
create policy "Authenticated users can view files"
on storage.objects for select
using ( auth.role() = 'authenticated' );

-- Allow users to upload files
-- We can add a check that the folder name matches their company_id if we structure it that way
create policy "Authenticated users can upload files"
on storage.objects for insert
with check ( auth.role() = 'authenticated' );

-- Allow users to update their own files (owner)
create policy "Users can update own files"
on storage.objects for update
using ( auth.uid() = owner );

-- Allow users to delete their own files
create policy "Users can delete own files"
on storage.objects for delete
using ( auth.uid() = owner );
