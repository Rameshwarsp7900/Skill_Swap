'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, ZoomIn } from 'lucide-react';
import Image from 'next/image';

interface ImageMessageProps {
  src: string;
  alt?: string;
  caption?: string;
  width?: number;
  height?: number;
  className?: string;
  onLoad?: () => void;
  onError?: () => void;
}

export function ImageMessage({
  src,
  alt = 'Image',
  caption,
  width,
  height,
  className = '',
  onLoad,
  onError,
}: ImageMessageProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [showLightbox, setShowLightbox] = useState(false);

  const handleLoad = () => {
    setIsLoading(false);
    onLoad?.();
  };

  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
    onError?.();
  };

  const handleImageClick = () => {
    if (!hasError) {
      setShowLightbox(true);
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className={`relative group cursor-pointer ${className}`}
        onClick={handleImageClick}
      >
        {/* Loading skeleton */}
        {isLoading && (
          <div className="absolute inset-0 bg-gray-700 animate-pulse rounded-lg" />
        )}

        {/* Error state */}
        {hasError ? (
          <div className="flex items-center justify-center w-full h-32 bg-gray-700 rounded-lg">
            <div className="text-center text-gray-400">
              <div className="w-8 h-8 mx-auto mb-2 opacity-50">📷</div>
              <p className="text-sm">Failed to load image</p>
            </div>
          </div>
        ) : (
          <div className="relative overflow-hidden rounded-lg">
            <Image
              src={src}
              alt={alt}
              width={width || 400}
              height={height || 300}
              className="w-full h-auto max-w-sm object-cover transition-transform duration-300 group-hover:scale-105"
              onLoad={handleLoad}
              onError={handleError}
            />
            
            {/* Overlay on hover */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                whileHover={{ opacity: 1, scale: 1 }}
                className="bg-black/50 backdrop-blur-sm rounded-full p-2"
              >
                <ZoomIn className="w-5 h-5 text-white" />
              </motion.div>
            </div>
          </div>
        )}

        {/* Caption */}
        {caption && (
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-2 text-sm text-gray-300"
          >
            {caption}
          </motion.p>
        )}
      </motion.div>

      {/* Lightbox */}
      <AnimatePresence>
        {showLightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowLightbox(false)}
          >
            {/* Controls */}
            <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={(e) => {
                  e.stopPropagation();
                  const link = document.createElement('a');
                  link.href = src;
                  link.download = alt;
                  link.click();
                }}
                className="p-2 bg-black/50 backdrop-blur-sm rounded-full text-white hover:bg-black/70 transition-colors"
              >
                <Download className="w-5 h-5" />
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowLightbox(false)}
                className="p-2 bg-black/50 backdrop-blur-sm rounded-full text-white hover:bg-black/70 transition-colors"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Image */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="relative max-w-full max-h-full"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={src}
                alt={alt}
                className="max-w-full max-h-full object-contain"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default ImageMessage;
