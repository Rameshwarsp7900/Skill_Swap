'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Download,
  File,
  FileText,
  FileImage,
  FileVideo,
  FileAudio,
  Archive,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';

interface FileMessageProps {
  fileName: string;
  fileSize: number;
  fileType: string;
  downloadUrl: string;
  uploadProgress?: number;
  isUploading?: boolean;
  hasError?: boolean;
  className?: string;
  onDownload?: () => void;
}

// File type to icon mapping
const getFileIcon = (fileType: string, fileName: string) => {
  const type = fileType.toLowerCase();
  const extension = fileName.split('.').pop()?.toLowerCase();

  if (type.startsWith('image/')) return FileImage;
  if (type.startsWith('video/')) return FileVideo;
  if (type.startsWith('audio/')) return FileAudio;
  if (type.includes('pdf') || extension === 'pdf') return FileText;
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(extension || '')) return Archive;
  return File;
};

// Format file size
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
};

// Get file type color
const getFileTypeColor = (fileType: string) => {
  const type = fileType.toLowerCase();
  if (type.startsWith('image/')) return 'text-green-400';
  if (type.startsWith('video/')) return 'text-blue-400';
  if (type.startsWith('audio/')) return 'text-purple-400';
  if (type.includes('pdf')) return 'text-red-400';
  return 'text-gray-400';
};

export function FileMessage({
  fileName,
  fileSize,
  fileType,
  downloadUrl,
  uploadProgress,
  isUploading = false,
  hasError = false,
  className = '',
  onDownload,
}: FileMessageProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const FileIcon = getFileIcon(fileType, fileName);
  const fileTypeColor = getFileTypeColor(fileType);

  const handleDownload = async () => {
    if (isUploading || hasError) return;

    try {
      setIsDownloading(true);
      onDownload?.();

      // Create download link
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = fileName;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error downloading file:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className={`
        relative max-w-sm
        bg-white/5 backdrop-blur-sm
        border border-white/10
        rounded-xl p-4
        hover:bg-white/10 hover:border-white/20
        transition-all duration-300
        ${className}
      `}
    >
      <div className="flex items-start gap-3">
        {/* File Icon */}
        <div className={`flex-shrink-0 ${fileTypeColor}`}>
          <FileIcon className="w-8 h-8" />
        </div>

        {/* File Info */}
        <div className="flex-1 min-w-0">
          <h4 className="text-white font-medium text-sm truncate mb-1">
            {fileName}
          </h4>
          
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span>{formatFileSize(fileSize)}</span>
            <span>•</span>
            <span className="uppercase">
              {fileType.split('/')[1] || fileType}
            </span>
          </div>

          {/* Upload Progress */}
          {isUploading && uploadProgress !== undefined && (
            <div className="mt-2">
              <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                <span>Uploading...</span>
                <span>{Math.round(uploadProgress)}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-1.5">
                <motion.div
                  className="bg-gradient-to-r from-purple-500 to-pink-500 h-1.5 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${uploadProgress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="flex-shrink-0">
          {hasError ? (
            <div className="p-2 text-red-400">
              <AlertCircle className="w-5 h-5" />
            </div>
          ) : isUploading ? (
            <div className="p-2 text-yellow-400">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              >
                <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full" />
              </motion.div>
            </div>
          ) : (
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleDownload}
              disabled={isDownloading}
              className="
                p-2 rounded-full
                bg-white/10 hover:bg-white/20
                text-white hover:text-purple-300
                transition-all duration-200
                disabled:opacity-50 disabled:cursor-not-allowed
              "
            >
              {isDownloading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                >
                  <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full" />
                </motion.div>
              ) : (
                <Download className="w-5 h-5" />
              )}
            </motion.button>
          )}
        </div>
      </div>

      {/* Success indicator */}
      {!isUploading && !hasError && uploadProgress === 100 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute -top-2 -right-2 bg-green-500 rounded-full p-1"
        >
          <CheckCircle className="w-4 h-4 text-white" />
        </motion.div>
      )}

      {/* Glassmorphic overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-xl pointer-events-none" />
    </motion.div>
  );
}

export default FileMessage;
