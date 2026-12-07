/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useStudentData } from '../lib/StudentDataContext';
import { Bell, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const PhoneShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { 
    isOnline, 
    notifications, 
  } = useStudentData();

  const [activeBanner, setActiveBanner] = useState<any>(null);

  // Listen to the newest unread notifications to trigger a simulated "Push Notification Banner" drops from top!
  useEffect(() => {
    if (notifications.length > 0) {
      const topNotif = notifications[0];
      // Display the banner overlay
      setActiveBanner(topNotif);
      
      const dismissTimer = setTimeout(() => {
        setActiveBanner(null);
      }, 5500);
      return () => clearTimeout(dismissTimer);
    }
  }, [notifications]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center font-sans">
      
      {/* 
        Fluid Responsive Container:
        - On mobile devices (max-width: md), it takes full height/width (100% viewport) and fits natively.
        - On desktop/tablet devices, it renders centered with max-width md and clean borders.
      */}
      <div className="relative w-full md:max-w-md min-h-screen md:min-h-[85vh] md:max-h-[92vh] bg-slate-900 md:rounded-[32px] md:border border-slate-800 md:shadow-2xl flex flex-col overflow-hidden select-none">
        
        {/* In-App Interactive Push Notification banner Overlay dropping elegantly */}
        <div className="absolute top-4 left-0 right-0 px-3 z-50 pointer-events-none">
          <AnimatePresence>
            {activeBanner && (
              <motion.div
                initial={{ opacity: 0, y: -40, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                className="w-full bg-slate-900/98 border border-indigo-500/40 rounded-2xl p-3.5 shadow-2xl pointer-events-auto flex gap-3 backdrop-blur-md"
              >
                <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-300 self-start">
                  <Bell size={18} className="animate-bounce" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-indigo-400 tracking-wider uppercase font-mono">ÖĞRENCİ ASİSTANI</span>
                    <span className="text-[9px] text-slate-400">{activeBanner.time}</span>
                  </div>
                  <h4 className="text-xs font-bold text-white truncate mt-0.5">{activeBanner.title}</h4>
                  <p className="text-[11px] text-slate-300 mt-1 line-clamp-2 leading-relaxed">{activeBanner.body}</p>
                </div>

                <button 
                  onClick={() => setActiveBanner(null)}
                  className="p-1 text-slate-500 hover:text-slate-300 self-start"
                >
                  <X size={14} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Primary Screen Area */}
        <div className="flex-1 flex flex-col relative overflow-hidden bg-slate-900">
          
          {/* Offline alert strip if offline */}
          {!isOnline && (
            <div className="bg-red-600 text-white text-[10px] py-1 text-center font-bold tracking-wide animate-pulse shrink-0 z-40">
              📴 ÇEVRİMDIŞI MOD - Yerel Belleğe Kaydediliyor
            </div>
          )}

          {/* Child pages canvas wrapper */}
          <div className="flex-1 flex flex-col overflow-y-auto no-scrollbar relative">
            {children}
          </div>

        </div>

      </div>
    </div>
  );
};
