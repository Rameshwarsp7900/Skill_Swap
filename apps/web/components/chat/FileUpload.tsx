'use client';

import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, File, AlertCircle } from 'lucide-react';
import { useToast } from '../ui/Toast';

interface FileUploadProps {
  onUpload: (files: File[]) => Promise<void>;
  maxFiles?: number;
  maxSize?: number; // in bytes
  accept?: string;
  multiple?: boolean;
  className?: string;
}

interface FileWithPreview extends File {
  preview?: string;
  progress?: number;
  error?: string;
}

export function FileUpload({
  onUpload,
  maxFiles = 5,
  maxSize = 10 * 1024 * 1024, // 10MB
  accept = 'image/*,application/pdf,.doc,.docx,.xls,.xlsx,.txt,.zip',
  multiple = true,
  className = '',
}: FileUploadProps) {
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();

  const validateFile = (file: File): string | null => {
    if (file.size > maxSize) {
      return `File size exceeds ${Math.round(maxSize / 1024 / 1024)}MB limit`;
    }
    return null;
  };

  const handleFiles = useCallback(
    (newFiles: FileList | null) => {
      if (!newFiles) return;

      const fileArray = Array.from(newFiles);
      
      if (files.length + fileArray.length > maxFiles) {
        toast.error('Too many files', `Maximum ${maxFiles} files allowed`);
        return;
      }

      const validFiles: FileWithPreview[] = [];
      
      fileArray.forEach((file) => {
        const error = validateFile(file);
        if (error) {
          toast.error('Invalid file', error);
          return;
        }

        const fileWithPreview = file as FileWithPreview;
        
        // Create preview for images
        if (file.type.startsWith('image/')) {
          fileWithPreview.preview = URL.createObjectURL(file);
        }
        
        validFiles.push(fileWithPreview);
      });

      setFiles((prev) => [...prev, ...validFiles]);
    },
    [files.length, maxFiles, maxSize, toast]
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeFile = (index: number) => {
    setFiles((prev) => {
      const newFiles = [...prev];
      const file = newFiles[index];
      if (file.preview) {
        URL.revokeObjectURL(file.preview);
      }
      newFiles.splice(index, 1);
      return newFiles;
    });
  };

  const handleUpload = async () => {
    if (files.length === 0) return;

    setIsUploading(true);
    try {
      await onUpload(files);
      
      // Clean up previews
      files.forEach((file) => {
        if (file.preview) {
          URL.revokeObjectURL(file.preview);
        }
      });
      
      setFiles([]);
      toast.success('Upload complete', 'Files uploaded successfully');
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Upload failed', 'Failed to upload files');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className={className}>
      {/* Drop Zone */}
      <motion.div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        className={`
          relative p-8
          border-2 border-dashed rounded-xl
          cursor-pointer
          transition-all duration-300
          ${
            isDragging
              ? 'border-purple-500 bg-purple-500/10'
              : 'border-white/20 hover:border-white/40 bg-white/5 hover:bg-white/10'
          }
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple={multiple}
          accept={accept}
          onChange={handleFileInput}
          className="hidden"
        />

        <div className="flex flex-col items-center gap-3 text-center">
          <motion.div
            animate={{
              y: isDragging ? -10 : 0,
              scale: isDragging ? 1.1 : 1,
            }}
            transition={{ duration: 0.2 }}
          >
            <Upload className="w-12 h-12 text-gray-400" />
          </motion.div>
          
          <div>
            <p className="text-white font-medium mb-1">
              {isDragging ? 'Drop files here' : 'Click or drag files to upload'}
            </p>
            <p className="text-gray-400 text-sm">
              Max {maxFiles} files, up to {Math.round(maxSize / 1024 / 1024)}MB each
            </p>
          </div>
        </div>
      </motion.div>

      {/* File List */}
      <AnimatePresence>
        {files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 space-y-2"
          >
            {files.map((file, index) => (
              <motion.div
                key={`${file.name}-${index}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.05 }}
                className="
                  flex items-center gap-3 p-3
                  bg-white/5 backdrop-blur-sm
                  border border-white/10
                  rounded-lg
                "
              >
                {/* Preview or Icon */}
                {file.preview ? (
                  <img
                    src={file.preview}
                    alt={file.name}
                    className="w-12 h-12 object-cover rounded"
                  />
                ) : (
                  <div className="w-12 h-12 flex items-center justify-center bg-white/10 rounded">
                    <File className="w-6 h-6 text-gray-400" />
                  </div>
                )}

                {/* File Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">
                    {file.name}
                  </p>
                  <p className="text-gray-400 text-xs">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                  
                  {/* Progress Bar */}
                  {file.progress !== undefined && (
                    <div className="mt-1 w-full bg-gray-700 rounded-full h-1">
                      <motion.div
                        className="bg-gradient-to-r from-purple-500 to-pink-500 h-1 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${file.progress}%` }}
                      />
                    </div>
                  )}
                  
                  {/* Error */}
                  {file.error && (
                    <div className="flex items-center gap-1 mt-1 text-red-400 text-xs">
                      <AlertCircle className="w-3 h-3" />
                      {file.error}
                    </div>
                  )}
                </div>

                {/* Remove Button */}
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => removeFile(index)}
                  disabled={isUploading}
                  className="
                    p-1 rounded-full
                    hover:bg-white/10
                    transition-colors
                    disabled:opacity-50 disabled:cursor-not-allowed
                  "
                >
                  <X className="w-4 h-4 text-gray-400" />
                </motion.button>
              </motion.div>
            ))}

            {/* Upload Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleUpload}
              disabled={isUploading || files.length === 0}
              className="
                w-full py-3 px-4
                bg-gradient-to-r from-purple-500 to-pink-500
                text-white font-medium rounded-lg
                hover:shadow-glow
                disabled:opacity-50 disabled:cursor-not-allowed
                transition-all duration-200
              "
            >
              {isUploading ? 'Uploading...' : `Upload ${files.length} file${files.length > 1 ? 's' : ''}`}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default FileUpload;
