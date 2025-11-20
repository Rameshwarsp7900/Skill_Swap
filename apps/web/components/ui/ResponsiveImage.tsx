'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';

interface ResponsiveImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
  quality?: number;
  onLoad?: () => void;
  onError?: () => void;
}

export function ResponsiveImage({
  src,
  alt,
  width,
  height,
  className = '',
  priority = false,
  quality = 75,
  onLoad,
  onError,
}: ResponsiveImageProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const imgRef = useRef<HTMLDivElement>(null);

  // Lazy loading with Intersection Observer
  useEffect(() => {
    if (priority) {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.disconnect();
          }
        });
      },
      {
        rootMargin: '50px',
      }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [priority]);

  const handleLoad = () => {
    setIsLoading(false);
    onLoad?.();
  };

  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
    onError?.();
  };

  return (
    <div ref={imgRef} className={`relative overflow-hidden ${className}`}>
      {/* Loading skeleton */}
      {isLoading && (
        <div className="absolute inset-0 bg-gradient-to-r from-gray-700 via-gray-600 to-gray-700 animate-pulse" />
      )}

      {/* Error state */}
      {hasError ? (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-700">
          <div className="text-center text-gray-400">
            <div className="w-8 h-8 mx-auto mb-2 opacity-50">📷</div>
            <p className="text-xs">Failed to load</p>
          </div>
        </div>
      ) : (
        isInView && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: isLoading ? 0 : 1 }}
            transition={{ duration: 0.3 }}
          >
            <Image
              src={src}
              alt={alt}
              width={width || 800}
              height={height || 600}
              quality={quality}
              priority={priority}
              className="w-full h-auto object-cover"
              onLoad={handleLoad}
              onError={handleError}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          </motion.div>
        )
      )}
    </div>
  );
}

// Thumbnail component for mobile
interface ThumbnailProps {
  src: string;
  alt: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onClick?: () => void;
}

export function Thumbnail({
  src,
  alt,
  size = 'md',
  className = '',
  onClick,
}: ThumbnailProps) {
  const [isLoading, setIsLoading] = useState(true);

  const sizeClasses = {
    sm: 'w-16 h-16',
    md: 'w-24 h-24',
    lg: 'w-32 h-32',
  };

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`
        relative ${sizeClasses[size]} rounded-lg overflow-hidden
        cursor-pointer
        ${className}
      `}
    >
      {isLoading && (
        <div className="absolute inset-0 bg-gray-700 animate-pulse" />
      )}
      
      <Image
        src={src}
        alt={alt}
        fill
        quality={50}
        className="object-cover"
        onLoad={() => setIsLoading(false)}
        sizes={`${sizeClasses[size]}`}
      />
    </motion.div>
  );
}

// Image grid for mobile
interface ImageGridProps {
  images: Array<{ src: string; alt: string }>;
  columns?: number;
  gap?: number;
  onImageClick?: (index: number) => void;
}

export function ImageGrid({
  images,
  columns = 3,
  gap = 2,
  onImageClick,
}: ImageGridProps) {
  return (
    <div
      className="grid"
      style={{
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gap: `${gap * 4}px`,
      }}
    >
      {images.map((image, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: index * 0.05 }}
          className="relative aspect-square rounded-lg overflow-hidden cursor-pointer"
          onClick={() => onImageClick?.(index)}
        >
          <ResponsiveImage
            src={image.src}
            alt={image.alt}
            quality={60}
            className="w-full h-full"
          />
        </motion.div>
      ))}
    </div>
  );
}

export default ResponsiveImage;
