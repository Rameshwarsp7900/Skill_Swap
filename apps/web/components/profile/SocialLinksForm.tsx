'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Save, X } from 'lucide-react';
import { SocialMediaIcons } from '../social/SocialMediaIcons';

interface SocialLinks {
  facebook?: string;
  twitter?: string;
  instagram?: string;
  linkedin?: string;
  github?: string;
  youtube?: string;
}

interface SocialLinksFormProps {
  initialLinks?: SocialLinks;
  onSave: (links: SocialLinks) => Promise<void>;
  onCancel?: () => void;
}

const SOCIAL_PLATFORMS = [
  { key: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/username' },
  { key: 'twitter', label: 'Twitter', placeholder: 'https://twitter.com/username' },
  { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/username' },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/username' },
  { key: 'github', label: 'GitHub', placeholder: 'https://github.com/username' },
  { key: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@username' },
];

export function SocialLinksForm({
  initialLinks = {},
  onSave,
  onCancel,
}: SocialLinksFormProps) {
  const [links, setLinks] = useState<SocialLinks>(initialLinks);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const validateUrl = (platform: string, url: string): string | null => {
    if (!url) return null; // Empty is valid

    try {
      const urlObj = new URL(url);
      const hostname = urlObj.hostname.toLowerCase();

      // Check if URL matches the platform
      const platformDomains: Record<string, string[]> = {
        facebook: ['facebook.com', 'fb.com'],
        twitter: ['twitter.com', 'x.com'],
        instagram: ['instagram.com'],
        linkedin: ['linkedin.com'],
        github: ['github.com'],
        youtube: ['youtube.com', 'youtu.be'],
      };

      const validDomains = platformDomains[platform] || [];
      const isValid = validDomains.some(domain => hostname.includes(domain));

      if (!isValid) {
        return `Please enter a valid ${platform} URL`;
      }

      return null;
    } catch {
      return 'Please enter a valid URL';
    }
  };

  const handleChange = (platform: string, value: string) => {
    setLinks(prev => ({ ...prev, [platform]: value }));
    
    // Clear error when user starts typing
    if (errors[platform]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[platform];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all URLs
    const newErrors: Record<string, string> = {};
    Object.entries(links).forEach(([platform, url]) => {
      if (url) {
        const error = validateUrl(platform, url);
        if (error) {
          newErrors[platform] = error;
        }
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setIsSaving(true);
      await onSave(links);
    } catch (error) {
      console.error('Error saving social links:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      <div className="space-y-3">
        {SOCIAL_PLATFORMS.map((platform, index) => (
          <motion.div
            key={platform.key}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="space-y-1"
          >
            <label
              htmlFor={platform.key}
              className="block text-sm font-medium text-gray-300"
            >
              {platform.label}
            </label>
            <input
              id={platform.key}
              type="url"
              value={links[platform.key as keyof SocialLinks] || ''}
              onChange={(e) => handleChange(platform.key, e.target.value)}
              placeholder={platform.placeholder}
              className={`
                w-full px-4 py-2
                bg-white/5 backdrop-blur-sm
                border ${errors[platform.key] ? 'border-red-500' : 'border-white/10'}
                rounded-lg
                text-white placeholder-gray-500
                focus:outline-none focus:ring-2 focus:ring-purple-500
                transition-all duration-200
              `}
            />
            {errors[platform.key] && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xs text-red-400"
              >
                {errors[platform.key]}
              </motion.p>
            )}
          </motion.div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3 pt-4">
        <motion.button
          type="submit"
          disabled={isSaving}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="
            flex items-center gap-2 px-6 py-2
            bg-gradient-to-r from-purple-500 to-pink-500
            text-white font-medium rounded-lg
            hover:shadow-glow
            disabled:opacity-50 disabled:cursor-not-allowed
            transition-all duration-200
          "
        >
          <Save className="w-4 h-4" />
          {isSaving ? 'Saving...' : 'Save Links'}
        </motion.button>

        {onCancel && (
          <motion.button
            type="button"
            onClick={onCancel}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="
              flex items-center gap-2 px-6 py-2
              bg-white/5 hover:bg-white/10
              text-white font-medium rounded-lg
              border border-white/10
              transition-all duration-200
            "
          >
            <X className="w-4 h-4" />
            Cancel
          </motion.button>
        )}
      </div>
    </motion.form>
  );
}

// Display component for social links
interface SocialLinksDisplayProps {
  links: SocialLinks;
  className?: string;
}

export function SocialLinksDisplay({ links, className = '' }: SocialLinksDisplayProps) {
  const hasLinks = Object.values(links).some(link => link);

  if (!hasLinks) {
    return (
      <div className={`text-gray-400 text-sm ${className}`}>
        No social links added yet
      </div>
    );
  }

  return (
    <div className={className}>
      <SocialMediaIcons
        facebook={links.facebook}
        twitter={links.twitter}
        instagram={links.instagram}
        linkedin={links.linkedin}
        github={links.github}
        youtube={links.youtube}
        size="md"
      />
    </div>
  );
}

export default SocialLinksForm;
