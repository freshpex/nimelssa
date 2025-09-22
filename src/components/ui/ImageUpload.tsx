import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCamera, FaTrash, FaUpload, FaSpinner } from 'react-icons/fa';
import Button from './Button';
import { uploadImage, validateImageFile, deleteImage } from '../../lib/storage';

interface ImageUploadProps {
  value?: string | null;
  onChange: (imageUrl: string | null) => void;
  folder?: string;
  maxWidth?: number;
  maxHeight?: number;
  className?: string;
  disabled?: boolean;
}

const ImageUpload = ({
  value,
  onChange,
  folder = 'candidates',
  maxWidth = 200,
  maxHeight = 200,
  className = '',
  disabled = false
}: ImageUploadProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(value || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Reset any previous error
    setUploadError(null);

    // Validate file
    const validation = validateImageFile(file);
    if (!validation.isValid) {
      setUploadError(validation.error);
      return;
    }

    // Show preview immediately
    const localPreviewUrl = URL.createObjectURL(file);
    setPreviewUrl(localPreviewUrl);

    try {
      setIsUploading(true);

      // If there was a previous image, try to delete it but don't block on failure
      if (value) {
        try {
          await deleteImage(value);
        } catch (deleteError) {
          // Don't block the new upload if delete fails
          console.warn('Failed to delete previous image, continuing with upload:', deleteError);
        }
      }

      // Upload new image with extra error handling
      console.log('Starting image upload to folder:', folder);
      const result = await uploadImage(file, folder);
      
      if (result.error) {
        setUploadError(result.error);
        setPreviewUrl(value || null); // Revert preview
      } else if (result.url) {
        setPreviewUrl(result.url);
        onChange(result.url);
        setUploadError(null);
      }
    } catch (error) {
      console.error('Upload error:', error);
      let errorMessage = 'Failed to upload image';
      
      // Try to extract more specific error information
      if (typeof error === 'object' && error !== null) {
        if ('message' in error) {
          errorMessage += ': ' + (error as any).message;
        }
        
        // Log detailed error for debugging
        console.error('Detailed error:', JSON.stringify(error));
      }
      
      setUploadError(errorMessage);
      setPreviewUrl(value || null); // Revert preview
    } finally {
      setIsUploading(false);
      // Clean up local preview URL
      URL.revokeObjectURL(localPreviewUrl);
    }
  };

  const handleRemove = async () => {
    if (!value) return;

    try {
      setIsUploading(true);
      const result = await deleteImage(value);
      
      if (result.success) {
        setPreviewUrl(null);
        onChange(null);
        setUploadError(null);
      } else {
        setUploadError(result.error || 'Failed to remove image');
      }
    } catch (error) {
      console.error('Remove error:', error);
      setUploadError('Failed to remove image');
    } finally {
      setIsUploading(false);
    }
  };

  const triggerFileSelect = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    fileInputRef.current?.click();
  };

  return (
    <div className={`relative ${className}`}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
        disabled={disabled || isUploading}
      />

      <div 
        className="relative border-2 border-dashed border-gray-300 rounded-lg overflow-hidden hover:border-primary transition-colors"
        style={{ width: maxWidth, height: maxHeight }}
      >
        {previewUrl ? (
          <div className="relative w-full h-full group">
            <img
              src={previewUrl}
              alt="Preview"
              className="w-full h-full object-cover"
            />
            
            {/* Overlay with actions */}
            <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                type="button"
                onClick={(e) => triggerFileSelect(e)}
                disabled={disabled || isUploading}
                className="text-white hover:bg-white hover:bg-opacity-20"
              >
                <FaCamera />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                type="button"
                onClick={handleRemove}
                disabled={disabled || isUploading}
                className="text-white hover:bg-white hover:bg-opacity-20"
              >
                <FaTrash />
              </Button>
            </div>

            {/* Loading overlay */}
            <AnimatePresence>
              {isUploading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center"
                >
                  <FaSpinner className="text-white text-2xl animate-spin" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <button
            type="button"
            onClick={(e) => triggerFileSelect(e)}
            disabled={disabled || isUploading}
            className="w-full h-full flex flex-col items-center justify-center text-gray-500 hover:text-primary transition-colors disabled:opacity-50"
          >
            {isUploading ? (
              <FaSpinner className="text-2xl mb-2 animate-spin" />
            ) : (
              <FaUpload className="text-2xl mb-2" />
            )}
            <span className="text-sm font-medium">
              {isUploading ? 'Uploading...' : 'Upload Image'}
            </span>
            <span className="text-xs text-gray-400 mt-1">
              Max 5MB, JPG/PNG
            </span>
          </button>
        )}
      </div>

      {/* Error message */}
      <AnimatePresence>
        {uploadError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-2 text-red-600 text-sm"
          >
            {uploadError}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ImageUpload;