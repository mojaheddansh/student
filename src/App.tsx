/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { StudentDataProvider, useStudentData } from './lib/StudentDataContext';

// Programmatically swallow benign WebSocket HMR disconnect events in dev sandboxing 
if (typeof window !== "undefined") {
  const originalErrorHandler = window.onerror;
  window.onerror = function (message, source, lineno, colno, error) {
    if (typeof message === "string" && (message.includes("websocket") || message.includes("WebSocket") || message.includes("vite"))) {
      return true; // prevent error popups
    }
    return originalErrorHandler ? originalErrorHandler(message, source, lineno, colno, error) : false;
  };

  const handleRejection = (event: PromiseRejectionEvent) => {
    const reason = event.reason;
    if (reason && (
      (typeof reason === "string" && (reason.includes("WebSocket") || reason.includes("websocket") || reason.includes("vite"))) ||
      (reason.message && (reason.message.includes("WebSocket") || reason.message.includes("websocket") || reason.message.includes("vite")))
    )) {
      event.preventDefault(); // suppress annoying vite HMR disconnect unhandled popups
    }
  };
  window.addEventListener("unhandledrejection", handleRejection);

  // Suppress WebSocket and Vite-related failures in console logs to keep container overlay hidden
  const origError = console.error;
  console.error = function (...args) {
    const str = args.map(a => String(a || '')).join(" ");
    if (str.includes("websocket") || str.includes("WebSocket") || str.includes("vite")) {
      return;
    }
    origError.apply(console, args);
  };

  const origWarn = console.warn;
  console.warn = function (...args) {
    const str = args.map(a => String(a || '')).join(" ");
    if (str.includes("websocket") || str.includes("WebSocket") || str.includes("vite")) {
      return;
    }
    origWarn.apply(console, args);
  };
}
import { PhoneShell } from './components/PhoneShell';
import { SplashScreen } from './components/SplashScreen';
import { AuthScreen } from './components/AuthScreen';
import { Dashboard } from './components/Dashboard';
import { WeeklySchedule } from './components/WeeklySchedule';
import { Homeworks } from './components/Homeworks';
import { Exams } from './components/Exams';
import { Reminders } from './components/Reminders';
import { CalendarView } from './components/CalendarView';
import { Profile } from './components/Profile';
import { NotificationSettings } from './components/NotificationSettings';
import { translations } from './lib/translations';
import { auth } from './lib/firebase';
import { signOut } from 'firebase/auth';

import { 
  Home, BookOpen, ClipboardList, Award, Menu, 
  Bookmark, Calendar as CalIcon, User, Bell, ChevronRight, X,
  Globe, LogOut
} from 'lucide-react';

