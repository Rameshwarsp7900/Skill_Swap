'use client';

import { motion } from 'framer-motion';
import { Facebook, Twitter, Instagram, Linkedin, Github, Youtube } from 'lucide-react';

interface SocialLink {
  platform: 'facebook' | 'twitter' | 'instagram' | 'linkedin' | 'github' | 'youtube';
  url: string;
}

interface SocialMediaIconsProps {
  links: SocialLink[];
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

const platformConfig = {
  facebook: {
    Icon: Facebook,
    gradient: 'linear-gradient(135deg, #1877f2 0%, #0c63d4 100%)',
    hoverGradient: 'linear-gradient(135deg, #2d88ff 0%, #1a75e8 100%)',
    glowColor: 'rgba(24, 119, 242, 0.5)',
  },
  twitter: {
    Icon: Twitter,
    gradient: 'linear-gradient(135deg, #1da1f2 0%, #0d8bd9 100%)',
    hoverGradient: 'linear-gradient(135deg, #33b1ff 0%, #1a9de8 100%)',
    glowColor: 'rgba(29, 161, 242, 0.5)',
  },
  instagram: {
    Icon: Instagram,
    gradient: 'linear-gradient(135deg, #f58529 0%, #dd2a7b 50%, #8134af 100%)',
    hoverGradient: 'linear-gradient(135deg, #ff9a44 0%, #e8458c 50%, #9145c0 100%)',
    glowColor: 'rgba(221, 42, 123, 0.5)',
  },
  linkedin: {
    Icon: Linkedin,
    gradient: 'linear-gradient(135deg, #0077b5 0%, #005885 100%)',
    hoverGradient: 'linear-gradient(135deg, #0088cc 0%, #006699 100%)',
    glowColor: 'rgba(0, 119, 181, 0.5)',
  },
  github: {
    Icon: Github,
    gradient: 'linear-gradient(135deg, #6e5494 0%, #4c3a6d 100%)',
    hoverGradient: 'linear-gradient(135deg, #7e64a4 0%, #5c4a7d 100%)',
    glowColor: 'rgba(110, 84, 148, 0.5)',
  },
  youtube: {
    Icon: Youtube,
    gradient: 'linear-gradient(135deg, #ff0000 0%, #cc0000 100%)',
    hoverGradient: 'linear-gradient(135deg, #ff1a1a 0%, #dd0000 100%)',
    glowColor: 'rgba(255, 0, 0, 0.5)',
  },
};

const sizeConfig = {
  sm: {
    container: 'w-10 h-10',
    icon: 'w-5 h-5',
    glow: '0 0 15px',
  },
  md: {
    container: 'w-12 h-12',
    icon: 'w-6 h-6',
    glow: '0 0 20px',
  },
  lg: {
    container: 'w-14 h-14',
    icon: 'w-7 h-7',
    glow: '0 0 25px',
  },
};

export function SocialMediaIcons({ links, size = 'md', animated = true }: SocialMediaIconsProps) {
  const sizeStyles = sizeConfig[size];

  return (
    <div className="flex gap-4 items-center">
      {links.map((link, index) => {
        const config = platformConfig[link.platform];
        const Icon = config.Icon;

        return (
          <motion.a
            key={link.platform}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`relative ${sizeStyles.container} rounded-full flex items-center justify-center group cursor-pointer overflow-hidden`}
            style={{
              background: config.gradient,
            }}
            initial={animated ? { opacity: 0, scale: 0.8 } : undefined}
            animate={animated ? { opacity: 1, scale: 1 } : undefined}
            transition={animated ? { delay: index * 0.1, type: 'spring', stiffness: 300 } : undefined}
            whileHover={{ scale: 1.1, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
          >
            {/* Pulsing glow effect on hover */}
            <motion.div
              className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              animate={{
                boxShadow: [
                  `${sizeStyles.glow} ${config.glowColor}`,
                  `${sizeStyles.glow.replace(/\d+/g, (m) => String(parseInt(m) + 10))} ${config.glowColor}`,
                  `${sizeStyles.glow} ${config.glowColor}`,
                ],
              }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />

            {/* Gradient overlay on hover */}
            <motion.div
              className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              style={{
                background: config.hoverGradient,
              }}
            />

            {/* Icon */}
            <Icon className={`${sizeStyles.icon} text-white relative z-10 transition-transform group-hover:scale-110`} />

            {/* Shine effect */}
            <motion.div
              className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-30"
              style={{
                background: 'linear-gradient(45deg, transparent 30%, rgba(255, 255, 255, 0.8) 50%, transparent 70%)',
              }}
              initial={{ x: '-100%' }}
              whileHover={{ x: '100%' }}
              transition={{ duration: 0.6 }}
            />
          </motion.a>
        );
      })}
    </div>
  );
}

// Variant with labels
export function SocialMediaIconsWithLabels({ links, size = 'md' }: SocialMediaIconsProps) {
  const sizeStyles = sizeConfig[size];

  return (
    <div className="flex flex-wrap gap-3">
      {links.map((link) => {
        const config = platformConfig[link.platform];
        const Icon = config.Icon;

        return (
          <motion.a
            key={link.platform}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-2 px-4 py-2 rounded-full transition-all"
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
            whileHover={{
              scale: 1.05,
              background: config.gradient,
              borderColor: 'transparent',
            }}
            whileTap={{ scale: 0.95 }}
          >
            <Icon className={`${sizeStyles.icon} text-white transition-transform group-hover:scale-110`} />
            <span className="text-sm font-medium text-white capitalize">{link.platform}</span>
          </motion.a>
        );
      })}
    </div>
  );
}

// Compact vertical variant
export function SocialMediaIconsVertical({ links, size = 'md' }: SocialMediaIconsProps) {
  const sizeStyles = sizeConfig[size];

  return (
    <div className="flex flex-col gap-3">
      {links.map((link, index) => {
        const config = platformConfig[link.platform];
        const Icon = config.Icon;

        return (
          <motion.a
            key={link.platform}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`relative ${sizeStyles.container} rounded-full flex items-center justify-center group cursor-pointer`}
            style={{
              background: config.gradient,
            }}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.1, x: 5 }}
            whileTap={{ scale: 0.95 }}
          >
            <Icon className={`${sizeStyles.icon} text-white relative z-10`} />
            
            {/* Tooltip */}
            <motion.div
              className="absolute left-full ml-3 px-3 py-1 bg-bg-tertiary rounded-lg text-sm text-white whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none"
              initial={{ x: -10 }}
              whileHover={{ x: 0 }}
            >
              {link.platform.charAt(0).toUpperCase() + link.platform.slice(1)}
            </motion.div>
          </motion.a>
        );
      })}
    </div>
  );
}
