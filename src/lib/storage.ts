import { supabase } from './supabase';

// Storage bucket name as specified in the problem statement
// NOTE: This must match EXACTLY with a bucket that exists in your Supabase project
const BUCKET_NAME = 'product-images'; // Changed from 'product-images' to common default bucket name

/**
 * Upload an image file to Supabase storage
 * @param file - The image file to upload
 * @param folder - Optional folder path (e.g., 'candidates', 'positions')
 * @returns Promise<{url: string | null, error: string | null}>
 */
export async function uploadImage(
  file: File, 
  folder: string = 'candidates'
): Promise<{url: string | null, error: string | null}> {
  console.log(`Starting upload process for file ${file.name} of type ${file.type}, size: ${file.size} bytes`);
  try {
    // Check if Supabase is properly initialized
    if (!supabase) {
      console.error('Supabase client not initialized');
      return { url: null, error: 'Storage client not initialized' };
    }

    // Check if bucket exists by listing buckets
    console.log(`Checking if bucket "${BUCKET_NAME}" exists...`);
    try {
      // First, check if we can communicate with Supabase at all
      const testCall = await supabase.from('positions').select('count', { count: 'exact', head: true });
      console.log('API connectivity test:', testCall ? 'OK' : 'Failed');
      
      try {
        // Now try to list files in the bucket
        const { data: bucketCheck, error: bucketError } = await supabase.storage.from(BUCKET_NAME).list('', {
          limit: 1,
          offset: 0,
        });
        
        if (bucketError) {
          console.error('Bucket check error:', bucketError);
          // Continue anyway to see what happens with direct upload
          console.log('Continuing with upload attempt despite bucket error...');
        } else {
          console.log(`Bucket check success, found ${bucketCheck?.length || 0} items`);
        }
      } catch (bucketError) {
        console.error('Exception checking bucket:', bucketError);
        // Continue anyway
        console.log('Continuing with upload attempt despite exception...');
      }
    } catch (connectionError) {
      console.error('API connection error:', connectionError);
      // Continue anyway - don't block upload
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      console.warn('Invalid file type:', file.type);
      return { url: null, error: 'Please select a valid image file' };
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      console.warn('File too large:', file.size);
      return { url: null, error: 'Image size must be less than 5MB' };
    }

    // Create unique filename with timestamp
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const extension = file.name.split('.').pop();
    const fileName = `${folder}/${timestamp}-${randomString}.${extension}`;
    console.log(`Generated filename: ${fileName}`);

    // Compress image if needed (create a canvas to resize)
    console.log('Starting image compression...');
    const compressedFile = await compressImage(file);
    console.log('Image compression complete', compressedFile.size);

    // Upload to Supabase storage
    console.log(`Uploading to Supabase storage bucket "${BUCKET_NAME}"...`);
    const uploadResult = await supabase.storage
      .from(BUCKET_NAME)
      .upload(fileName, compressedFile, {
        cacheControl: '3600',
        upsert: false
      });
    
    const { error } = uploadResult;
    
    if (error) {
      console.error('Storage upload error:', error);
      return { url: null, error: `Upload failed: ${error.message}` };
    }
    
    console.log('Upload successful, generating public URL...');
    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(fileName);
      
    console.log('Public URL generated:', publicUrl);
    return { url: publicUrl, error: null };
  } catch (error) {
    console.error('Image upload error:', error);
    return { url: null, error: 'Failed to upload image' };
  }
}

/**
 * Delete an image from Supabase storage
 * @param imageUrl - The URL of the image to delete
 * @returns Promise<{success: boolean, error: string | null}>
 */
export async function deleteImage(imageUrl: string): Promise<{success: boolean, error: string | null}> {
  console.log(`Attempting to delete image: ${imageUrl}`);
  try {
    if (!supabase) throw new Error('Supabase client is not initialized');
    // Check if URL actually exists
    if (!imageUrl) {
      console.warn('Empty URL passed to deleteImage');
      return { success: true, error: null }; // Nothing to delete
    }
    
    // Find the folder part
    const folderMatch = imageUrl.match(/\/object\/public\/product-images\/(.+)$/);
    if (!folderMatch) {
      console.warn('Invalid image URL format:', imageUrl);
      return { success: false, error: 'Invalid image URL format' };
    }
    
    const filePath = folderMatch[1];
    console.log(`Extracted file path: ${filePath}`);

    console.log(`Deleting from bucket "${BUCKET_NAME}"...`);
    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([filePath]);

    if (error) {
      console.error('Storage delete error:', error);
      return { success: false, error: `Delete failed: ${error.message}` };
    }

    console.log('Delete successful');
    return { success: true, error: null };
  } catch (error) {
    console.error('Image delete error:', error);
    return { success: false, error: 'Failed to delete image' };
  }
}

/**
 * Compress an image file to reduce size
 * @param file - The image file to compress
 * @param maxWidth - Maximum width (default: 800)
 * @param quality - Image quality 0-1 (default: 0.8)
 * @returns Promise<File>
 */
async function compressImage(
  file: File, 
  maxWidth: number = 800, 
  quality: number = 0.8
): Promise<File> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      // Calculate new dimensions
      const aspectRatio = img.height / img.width;
      const newWidth = Math.min(img.width, maxWidth);
      const newHeight = newWidth * aspectRatio;

      // Set canvas dimensions
      canvas.width = newWidth;
      canvas.height = newHeight;

      // Draw and compress
      ctx?.drawImage(img, 0, 0, newWidth, newHeight);

      // Convert to blob
      canvas.toBlob(
        (blob) => {
          if (blob) {
            const compressedFile = new File([blob], file.name, {
              type: file.type,
              lastModified: Date.now()
            });
            resolve(compressedFile);
          } else {
            resolve(file); // Return original if compression fails
          }
        },
        file.type,
        quality
      );
    };

    img.onerror = () => resolve(file); // Return original if loading fails
    img.src = URL.createObjectURL(file);
  });
}

/**
 * Validate image file
 * @param file - The file to validate
 * @returns {isValid: boolean, error: string | null}
 */
export function validateImageFile(file: File): {isValid: boolean, error: string | null} {
  // Check file type
  if (!file.type.startsWith('image/')) {
    return { isValid: false, error: 'Please select a valid image file' };
  }

  // Check file size (max 5MB)
  const maxSize = 5 * 1024 * 1024;
  if (file.size > maxSize) {
    return { isValid: false, error: 'Image size must be less than 5MB' };
  }

  // Check file name
  if (file.name.length > 100) {
    return { isValid: false, error: 'File name is too long' };
  }

  return { isValid: true, error: null };
}