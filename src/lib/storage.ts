import { supabase } from './supabase';

// Storage bucket name as specified in the problem statement
const BUCKET_NAME = 'product-images';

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
  try {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      return { url: null, error: 'Please select a valid image file' };
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return { url: null, error: 'Image size must be less than 5MB' };
    }

    // Create unique filename with timestamp
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const extension = file.name.split('.').pop();
    const fileName = `${folder}/${timestamp}-${randomString}.${extension}`;

    // Compress image if needed (create a canvas to resize)
    const compressedFile = await compressImage(file);

    // Upload to Supabase storage
    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(fileName, compressedFile, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      console.error('Storage upload error:', error);
      return { url: null, error: `Upload failed: ${error.message}` };
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(fileName);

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
  try {
    // Find the folder part
    const folderMatch = imageUrl.match(/\/object\/public\/product-images\/(.+)$/);
    if (!folderMatch) {
      return { success: false, error: 'Invalid image URL format' };
    }
    
    const filePath = folderMatch[1];

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([filePath]);

    if (error) {
      console.error('Storage delete error:', error);
      return { success: false, error: `Delete failed: ${error.message}` };
    }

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