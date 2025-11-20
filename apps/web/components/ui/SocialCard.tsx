'use client';

import { motion } from 'framer-motion';
import { Instagram, Twitter, MessageCircle } from 'lucide-react';

/**
 * Animated Social Card Component
 * Based on UIverse.io design by Smit-Prajapati
 * Adapted for SkillSwap with brand colors
 */
export function SocialCard() {
  return (
    <motion.div
      className="relative w-[200px] h-[200px] bg-bg-secondary rounded-[30px] overflow-hidden transition-all duration-1000 ease-in-out"
      style={{
        boxShadow: 'rgba(124, 58, 237, 0.2) 0px 7px 29px 0px',
      }}
      whileHover={{ scale: 1.1 }}
      transition={{ duration: 1, ease: 'easeInOut' }}
    >
      {/* Gradient Background */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(circle at 100% 107%, #f093fb 0%, #667eea 30%, #7c3aed 60%, #ec4899 100%)',
        }}
      />

      {/* Logo */}
      <motion.div
        className="absolute right-1/2 bottom-1/2 translate-x-1/2 translate-y-1/2"
        whileHover={{ x: 0, y: 0, right: '20px', bottom: '20px' }}
        transition={{ duration: 0.6, ease: 'easeInOut' }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 29.667 31.69"
          className="w-[30px] h-[30px]"
        >
          <path
            d="M12.827,1.628A1.561,1.561,0,0,1,14.31,0h2.964a1.561,1.561,0,0,1,1.483,1.628v11.9a9.252,9.252,0,0,1-2.432,6.852q-2.432,2.409-6.963,2.409T2.4,20.452Q0,18.094,0,13.669V1.628A1.561,1.561,0,0,1,1.483,0h2.98A1.561,1.561,0,0,1,5.947,1.628V13.191a5.635,5.635,0,0,0,.85,3.451,3.153,3.153,0,0,0,2.632,1.094,3.032,3.032,0,0,0,2.582-1.076,5.836,5.836,0,0,0,.816-3.486Z"
            fill="white"
          />
          <path
            d="M75.207,20.857a1.561,1.561,0,0,1-1.483,1.628h-2.98a1.561,1.561,0,0,1-1.483-1.628V1.628A1.561,1.561,0,0,1,70.743,0h2.98a1.561,1.561,0,0,1,1.483,1.628Z"
            transform="translate(-45.91 0)"
            fill="white"
          />
          <path
            d="M0,80.018A1.561,1.561,0,0,1,1.483,78.39h26.7a1.561,1.561,0,0,1,1.483,1.628v2.006a1.561,1.561,0,0,1-1.483,1.628H1.483A1.561,1.561,0,0,1,0,82.025Z"
            transform="translate(0 -51.963)"
            fill="white"
          />
        </svg>
      </motion.div>

      {/* Box 1 - Instagram */}
      <motion.div
        className="absolute w-[70%] h-[70%] p-2.5 text-right bg-white/10 border-t-2 border-white/50 border-r border-white/30 backdrop-blur-md origin-bottom-left transition-all duration-1000"
        style={{
          borderRadius: '10% 13% 42% 0% / 10% 12% 75% 0%',
          boxShadow: 'rgba(124, 58, 237, 0.3) -7px 7px 29px 0px',
        }}
        initial={{ bottom: '-70%', left: '-70%' }}
        whileHover={{ bottom: '-1px', left: '-1px' }}
        transition={{ duration: 1, ease: 'easeInOut' }}
      >
        <div className="relative">
          <div
            className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-500 rounded-[inherit]"
            style={{
              background: 'radial-gradient(circle at 30% 107%, #f093fb 0%, #f093fb 5%, #ec4899 60%, #7c3aed 90%)',
            }}
          />
          <Instagram className="w-5 h-5 text-white/80 hover:text-white hover:drop-shadow-[0_0_5px_white] transition-all relative z-10" />
        </div>
      </motion.div>

      {/* Box 2 - Twitter */}
      <motion.div
        className="absolute w-[50%] h-[50%] p-2.5 text-right bg-white/10 border-t-2 border-white/50 border-r border-white/30 backdrop-blur-md origin-bottom-left transition-all duration-1000"
        style={{
          borderRadius: '10% 13% 42% 0% / 10% 12% 75% 0%',
          boxShadow: 'rgba(124, 58, 237, 0.3) -7px 7px 29px 0px',
        }}
        initial={{ bottom: '-50%', left: '-50%' }}
        whileHover={{ bottom: '-1px', left: '-1px' }}
        transition={{ duration: 1, ease: 'easeInOut', delay: 0.2 }}
      >
        <div className="relative">
          <div
            className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-500 rounded-[inherit]"
            style={{
              background: 'radial-gradient(circle at 30% 107%, #667eea 0%, #7c3aed 90%)',
            }}
          />
          <Twitter className="w-5 h-5 text-white/80 hover:text-white hover:drop-shadow-[0_0_5px_white] transition-all relative z-10" />
        </div>
      </motion.div>

      {/* Box 3 - Discord/Chat */}
      <motion.div
        className="absolute w-[30%] h-[30%] p-2.5 text-right bg-white/10 border-t-2 border-white/50 border-r border-white/30 backdrop-blur-md origin-bottom-left transition-all duration-1000"
        style={{
          borderRadius: '10% 13% 42% 0% / 10% 12% 75% 0%',
          boxShadow: 'rgba(124, 58, 237, 0.3) -7px 7px 29px 0px',
        }}
        initial={{ bottom: '-30%', left: '-30%' }}
        whileHover={{ bottom: '-1px', left: '-1px' }}
        transition={{ duration: 1, ease: 'easeInOut', delay: 0.4 }}
      >
        <div className="relative">
          <div
            className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-500 rounded-[inherit]"
            style={{
              background: 'radial-gradient(circle at 30% 107%, #a78bfa 0%, #7c3aed 90%)',
            }}
          />
          <MessageCircle className="w-5 h-5 text-white/80 hover:text-white hover:drop-shadow-[0_0_5px_white] transition-all relative z-10" />
        </div>
      </motion.div>

      {/* Box 4 - Decorative */}
      <motion.div
        className="absolute w-[10%] h-[10%] bg-white/10 border-t-2 border-white/50 border-r border-white/30 backdrop-blur-md origin-bottom-left transition-all duration-1000"
        style={{
          borderRadius: '10% 13% 42% 0% / 10% 12% 75% 0%',
          boxShadow: 'rgba(124, 58, 237, 0.3) -7px 7px 29px 0px',
        }}
        initial={{ bottom: '-10%', left: '-10%' }}
        whileHover={{ bottom: '-1px', left: '-1px' }}
        transition={{ duration: 1, ease: 'easeInOut', delay: 0.6 }}
      />
    </motion.div>
  );
}

export default SocialCard;