function NavigationController() {
  const { 
    activeTab, setActiveTab, language, setLanguage, 
    user, firebaseActive, addAppNotification 
  } = useStudentData();
  const [menuOpen, setMenuOpen] = useState(false);
  const [lastBackPress, setLastBackPress] = useState<number>(0);
  const t = translations[language];

  // Initialize and synchronize history state to manage hardware back button / popstate gracefully
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      if (!window.history.state || typeof window.history.state.tab === 'undefined') {
        window.history.replaceState({ tab: 'dashboard', menuOpen: false }, '');
      }
    }
  }, []);

  // Sync state to history when they change from UI clicks
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const currentState = window.history.state;
      const tabMatch = currentState?.tab === activeTab;
      const menuMatch = currentState?.menuOpen === menuOpen;

      if (!tabMatch || !menuMatch) {
        window.history.pushState({ tab: activeTab, menuOpen }, '');
      }
    }
  }, [activeTab, menuOpen]);

  // Handle hardware / browser back button popstate
  React.useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const state = event.state;
      if (state) {
        if (!menuOpen && activeTab === 'dashboard' && !state.menuOpen && state.tab === 'dashboard') {
          // Double press back to exit logic on main screen
          const now = Date.now();
          if (now - lastBackPress < 2000) {
            // Let the standard action proceed (i.e. exit app or go back out of the site)
            return;
          } else {
            setLastBackPress(now);
            // Re-push history entry so we get another intercept chances
            window.history.pushState({ tab: 'dashboard', menuOpen: false }, '');
            if (addAppNotification) {
              addAppNotification(
                language === 'TR' ? "Çıkmak için tekrar basın 📱" : "Press back again to exit 📱",
                language === 'TR' ? "Uygulamadan ayrılmak için geri tuşuna tekrar basın." : "Press the back button once more to close the app.",
                'info'
              );
            }
          }
        } else {
          // Graceful back navigation to previous active tab/menu drawer state
          setActiveTab(state.tab);
          setMenuOpen(state.menuOpen);
        }
      } else {
        // Fallback for empty state
        if (!menuOpen && activeTab === 'dashboard') {
          const now = Date.now();
          if (now - lastBackPress < 2000) {
            return;
          } else {
            setLastBackPress(now);
            window.history.pushState({ tab: 'dashboard', menuOpen: false }, '');
            if (addAppNotification) {
              addAppNotification(
                language === 'TR' ? "Çıkmak için tekrar basın 📱" : "Press back again to exit 📱",
                language === 'TR' ? "Uygulamadan ayrılmak için geri tuşuna tekrar basın." : "Press the back button once more to close the app.",
                'info'
              );
            }
          }
        } else {
          setActiveTab('dashboard');
          setMenuOpen(false);
          window.history.pushState({ tab: 'dashboard', menuOpen: false }, '');
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [activeTab, menuOpen, lastBackPress, addAppNotification, language, setActiveTab]);

  // Render current selected tab screen
  const renderScreen = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'weekly':
        return <WeeklySchedule />;
      case 'homeworks':
        return <Homeworks />;
      case 'exams':
        return <Exams />;
      case 'reminders':
        return <Reminders />;
      case 'calendar':
        return <CalendarView />;
      case 'profile':
        return <Profile />;
      case 'settings':
        return <NotificationSettings />;
      default:
        return <Dashboard />;
    }
  };

  // Descriptive titles for top header bar based on language choice
  const getHeaderTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return ''; // Returning empty so the top header title text bar is removed completely for dashboard
      case 'weekly':
        return t.weekly.header;
      case 'homeworks':
        return t.homeworks.header;
      case 'exams':
        return t.exams.header;
      case 'reminders':
        return t.reminders.header;
      case 'calendar':
        return t.calendar.header;
      case 'profile':
        return t.profile.header;
      case 'settings':
        return t.settings.header;
      default:
        return t.appName;
    }
  };

  const titleText = getHeaderTitle();

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-900 relative">
      
      {/* Top App Header Title */}
      {titleText && (
        <div className="w-full h-11 shrink-0 bg-slate-950/40 border-b border-slate-850 flex items-center justify-center px-4 select-none">
          <h2 className="text-[11px] font-black text-slate-300 uppercase tracking-widest font-mono">
            {titleText}
          </h2>
        </div>
      )}

      {/* Screen Container */}
      <div className="flex-1 relative overflow-hidden flex flex-col bg-slate-900">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8, scale: 0.995 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          className="flex-1 flex flex-col overflow-hidden"
        >
          {renderScreen()}
        </motion.div>
      </div>

      {/* Persistent Bottom Bar Navigator Container */}
      <div className="h-15 shrink-0 bg-slate-950/80 border-t border-slate-850/85 grid grid-cols-5 px-1 pb-1 z-40 select-none">
        
        {/* Tab 1: Dashboard */}
        <button
          id="tab_btn_dashboard"
          onClick={() => {
            setActiveTab('dashboard');
            setMenuOpen(false);
          }}
          className={`flex flex-col items-center justify-center transition-all cursor-pointer relative ${
            activeTab === 'dashboard' ? 'text-indigo-400 font-bold' : 'text-slate-400 hover:text-slate-300'
          }`}
        >
          {activeTab === 'dashboard' && (
            <motion.div
              layoutId="activeTabIndicator"
              className="absolute inset-[3px] rounded-2xl bg-indigo-500/10 border border-indigo-500/15"
              transition={{ type: "spring", stiffness: 350, damping: 28 }}
            />
          )}
          <Home size={18} className="relative z-10" />
          <span className="text-[9px] mt-1 font-sans relative z-10">{t.common.home}</span>
        </button>

        {/* Tab 2: Weekly Schedule */}
        <button
          id="tab_btn_weekly"
          onClick={() => {
            setActiveTab('weekly');
            setMenuOpen(false);
          }}
          className={`flex flex-col items-center justify-center transition-all cursor-pointer relative ${
            activeTab === 'weekly' ? 'text-indigo-400 font-bold' : 'text-slate-400 hover:text-slate-300'
          }`}
        >
          {activeTab === 'weekly' && (
            <motion.div
              layoutId="activeTabIndicator"
              className="absolute inset-[3px] rounded-2xl bg-indigo-500/10 border border-indigo-500/15"
              transition={{ type: "spring", stiffness: 350, damping: 28 }}
            />
          )}
          <BookOpen size={18} className="relative z-10" />
          <span className="text-[9px] mt-1 font-sans relative z-10">{t.common.lessons}</span>
        </button>

        {/* Tab 3: Homeworks */}
        <button
          id="tab_btn_homeworks"
          onClick={() => {
            setActiveTab('homeworks');
            setMenuOpen(false);
          }}
          className={`flex flex-col items-center justify-center transition-all cursor-pointer relative ${
            activeTab === 'homeworks' ? 'text-indigo-400 font-bold' : 'text-slate-400 hover:text-slate-300'
          }`}
        >
          {activeTab === 'homeworks' && (
            <motion.div
              layoutId="activeTabIndicator"
              className="absolute inset-[3px] rounded-2xl bg-indigo-500/10 border border-indigo-500/15"
              transition={{ type: "spring", stiffness: 350, damping: 28 }}
            />
          )}
          <ClipboardList size={18} className="relative z-10" />
          <span className="text-[9px] mt-1 font-sans relative z-10">{t.common.homeworks}</span>
        </button>

        {/* Tab 4: Exams */}
        <button
          id="tab_btn_exams"
          onClick={() => {
            setActiveTab('exams');
            setMenuOpen(false);
          }}
          className={`flex flex-col items-center justify-center transition-all cursor-pointer relative ${
            activeTab === 'exams' ? 'text-indigo-400 font-bold' : 'text-slate-400 hover:text-slate-300'
          }`}
        >
          {activeTab === 'exams' && (
            <motion.div
              layoutId="activeTabIndicator"
              className="absolute inset-[3px] rounded-2xl bg-indigo-500/10 border border-indigo-500/15"
              transition={{ type: "spring", stiffness: 350, damping: 28 }}
            />
          )}
          <Award size={18} className="relative z-10" />
          <span className="text-[9px] mt-1 font-sans relative z-10">{t.common.exams}</span>
        </button>

        {/* Tab 5: More Menu Button Drawer Trigger */}
        <button
          id="tab_btn_menu"
          onClick={() => setMenuOpen(prev => !prev)}
          className={`flex flex-col items-center justify-center transition-all cursor-pointer relative ${
            menuOpen ? 'text-indigo-400 font-bold scale-103' : 'text-slate-400 hover:text-slate-300'
          }`}
        >
          {menuOpen && (
            <motion.div
              layoutId="activeTabIndicator"
              className="absolute inset-[3px] rounded-2xl bg-indigo-500/10 border border-indigo-500/15"
              transition={{ type: "spring", stiffness: 350, damping: 28 }}
            />
          )}
          <Menu size={18} className="relative z-10" />
          <span className="text-[9px] mt-1 font-sans relative z-10">{t.common.menu}</span>
        </button>

      </div>

      {/* Floating full screen additional assets drawer overlay for: Reminders, Calendar, Profile, Settings */}
      {menuOpen && (
        <div className="absolute inset-0 bg-slate-950/95 z-50 p-5 flex flex-col justify-end">
          
          <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4.5 select-none">
            <div>
              <h3 className="text-sm font-black text-white uppercase leading-none">{t.menu.title}</h3>
              <p className="text-[9px] text-zinc-400 font-mono tracking-wider mt-1">{t.menu.subtitle}</p>
            </div>
            
            <button
              id="close_menu_button"
              onClick={() => setMenuOpen(false)}
              className="p-1.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-400 hover:text-white"
            >
              <X size={16} />
            </button>
          </div>

          {/* Nav list grids */}
          <div className="flex flex-col gap-2.5 pb-8">
            
            {/* Nav Card 1: Reminders */}
            <button
              id="menu_item_reminders"
              onClick={() => {
                setActiveTab('reminders');
                setMenuOpen(false);
              }}
              className="w-full bg-slate-900 hover:bg-slate-850 p-3.5 border border-slate-800 rounded-2xl flex items-center justify-between text-left text-xs text-white cursor-pointer active:scale-98 transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-rose-500/10 text-rose-450">
                  <Bookmark size={16} />
                </div>
                <div>
                  <h4 className="font-bold">{t.menu.reminders}</h4>
                  <p className="text-[10px] text-zinc-400">{t.menu.remindersDesc}</p>
                </div>
              </div>
              <ChevronRight size={14} className="text-zinc-500" />
            </button>

            {/* Nav Card 2: Calendar */}
            <button
              id="menu_item_calendar"
              onClick={() => {
                setActiveTab('calendar');
                setMenuOpen(false);
              }}
              className="w-full bg-slate-900 hover:bg-slate-850 p-3.5 border border-slate-800 rounded-2xl flex items-center justify-between text-left text-xs text-white cursor-pointer active:scale-98 transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-450">
                  <CalIcon size={16} />
                </div>
                <div>
                  <h4 className="font-bold">{t.menu.calendar}</h4>
                  <p className="text-[10px] text-zinc-400">{t.menu.calendarDesc}</p>
                </div>
              </div>
              <ChevronRight size={14} className="text-zinc-500" />
            </button>

            {/* Nav Card 3: Profile */}
            <button
              id="menu_item_profile"
              onClick={() => {
                setActiveTab('profile');
                setMenuOpen(false);
              }}
              className="w-full bg-slate-900 hover:bg-slate-850 p-3.5 border border-slate-800 rounded-2xl flex items-center justify-between text-left text-xs text-white cursor-pointer active:scale-98 transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-blue-500/10 text-blue-450">
                  <User size={16} />
                </div>
                <div>
                  <h4 className="font-bold">{t.menu.profile}</h4>
                  <p className="text-[10px] text-zinc-400">{t.menu.profileDesc}</p>
                </div>
              </div>
              <ChevronRight size={14} className="text-zinc-500" />
            </button>

            {/* Nav Card 4: Settings */}
            <button
              id="menu_item_settings"
              onClick={() => {
                setActiveTab('settings');
                setMenuOpen(false);
              }}
              className="w-full bg-slate-900 hover:bg-slate-850 p-3.5 border border-slate-800 rounded-2xl flex items-center justify-between text-left text-xs text-white cursor-pointer active:scale-98 transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-450">
                  <Bell size={16} />
                </div>
                <div>
                  <h4 className="font-bold">{t.menu.settings}</h4>
                  <p className="text-[10px] text-zinc-400">{t.menu.settingsDesc}</p>
                </div>
              </div>
              <ChevronRight size={14} className="text-zinc-500" />
            </button>

            {/* Nav Card 5: Change Language */}
            <button
              id="menu_item_language"
              onClick={() => {
                const nextLang = language === 'TR' ? 'EN' : 'TR';
                setLanguage(nextLang);
                if (addAppNotification) {
                  addAppNotification(
                    nextLang === 'TR' ? "Dil Değiştirildi 🌐" : "Language Changed 🌐",
                    nextLang === 'TR' ? "Uygulama dili Türkçe olarak ayarlandı." : "Application language set to English.",
                    "success"
                  );
                }
              }}
              className="w-full bg-slate-900 hover:bg-slate-850 p-3.5 border border-slate-800 rounded-2xl flex items-center justify-between text-left text-xs text-white cursor-pointer active:scale-98 transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-violet-500/10 text-violet-450">
                  <Globe size={16} />
                </div>
                <div>
                  <h4 className="font-bold">{t.menu.changeLanguage}</h4>
                  <p className="text-[10px] text-zinc-400">{t.menu.languageDesc}</p>
                </div>
              </div>
              <span className="text-[10px] bg-indigo-500/15 text-indigo-400 font-mono font-bold px-2.5 py-1 rounded-lg border border-indigo-500/10 uppercase mr-1">
                {language}
              </span>
            </button>

            {/* Nav Card 6: Secure Logout */}
            {firebaseActive && user && (
              <button
                id="menu_item_logout"
                onClick={async () => {
                  if (!auth) return;
                  try {
                    await signOut(auth);
                    setMenuOpen(false);
                    if (addAppNotification) {
                      addAppNotification(
                        language === 'TR' ? "Oturum Kapatıldı 🔓" : "Logged Out 🔓",
                        language === 'TR'
                          ? "Hesabınızdan güvenle çıkış yapıldı, yerel veriler cihazda kalmaya devam ediyor."
                          : "Logged out securely. Local records remain preserved on this device.",
                        'info'
                      );
                    }
                  } catch (e) {
                    console.error("Signout error in menu:", e);
                  }
                }}
                className="w-full bg-slate-900 hover:bg-slate-850 p-3.5 border border-slate-850 rounded-2xl flex items-center justify-between text-left text-xs text-white cursor-pointer active:scale-98 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-rose-500/10 text-rose-450">
                    <LogOut size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-rose-400">{t.menu.logout}</h4>
                    <p className="text-[10px] text-zinc-400">{t.menu.logoutDesc}</p>
                  </div>
                </div>
                <ChevronRight size={14} className="text-zinc-500" />
              </button>
            )}

          </div>

          <span className="text-[9px] text-center text-slate-500 font-mono uppercase tracking-wider select-none mb-4">
            {t.menu.footer}
          </span>

        </div>
      )}

    </div>
  );
}

function AppContent() {
  const { user } = useStudentData();
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [showAuth, setShowAuth] = useState<boolean>(true);
  const [hasLoggedIn, setHasLoggedIn] = useState<boolean>(false);

  React.useEffect(() => {
    if (user) {
      setShowAuth(false);
      setHasLoggedIn(true);
    } else {
      if (hasLoggedIn) {
        setShowAuth(true);
        setHasLoggedIn(false);
      }
    }
  }, [user, hasLoggedIn]);

  return (
    <PhoneShell>
      {showSplash ? (
        <SplashScreen onFinish={() => setShowSplash(false)} />
      ) : showAuth ? (
        <AuthScreen onSuccess={() => setShowAuth(false)} />
      ) : (
        <NavigationController />
      )}
    </PhoneShell>
  );
}

export default function App() {
  return (
    <StudentDataProvider>
      <AppContent />
    </StudentDataProvider>
  );
}
