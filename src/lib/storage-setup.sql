-- Supabase Storage Setup for NIMELSSA Voting App
-- Run this in the Supabase SQL Editor to set up storage bucket

-- Enable storage extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "storage" SCHEMA extensions;

-- Drop existing RLS policies for cleaner recreation (will help if there are naming conflicts)
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload images" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their uploaded images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their uploaded images" ON storage.objects;

-- Create the product-images bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-images',
  'product-images',
  true,
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

-- Enable RLS on storage.objects (ensure this is set before creating policies)
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for the product-images bucket
-- Allow public read access to images
CREATE POLICY "Public Access" ON storage.objects
  FOR SELECT USING (bucket_id = 'product-images');

-- Allow authenticated users to upload images
CREATE POLICY "Authenticated users can upload images" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'product-images' 
    AND auth.role() = 'authenticated'
  );

-- Allow users to update their uploaded images
CREATE POLICY "Users can update their uploaded images" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'product-images' 
    AND auth.role() = 'authenticated'
  );

-- Allow users to delete their uploaded images
CREATE POLICY "Users can delete their uploaded images" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'product-images' 
    AND auth.role() = 'authenticated'
  );

-- More permissive policy if the above doesn't work
-- This allows any authenticated user to perform all operations
-- Only use if the more restrictive policies above don't work
-- CREATE POLICY "Authenticated users can do everything" ON storage.objects
--   USING (bucket_id = 'product-images' AND auth.role() = 'authenticated')
--   WITH CHECK (bucket_id = 'product-images' AND auth.role() = 'authenticated');

-- Uncomment this for development/testing if you need to bypass authentication
-- CREATE POLICY "Allow public access to all operations" ON storage.objects
--   USING (bucket_id = 'product-images')
--   WITH CHECK (bucket_id = 'product-images');