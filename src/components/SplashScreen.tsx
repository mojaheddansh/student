/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
// @ts-ignore
import AppLogo from '../assets/logo.png';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [dots, setDots] = useState('');

  // Animated loading dots
  useEffect(() => {
    const interval = setInterval(() => {
      setDots(prev => prev.length >= 3 ? '' : prev + '.');
    }, 450);
    return () => clearInterval(interval);
  }, []);

  // Exit after delay
  useEffect(() => {
    const timer = setTimeout(() => {
      onFinish();
    }, 2800);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 flex flex-col items-center justify-between py-16 px-6 z-50">
      
      {/* Top spacing */}
      <div></div>

      {/* Center Logo branding */}
      <div className="flex flex-col items-center text-center">
        
        {/* Rounded Glowing Cap Container */}
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: [1, 1.15, 1], opacity: 1 }}
          transition={{ duration: 1.5, ease: "easeInOut", repeat: Infinity, repeatType: "reverse" }}
          className="w-20 h-20 rounded-3xl overflow-hidden flex items-center justify-center border border-indigo-500/30 shadow-[0_0_40px_rgba(99,102,241,0.2)] mb-6 bg-slate-950"
        >
          <img 
            src={AppLogo} 
            alt="App Logo" 
            className="w-full h-full object-cover" 
            referrerPolicy="no-referrer"
          />
        </motion.div>

        {/* Display Typography */}
        <motion.h1 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-white text-3xl font-extrabold tracking-tight"
        >
          ÖĞRENCİ <span className="text-indigo-400">ASİSTANI</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          transition={{ delay: 0.8 }}
          className="text-slate-300 text-xs mt-2 uppercase tracking-widest font-mono"
        >
          Kampüs Planlayıcı &amp; Hatırlatıcı
        </motion.p>

      </div>

      {/* Bottom Loading indicators */}
      <div className="flex flex-col items-center gap-4">
        
        {/* Loader circle */}
        <div className="w-6 h-6 border-2 border-indigo-400/30 border-t-indigo-400 rounded-full animate-spin"></div>
        
        <p className="text-xs text-slate-400 font-mono w-40 text-center">
          Veriler Hazırlanıyor{dots}
        </p>

        {/* Secondary warning / badge */}
        <div className="text-[9px] text-slate-500 font-mono scale-90 uppercase tracking-widest mt-4">
          Cihazda Güvenli Eşitleme
        </div>
      </div>

    </div>
  );
};
