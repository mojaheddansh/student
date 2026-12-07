/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useStudentData } from '../lib/StudentDataContext';
import { translations } from '../lib/translations';
import { 
  Bell, AlertCircle, Clock, BookOpen, CheckCircle, 
  ChevronRight, ArrowRight, PlusCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { FocusTimer } from './FocusTimer';

export const Dashboard: React.FC = () => {
  const { 
    lessons, homeworks, exams, reminders, profile, 
    notifications, clearNotification, setActiveTab, addHomework,
    isNewUserForOnboarding, setIsNewUserForOnboarding, language
  } = useStudentData();

  const t = translations[language];

  const [notifOpen, setNotifOpen] = useState(false);
  const [quickAddHw, setQuickAddHw] = useState(false);
  const [quickAddTitle, setQuickAddTitle] = useState('');
  const [quickAddDate, setQuickAddDate] = useState('');

  const [currentStep, setCurrentStep] = useState(0);

  const onboardingSteps = language === 'TR' ? [
    {
      title: "Asistanına Hoş Geldin! 🎉",
      desc: "Öğrenci Asistanı ile derslerini, sınavlarını ve ödevlerini tek bir panelden akıllıca yönetebilirsin. Başlamak için basit kılavuzumuzu inceleyelim.",
      icon: "🎓",
      color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20"
    },
    {
      title: "Haftalık Ders Programı 📅",
      desc: "'Ders Programı' sekmesinden haftalık derslerini ekleyebilirsin. Ders saatleri geldiğinde sistem seni uyarır ve o günkü derslerin ana sayfanda listelenir.",
      icon: "📚",
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
    },
    {
      title: "Ödevler, Sınavlar ve Ajanda 📝",
      desc: "Gelecek ödev ve sınavlarını ekle! Teslim tarihi yaklaşan veya bitimine 24 saatten az kalan görevler kırmızı renkle 'ACİL' olarak vurgulanır.",
      icon: "✍️",
      color: "text-rose-400 bg-rose-500/10 border-rose-500/20"
    },
    {
      title: "Akıllı Bildirim Uyarısı 🔔",
      desc: "Seçeneklerine göre, ödevlerden veya sınavlardan 24 saat önce, 1 saat önce ve tam teslim anında bildirim merkezinde akıllı uyarı alırsın.",
      icon: "⏰",
      color: "text-amber-400 bg-amber-500/10 border-amber-500/20"
    },
    {
      title: "Bulut Yedekleme & Eşitleme ☁️",
      desc: "İnternet bağlantın olduğunda yaptığın her işlem şifreli olarak buluta yedeklenir. Telefonun değişse bile verilerin asla kaybolmaz!",
      icon: "⚡",
      color: "text-sky-400 bg-sky-500/10 border-sky-500/20"
    }
  ] : [
    {
      title: "Welcome to your Assistant! 🎉",
      desc: "With Student Assistant, you can intelligently manage your classes, exams, and homework from a single dashboard. Let's look at our simple tour guide to begin.",
      icon: "🎓",
      color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20"
    },
    {
      title: "Weekly Class Schedule 📅",
      desc: "You can add your classes in the 'Schedule' tab. When class times arrive, our system alerts you, and today's courses are structured right on your home feed.",
      icon: "📚",
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
    },
    {
      title: "Homeworks, Exams & Agenda 📝",
      desc: "Add your upcoming exams and assignments! Elements with approaching deadlines or less than 24h remaining appear in red with 'URGENT' badges.",
      icon: "✍️",
      color: "text-rose-400 bg-rose-500/10 border-rose-500/20"
    },
    {
      title: "Smart System Notice 🔔",
      desc: "Based on your options, you receive smart floating banner warnings in the status hub 24h, 1h, and exactly at start times.",
      icon: "⏰",
      color: "text-amber-400 bg-amber-500/10 border-amber-500/20"
    },
    {
      title: "Cloud Resilience & Sync ☁️",
      desc: "With an active internet connection, everything you do is securely backed up. Your data is protected even if you upgrade or switch devices!",
      icon: "⚡",
      color: "text-sky-400 bg-sky-500/10 border-sky-500/20"
    }
  ];

  // TIME OFFSETS UTILS
  const getISOStringOffset = (hoursOffset: number) => {
    const d = new Date();
    d.setHours(d.getHours() + hoursOffset);
    const mins = d.getMinutes();
    d.setMinutes(Math.round(mins / 5) * 5);
    d.setSeconds(0);
    d.setMilliseconds(0);
    const pad = (num: number) => String(num).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const getRemainingTimeText = (dateStr: string) => {
    const target = new Date(dateStr);
    const now = new Date();
    const diffMs = target.getTime() - now.getTime();
    if (diffMs < 0) return language === 'TR' ? "Süresi Doldu!" : "Time's up!";
    
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours < 1) {
      return language === 'TR' ? `${diffMins} dk kaldı` : `${diffMins} min left`;
    } else if (diffHours < 24) {
      return language === 'TR' ? `${diffHours} saat kaldı` : `${diffHours} hours left`;
    } else {
      const days = Math.floor(diffHours / 24);
      return language === 'TR' ? `${days} gün kaldı` : `${days} days left`;
    }
  };

  const isUrgent = (dateStr: string) => {
    const target = new Date(dateStr);
    const now = new Date();
    const diffMs = target.getTime() - now.getTime();
    if (diffMs < 0) return false;
    const diffHours = diffMs / (1000 * 60 * 60);
    return diffHours < 24; 
  };

  const getUrgentEvents = () => {
    const list: any[] = [];

    // Homeworks
    homeworks.forEach(hw => {
      if (!hw.completed) {
        list.push({
          id: hw.id,
          title: hw.title,
          sub: hw.lessonName,
          dateValue: hw.dueDate,
          type: t.dashboard.hwProgress,
          color: 'from-rose-500/20 to-pink-500/10 border-rose-500/30'
        });
      }
    });

    // Exams
    exams.forEach(ex => {
      list.push({
        id: ex.id,
        title: language === 'TR' ? `${ex.lessonName} Sınavı` : `${ex.lessonName} Exam`,
        sub: ex.location || (language === 'TR' ? 'Okulda' : 'At School'),
        dateValue: ex.examDate,
        type: t.common.exams,
        color: 'from-amber-500/20 to-orange-500/10 border-amber-500/30'
      });
    });

    // Reminders
    reminders.forEach(rem => {
      if (!rem.completed) {
        let recText = t.reminders.recurrenceOptions.once;
        if (rem.recurrence === 'daily') recText = t.reminders.recurrenceOptions.daily;
        if (rem.recurrence === 'weekly') recText = t.reminders.recurrenceOptions.weekly;

        list.push({
          id: rem.id,
          title: rem.title,
          sub: recText,
          dateValue: rem.remindDate,
          type: t.dashboard.upcomingReminders,
          color: 'from-violet-500/20 to-purple-500/10 border-violet-500/30'
        });
      }
    });

    return list.sort((a, b) => {
      const isUrgentA = isUrgent(a.dateValue);
      const isUrgentB = isUrgent(b.dateValue);
      
      if (isUrgentA && !isUrgentB) return -1;
      if (!isUrgentA && isUrgentB) return 1;
      
      return new Date(a.dateValue).getTime() - new Date(b.dateValue).getTime();
    });
  };

  const urgentEventsList = getUrgentEvents();
  const rawUrgentCount = urgentEventsList.filter(e => isUrgent(e.dateValue)).length;

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickAddTitle || !quickAddDate) return;

    await addHomework({
      title: quickAddTitle,
      lessonName: language === 'TR' ? "Ortak Ders" : "General Lesson",
      dueDate: quickAddDate,
      description: language === 'TR' ? "Hızlı eklenen ödev." : "Quick-added homework tasks."
    });

    setQuickAddTitle('');
    setQuickAddDate('');
    setQuickAddHw(false);
  };

  const completedHw = homeworks.filter(h => h.completed).length;
  const percentComplete = homeworks.length > 0 ? Math.round((completedHw / homeworks.length) * 100) : 0;

  return (
    <div className="flex-1 flex flex-col p-4 bg-slate-900 overflow-y-auto no-scrollbar relative">
      
      {/* Top Welcome Card header */}
      <div className="flex items-center justify-between mt-3 mb-5">
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          {(() => {
            const rawAvatar = profile.avatar || '';
            const cleanAvatar = rawAvatar.trim().replace(/^["']|["']$/g, '');
            const isUrl = cleanAvatar.startsWith('http://') || cleanAvatar.startsWith('https://');
            if (isUrl) {
              return (
                <img 
                  src={cleanAvatar} 
                  alt="Avatar" 
                  referrerPolicy="no-referrer" 
                  className="w-10 h-10 rounded-full object-cover border border-slate-750 shadow-md"
                />
              );
            }
            return (
              <div className="text-2xl bg-slate-800/80 p-2 rounded-xl border border-slate-700/60 leading-none select-none">
                {cleanAvatar || '🎓'}
              </div>
            );
          })()}
          <div className="min-w-0 flex-1">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none">
              {language === 'TR' ? 'MERHABA 👋' : 'WELCOME 👋'}
            </p>
            <h3 className="text-sm font-black text-white truncate mt-1">{profile.name}</h3>
          </div>
        </div>

        {/* Top bar simulated trigger alerts drawer */}
        <button 
          id="btn_notifications_drawer"
          onClick={() => setNotifOpen(true)}
          className="relative p-2 rounded-full bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer select-none"
        >
          <Bell size={16} />
          {notifications.filter(n => !n.read).length > 0 && (
            <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-slate-800 animate-pulse"></span>
          )}
        </button>
      </div>

      {/* Mini Stat Banners */}
      <div className="grid grid-cols-3 gap-2 mb-5 select-none">
        <div className="bg-slate-800/60 border border-slate-800 p-2.5 rounded-xl text-center">
          <span className="text-[9px] text-slate-400 font-bold uppercase block tracking-wider mb-0.5">{t.common.homeworks}</span>
          <span className="text-sm font-black text-indigo-400 font-mono">{completedHw}/{homeworks.length}</span>
          <div className="w-full bg-slate-700 h-1 rounded-full mt-1.5 overflow-hidden">
            <div className="bg-indigo-500 h-full transition-all" style={{ width: `${percentComplete}%` }}></div>
          </div>
        </div>

        <div className="bg-slate-800/60 border border-slate-800 p-2.5 rounded-xl text-center">
          <span className="text-[9px] text-slate-400 font-bold uppercase block tracking-wider mb-0.5">
            {language === 'TR' ? 'DERSLER' : 'CLASSES'}
          </span>
          <span className="text-sm font-black text-emerald-400 font-mono">{lessons.length}</span>
          <p className="text-[8px] text-slate-500 mt-1 uppercase font-bold">{language === 'TR' ? 'Haftalık' : 'Weekly'}</p>
        </div>

        <div className="bg-slate-800/60 border border-slate-800 p-2.5 rounded-xl text-center">
          <span className="text-[9px] text-slate-400 font-bold uppercase block tracking-wider mb-0.5">{t.common.exams}</span>
          <span className="text-sm font-black text-amber-500 font-mono">{exams.length}</span>
          <p className="text-[8px] text-slate-500 mt-1 uppercase font-bold">{language === 'TR' ? 'Planlanan' : 'Scheduled'}</p>
        </div>
      </div>

      {/* 🔴 URGENT EVENTS CONTAINER */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2 pb-1 border-b border-indigo-500/20">
          <span className="text-xs font-black text-red-400 tracking-wider flex items-center gap-1.5 uppercase font-mono">
            <AlertCircle size={14} className="animate-pulse" /> {language === 'TR' ? 'YAKLAŞAN GÖREVLER VE TAKVİM' : 'UPCOMING TASKS & DIARY'}
          </span>
          {rawUrgentCount > 0 && (
            <span className="text-[9px] bg-red-500/20 text-red-300 font-bold px-1.5 py-0.5 rounded-full animate-pulse">
              {rawUrgentCount} {language === 'TR' ? 'ACİL' : 'URGENT'}
            </span>
          )}
        </div>

        {urgentEventsList.length === 0 ? (
          <div className="p-5 text-center bg-slate-800/30 border border-dashed border-slate-800 rounded-xl text-slate-400">
            <CheckCircle size={22} className="mx-auto text-emerald-500/80 mb-2" />
            <p className="text-xs font-bold text-slate-300">{t.dashboard.noTasks}</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {urgentEventsList.slice(0, 4).map((event) => {
              const remains24 = isUrgent(event.dateValue);
              const remainingText = getRemainingTimeText(event.dateValue);

              return (
                <div 
                  id={`urgent_item_${event.id}`}
                  key={event.id}
                  className={`bg-gradient-to-r p-3 rounded-xl border flex justify-between items-center shadow-sm transition-all relative overflow-hidden ${event.color}`}
                >
                  {/* Highlight left edge with vibrant crimson bar if <24h remaining */}
                  {remains24 && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500 animate-pulse"></div>
                  )}

                  <div className="flex-1 min-w-0 pl-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                        remains24 ? 'bg-red-500/30 text-red-200' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {event.type}
                      </span>
                      {remains24 && (
                        <span className="text-[9px] bg-red-600/90 text-white font-black px-1.5 py-0.5 rounded uppercase tracking-wide flex items-center gap-0.5">
                          <span className="w-1 h-1 rounded-full bg-white animate-ping"></span>
                          {language === 'TR' ? 'YAKLAŞIYOR' : 'DUE SOON'}
                        </span>
                      )}
                    </div>
                    
                    <h4 className="text-xs font-bold text-white mt-1.5 truncate leading-tight">{event.title}</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 truncate">{event.sub}</p>
                  </div>

                  {/* Remaining Time Countdown Badge */}
                  <div className="text-right shrink-0 ml-3">
                    <div className={`text-xs font-black font-mono flex items-center justify-end gap-1 ${
                      remains24 ? 'text-red-400' : 'text-slate-300'
                    }`}>
                      <Clock size={11} className={remains24 ? 'animate-spin' : ''} />
                      {remainingText}
                    </div>
                    <span className="text-[9px] text-slate-500 font-mono">
                      {new Date(event.dateValue).toLocaleDateString(language === 'TR' ? 'tr-TR' : 'en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* QUICK LAUNCH SHORTCUTS BAR */}
      <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest font-mono mb-2.5 select-none">
        {language === 'TR' ? 'HIZLI EYLEMLER' : 'QUICK ACTIONS'}
      </h3>
      <div className="grid grid-cols-2 gap-2 mb-6">
        <button 
          id="btn_quick_add_hw"
          onClick={() => {
            setQuickAddHw(true);
            setQuickAddTitle('');
            setQuickAddDate(getISOStringOffset(24));
          }}
          className="bg-slate-800 hover:bg-slate-700/85 border border-slate-700 p-3 rounded-xl flex items-center gap-2.5 text-left text-xs text-white transition-all font-bold cursor-pointer"
        >
          <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
            <PlusCircle size={16} />
          </div>
          <div className="min-w-0 flex-1">
            <span className="block truncate">{language === 'TR' ? 'Hızlı Ödev Ekle' : 'Add Homework'}</span>
            <p className="text-[9px] font-normal text-slate-400 mt-0.5 truncate">
              {language === 'TR' ? 'Hemen takvime işleyin' : 'Log into your agenda'}
            </p>
          </div>
        </button>

        <button 
          id="btn_view_weekly_shortcut"
          onClick={() => setActiveTab('weekly')}
          className="bg-slate-800 hover:bg-slate-700/85 border border-slate-700 p-3 rounded-xl flex items-center gap-2.5 text-left text-xs text-white transition-all font-bold cursor-pointer"
        >
          <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-450">
            <BookOpen size={16} />
          </div>
          <div className="min-w-0 flex-1">
            <span className="block truncate">{t.common.lessons}</span>
            <p className="text-[9px] font-normal text-slate-400 mt-0.5 truncate">
              {language === 'TR' ? 'Haftalık programı düzenle' : 'Manage your calendar'}
            </p>
          </div>
        </button>
      </div>

      {/* FOCUS STUDY SESSION TRACKER */}
      <div className="mb-6">
        <FocusTimer />
      </div>

      {/* COMPACT TODAY LESSONS LIST */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">
            {language === 'TR' ? 'BUGÜNÜN DERSLERİ' : 'TODAY\'S LESSONS'}
          </h3>
          <button onClick={() => setActiveTab('weekly')} className="text-[10px] text-indigo-400 hover:underline flex items-center gap-0.5 font-bold cursor-pointer">
            {language === 'TR' ? 'Tümünü Gör' : 'View All'} <ChevronRight size={12} />
          </button>
        </div>

        {/* Detect today */}
        {(() => {
          let todayNum = new Date().getDay();
          if (todayNum === 0) todayNum = 7;
          const todayLessons = lessons.filter(l => l.day === todayNum).sort((a,b) => a.startTime.localeCompare(b.startTime));

          if (todayLessons.length === 0) {
            return (
              <div className="p-4 bg-slate-800/30 border border-slate-800 rounded-xl text-center text-xs text-slate-500">
                {t.dashboard.noLessonsToday}
              </div>
            );
          }

          return (
            <div className="flex flex-col gap-1.5">
              {todayLessons.map((lesson) => (
                <div key={lesson.id} className="bg-slate-850 border border-slate-800 p-2.5 rounded-xl flex items-center gap-3">
                  <div className={`w-2.5 h-10 rounded-full bg-${lesson.color}-500 shrink-0`}></div>
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-white truncate">{lesson.name}</h4>
                    <p className="text-[9px] text-slate-400 font-mono mt-0.5 truncate">
                      {lesson.classroom} • {lesson.teacher}
                    </p>
                  </div>

                  <div className="text-right shrink-0 text-slate-300 font-mono text-xs font-bold bg-slate-800/80 px-2 py-1 rounded-lg">
                    {lesson.startTime} - {lesson.endTime}
                  </div>
                </div>
              ))}
            </div>
          );
        })()}
      </div>

      {/* QUICK ADD HOMEWORK MODAL OVERLAY */}
      {quickAddHw && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 select-none">
          <div className="w-full max-w-xs bg-slate-800 rounded-2xl p-4 border border-slate-700 shadow-2xl">
            <h3 className="text-sm font-bold text-white mb-3">{language === 'TR' ? 'Hızlı Ödev Ekle' : 'Quick Add Homework'}</h3>
            
            <form onSubmit={handleQuickAdd} className="flex flex-col gap-3">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">{t.homeworks.title}</label>
                <input 
                  id="inp_quick_hw_title"
                  type="text"
                  required
                  placeholder={t.homeworks.titlePlaceholder}
                  value={quickAddTitle}
                  onChange={(e) => setQuickAddTitle(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1">{t.homeworks.dueDate}</label>
                <input 
                  id="inp_quick_hw_date"
                  type="datetime-local"
                  required
                  value={quickAddDate}
                  onChange={(e) => setQuickAddDate(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div className="flex gap-2 text-xs mt-2">
                <button 
                  type="button" 
                  onClick={() => setQuickAddHw(false)}
                  className="flex-1 px-3 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg font-bold text-slate-300 cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button 
                  id="btn_quick_hw_submit"
                  type="submit" 
                  className="flex-1 px-3 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg font-bold text-white cursor-pointer"
                >
                  {t.common.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Simulated Notifications Log Drawer Overlay */}
      <AnimatePresence>
        {notifOpen && (
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="absolute inset-y-0 right-0 w-4/5 bg-slate-900 border-l border-slate-800 z-50 flex flex-col shadow-2xl"
          >
            {/* Drawer Header */}
            <div className="p-4 border-b border-slate-850 flex justify-between items-center bg-slate-950/50 select-none">
              <span className="text-xs font-black text-white flex items-center gap-1.5 uppercase font-mono">
                <Bell size={14} /> {language === 'TR' ? 'BİLDİRİM MERKEZİ' : 'NOTIFICATION CENTER'}
              </span>
              <button 
                onClick={() => setNotifOpen(false)}
                className="p-1 px-2.5 text-[10px] font-bold rounded-lg bg-slate-850 border border-slate-800 text-slate-300 hover:text-white cursor-pointer"
              >
                {t.common.close}
              </button>
            </div>

            {/* List of simulated system notifications triggers logs */}
            <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2.5">
              {notifications.length === 0 ? (
                <div className="text-center p-8 text-xs text-slate-500 select-none leading-relaxed">
                  {language === 'TR' 
                    ? 'Kayıtlı bildirim bulunmuyor. Zamanlayıcı tetikleyicileri bekleniyor...'
                    : 'System notification queue empty. Pending deadline hooks...'}
                </div>
              ) : (
                notifications.map((notif) => (
                  <div key={notif.id} className="p-3 bg-slate-850 border border-slate-800 rounded-xl relative pr-7">
                    <button 
                      onClick={() => clearNotification(notif.id)}
                      className="absolute top-2.5 right-2.5 text-slate-500 hover:text-slate-300 cursor-pointer"
                    >
                      <XIcon size={12} />
                    </button>

                    <div className="flex items-center gap-1.5 select-none">
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        notif.type === 'success' ? 'bg-emerald-500' : notif.type === 'alert' ? 'bg-rose-500' : 'bg-blue-500'
                      }`}></span>
                      <span className="text-[9px] text-slate-400 font-mono font-bold">{notif.time}</span>
                    </div>

                    <h4 className="text-xs font-bold text-white mt-1.5 leading-tight">{notif.title}</h4>
                    <p className="text-[10px] text-slate-400 mt-1 leading-normal">{notif.body}</p>
                  </div>
                ))
              )}
            </div>

            {/* Simulated test-all trigger helpers */}
            <div className="p-3 bg-slate-950/70 border-t border-slate-850 text-center select-none">
              <p className="text-[9px] text-slate-505 text-slate-500 leading-normal mb-1.5 font-mono uppercase">
                {language === 'TR' ? 'GELİŞTİRİCİ SİMÜLASYONU' : 'DEVELOPER SIMULATION'}
              </p>
              <button 
                id="btn_trigger_mock_alert"
                onClick={() => {
                  addHomework({
                    title: language === 'TR' ? "Simüle Ödev Teslimi" : "Simulated Homework Proofing",
                    lessonName: language === 'TR' ? "Örnek Ders" : "Sample Class",
                    dueDate: getISOStringOffset(1) 
                  });
                  setNotifOpen(false);
                }}
                className="w-full py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 text-[10px] font-bold rounded-lg border border-indigo-500/20 cursor-pointer transition-all"
              >
                {language === 'TR' ? '1 Saat Kalan Görev Simüle Et' : 'Simulate 1-Hour Remaining Task'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ONBOARDING TOUR MODAL */}
      <AnimatePresence>
        {isNewUserForOnboarding && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-950/95 backdrop-blur-md flex flex-col justify-center p-6 z-50 overflow-y-auto no-scrollbar select-none"
          >
            <div className="w-full max-w-sm mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl relative">
              
              {/* Skip button in upper top corner */}
              <button 
                onClick={() => setIsNewUserForOnboarding(false)}
                className="absolute top-4 right-4 text-[10px] font-mono font-bold text-slate-500 hover:text-slate-350 bg-slate-950/40 px-2 py-1 rounded border border-slate-805 transition-colors uppercase cursor-pointer"
              >
                {language === 'TR' ? 'Kılavuzu Geç ✕' : 'Skip Tour ✕'}
              </button>

              <div className="flex flex-col items-center text-center mt-3">
                {/* Onboarding icon */}
                <div className={`text-4xl p-4 rounded-full border mb-4 mt-2 ${onboardingSteps[currentStep].color}`}>
                  {onboardingSteps[currentStep].icon}
                </div>

                <div className="flex gap-1.5 justify-center mb-1">
                  {onboardingSteps.map((_, idx) => (
                    <div 
                      key={idx} 
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        idx === currentStep ? 'w-4 bg-indigo-500' : 'w-1.5 bg-slate-800'
                      }`}
                    ></div>
                  ))}
                </div>
                
                <span className="text-[10px] font-bold font-mono text-indigo-400 tracking-widest uppercase mb-1">
                  {language === 'TR' ? `Adım ${currentStep + 1} / ${onboardingSteps.length}` : `Step ${currentStep + 1} / ${onboardingSteps.length}`}
                </span>
                
                <h3 className="text-white text-base font-black tracking-tight leading-tight mb-2.5">
                  {onboardingSteps[currentStep].title}
                </h3>
                
                <p className="text-slate-400 text-xs min-h-[5rem] leading-relaxed max-w-[270px]">
                  {onboardingSteps[currentStep].desc}
                </p>
              </div>

              {/* Step controls */}
              <div className="flex gap-2.5 mt-5">
                {currentStep > 0 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentStep(prev => prev - 1)}
                    className="flex-1 py-2 px-4 bg-slate-800 hover:bg-slate-750 border border-slate-705 rounded-xl text-xs font-bold text-slate-300 cursor-pointer active:scale-97 transition-all"
                  >
                    {language === 'TR' ? 'Önceki' : 'Previous'}
                  </button>
                ) : (
                  <div className="flex-1"></div>
                )}

                {currentStep < onboardingSteps.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentStep(prev => prev + 1)}
                    className="flex-1 py-2 px-4 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-bold text-white cursor-pointer active:scale-97 transition-all flex items-center justify-center gap-1.5"
                  >
                    {language === 'TR' ? 'Sonraki' : 'Next'}
                    <ArrowRight size={13} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsNewUserForOnboarding(false)}
                    className="flex-1 py-2 px-4 bg-emerald-600 hover:bg-emerald-500 rounded-xl text-xs font-bold text-white cursor-pointer active:scale-97 transition-all flex items-center justify-center gap-1.5"
                  >
                    {language === 'TR' ? 'Hadi Başlayalım! 🚀' : 'Let\'s Begin! 🚀'}
                  </button>
                )}
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

const XIcon: React.FC<{ size?: number; className?: string }> = ({ size = 14, className }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);
