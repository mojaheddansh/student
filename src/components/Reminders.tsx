/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useStudentData } from '../lib/StudentDataContext';
import { translations } from '../lib/translations';
import { Reminder } from '../types';
import { Plus, Trash2, Calendar, Clock, RotateCw, Check, X, Bookmark } from 'lucide-react';

export const Reminders: React.FC = () => {
  const { reminders, addReminder, updateReminder, deleteReminder, language } = useStudentData();
  const t = translations[language];

  const [formOpen, setFormOpen] = useState(false);

  // Form fields
  const [title, setTitle] = useState('');
  const [remindDate, setRemindDate] = useState('');
  const [recurrence, setRecurrence] = useState<'once' | 'daily' | 'weekly'>('once');

  const isUrgent = (dateStr: string) => {
    const target = new Date(dateStr);
    const now = new Date();
    const diffMs = target.getTime() - now.getTime();
    if (diffMs < 0) return false;
    return diffMs / (1000 * 60 * 60) < 24;
  };

  const sortedReminders = [...reminders].sort((a,b) => {
    if (a.completed && !b.completed) return 1;
    if (!a.completed && b.completed) return -1;
    
    const urgentA = isUrgent(a.remindDate);
    const urgentB = isUrgent(b.remindDate);
    if (urgentA && !urgentB) return -1;
    if (!urgentA && urgentB) return 1;

    return new Date(a.remindDate).getTime() - new Date(b.remindDate).getTime();
  });

  const getRemainingTimeText = (dateStr: string) => {
    const target = new Date(dateStr);
    const now = new Date();
    const diffMs = target.getTime() - now.getTime();
    if (diffMs < 0) return language === 'TR' ? "Gerçekleşti / Süresi Geçti" : "Passed / Occurred";
    
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours < 1) {
      return language === 'TR' ? `${diffMins} dakika kaldı` : `${diffMins} mins left`;
    } else if (diffHours < 24) {
      return language === 'TR' ? `${diffHours} saat kaldı` : `${diffHours} hours left`;
    } else {
      const days = Math.floor(diffHours / 24);
      return language === 'TR' ? `${days} gün kaldı` : `${days} days left`;
    }
  };

  const handleToggle = async (rem: Reminder) => {
    await updateReminder({
      ...rem,
      completed: !rem.completed
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !remindDate) return;

    await addReminder({
      title,
      remindDate,
      recurrence
    });

    setFormOpen(false);
    setTitle('');
    setRemindDate('');
    setRecurrence('once');
  };

  return (
    <div className="flex-1 flex flex-col p-4 bg-slate-900 overflow-y-auto no-scrollbar relative min-h-full">
      
      {/* Header */}
      <div className="flex justify-between items-center mt-3 mb-4 select-none">
        <div>
          <h2 className="text-white text-lg font-black tracking-tight uppercase leading-none">{t.reminders.header}</h2>
          <span className="text-[10px] text-slate-400 font-mono tracking-wider">
            {language === 'TR' ? 'OKUL DIŞI ENTEGRE RİTÜEL VE GÖREVLER' : 'OFF-SCHOOL RITUALS & ALERTS'}
          </span>
        </div>
        
        <button 
          id="btn_add_reminder"
          onClick={() => setFormOpen(true)}
          className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-3 py-2 rounded-xl transition-all cursor-pointer shadow-md active:scale-95"
        >
          <Plus size={14} /> {t.reminders.addBtn}
        </button>
      </div>

      {/* List */}
      <div className="flex-1 flex flex-col gap-2.5 pb-20">
        {sortedReminders.length === 0 ? (
          <div className="p-8 text-center bg-slate-800/30 border border-dashed border-slate-850 rounded-2xl text-slate-500 my-auto flex flex-col items-center justify-center select-none">
            <Bookmark className="text-slate-600 mb-2" size={32} />
            <p className="text-xs font-bold text-slate-300">{t.reminders.noReminders}</p>
            <p className="text-[10px] text-slate-500 mt-1">
              {language === 'TR' ? 'Günde en az 30 sayfa kitap okumayı veya spor yapmayı unutmayın!' : 'Remember to maintain active streaks, sports routines, or reading habits daily!'}
            </p>
          </div>
        ) : (
          sortedReminders.map((rem) => {
            const remains24 = !rem.completed && isUrgent(rem.remindDate);
            const countdownText = getRemainingTimeText(rem.remindDate);

            let recLabelText = t.reminders.recurrenceOptions.once;
            if (rem.recurrence === 'daily') recLabelText = t.reminders.recurrenceOptions.daily;
            if (rem.recurrence === 'weekly') recLabelText = t.reminders.recurrenceOptions.weekly;

            return (
              <div 
                id={`reminder_item_${rem.id}`}
                key={rem.id}
                className={`bg-slate-850 border rounded-2xl p-3 flex flex-col gap-2 transition-all relative overflow-hidden ${
                  rem.completed 
                    ? 'border-slate-800/50 opacity-60' 
                    : remains24 
                    ? 'border-rose-500/30' 
                    : 'border-slate-800'
                }`}
              >
                {/* Red alert glow line */}
                {!rem.completed && remains24 && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500 animate-pulse"></div>
                )}

                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-3 pl-1">
                    {/* Circle tick checkbox */}
                    <button 
                      id={`btn_toggle_rem_${rem.id}`}
                      onClick={() => handleToggle(rem)}
                      className={`mt-0.5 rounded-full p-0.5 transition-all text-white border cursor-pointer ${
                        rem.completed 
                          ? 'bg-emerald-600 border-emerald-500' 
                          : remains24 
                          ? 'bg-red-500/10 border-red-500/40 text-red-400 hover:bg-red-500/20' 
                          : 'bg-slate-900 border-slate-700 hover:border-slate-600 text-indigo-400'
                      }`}
                    >
                      {rem.completed ? (
                        <Check size={12} className="stroke-[3]" />
                      ) : (
                        <div className="w-3 h-3 rounded-full"></div>
                      )}
                    </button>

                    <div>
                      <h4 className={`text-xs font-black text-white leading-snug ${rem.completed ? 'line-through text-slate-500' : ''}`}>
                        {rem.title}
                      </h4>
                      
                      <div className="flex items-center gap-2.5 text-[10px] text-slate-400 mt-1 font-mono select-none">
                        <span className="flex items-center gap-0.5">
                          <RotateCw size={11} className="text-indigo-400" />
                          {language === 'TR' ? 'Yineleme' : 'Interval'}: {recLabelText}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button 
                    id={`btn_delete_rem_${rem.id}`}
                    onClick={() => deleteReminder(rem.id)}
                    className="p-1 rounded bg-slate-800 hover:bg-red-950/40 text-slate-500 hover:text-red-400 transition-colors self-start shrink-0 cursor-pointer"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>

                {/* Info timers footer */}
                <div className="flex items-center justify-between pl-8 text-[9px] text-slate-500 font-mono border-t border-slate-800/40 pt-2 mt-1 select-none">
                  <span className="flex items-center gap-1">
                    <Calendar size={11} />
                    {new Date(rem.remindDate).toLocaleDateString(language === 'TR' ? 'tr-TR' : 'en-US', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
                  </span>

                  {!rem.completed && (
                    <span className={`flex items-center gap-0.5 font-bold ${remains24 ? 'text-red-400 animate-pulse' : 'text-slate-400'}`}>
                      <Clock size={11} className={remains24 ? 'animate-spin' : ''} />
                      {countdownText}
                    </span>
                  )}
                  {rem.completed && (
                    <span className="text-emerald-400 font-bold flex items-center gap-0.5">
                      <Check size={11} /> {language === 'TR' ? 'TAMAMLANDI' : 'COMPLETED'}
                    </span>
                  )}
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* REMINDER ADD FORM OVERLAY */}
      {formOpen && (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 select-none">
          <div className="w-full max-w-sm bg-slate-800 rounded-3xl p-5 border border-slate-700 shadow-2xl">
            
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-black text-white uppercase">{language === 'TR' ? 'Yeni Hatırlatıcı Kur' : 'Schedule New Reminder'}</h3>
              <button 
                onClick={() => setFormOpen(false)}
                className="p-1.5 rounded-xl bg-slate-700 text-slate-400 hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 text-xs text-slate-300">
              
              <div>
                <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">{t.reminders.title}</label>
                <input 
                  id="inp_rem_title"
                  type="text"
                  required
                  placeholder={t.reminders.titlePlaceholder}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider font-mono">{t.reminders.remindDate}</label>
                <input 
                  id="inp_rem_date"
                  type="datetime-local"
                  required
                  value={remindDate}
                  onChange={(e) => setRemindDate(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1.5 font-bold uppercase tracking-wider">{t.reminders.recurrence}</label>
                <div className="grid grid-cols-3 gap-1.5 font-sans">
                  {(['once', 'daily', 'weekly'] as const).map((r) => {
                    let label = t.reminders.recurrenceOptions.once;
                    if (r === 'daily') label = t.reminders.recurrenceOptions.daily;
                    if (r === 'weekly') label = t.reminders.recurrenceOptions.weekly;
                    const isSelected = recurrence === r;

                    return (
                      <button
                        type="button"
                        key={r}
                        onClick={() => setRecurrence(r)}
                        className={`py-2 rounded-xl text-center font-bold tracking-wide transition-all border cursor-pointer ${
                          isSelected 
                            ? 'bg-indigo-600 border-indigo-500 text-white shadow-sm' 
                            : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2.5 text-xs mt-3">
                <button 
                  type="button" 
                  onClick={() => setFormOpen(false)}
                  className="flex-1 px-4 py-3 bg-slate-700 hover:bg-slate-600 rounded-xl font-bold text-slate-300 cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button 
                  id="btn_rem_submit"
                  type="submit" 
                  className="flex-1 px-4 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold text-white shadow-lg cursor-pointer active:scale-95"
                >
                  {t.common.save}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
