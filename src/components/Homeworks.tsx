/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useStudentData } from '../lib/StudentDataContext';
import { translations } from '../lib/translations';
import { Homework } from '../types';
import { Plus, Trash2, Calendar, Clock, ClipboardList, Check, X } from 'lucide-react';

export const Homeworks: React.FC = () => {
  const { homeworks, addHomework, updateHomework, deleteHomework, language } = useStudentData();
  const t = translations[language];

  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('active');
  const [formOpen, setFormOpen] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [lessonName, setLessonName] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [description, setDescription] = useState('');

  // Sorting: Urgents (<24h) first, then sooner due dates
  const isUrgent = (dateStr: string) => {
    const target = new Date(dateStr);
    const now = new Date();
    const diffMs = target.getTime() - now.getTime();
    if (diffMs < 0) return false;
    return diffMs / (1000 * 60 * 60) < 24;
  };

  const filteredHw = homeworks
    .filter(hw => {
      if (filter === 'active') return !hw.completed;
      if (filter === 'completed') return hw.completed;
      return true;
    })
    .sort((a, b) => {
      if (a.completed && !b.completed) return 1;
      if (!a.completed && b.completed) return -1;
      
      const urgentA = isUrgent(a.dueDate);
      const urgentB = isUrgent(b.dueDate);
      if (urgentA && !urgentB) return -1;
      if (!urgentA && urgentB) return 1;

      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    });

  const getRemainingTimeText = (dateStr: string) => {
    const target = new Date(dateStr);
    const now = new Date();
    const diffMs = target.getTime() - now.getTime();
    if (diffMs < 0) return language === 'TR' ? "Süresi Doldu!" : "Time's up!";
    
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

  const handleToggle = async (hw: Homework) => {
    await updateHomework({
      ...hw,
      completed: !hw.completed
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !dueDate) return;

    await addHomework({
      title,
      lessonName: lessonName || (language === 'TR' ? "Ortak Ders" : "General"),
      dueDate,
      description
    });

    setFormOpen(false);
    setTitle('');
    setLessonName('');
    setDueDate('');
    setDescription('');
  };

  return (
    <div className="flex-1 flex flex-col p-4 bg-slate-900 overflow-y-auto no-scrollbar relative min-h-full">
      
      {/* Header */}
      <div className="flex justify-between items-center mt-3 mb-4 select-none">
        <div>
          <h2 className="text-white text-lg font-black tracking-tight uppercase leading-none">{t.homeworks.header}</h2>
          <span className="text-[10px] text-slate-400 font-mono tracking-wider">
            {language === 'TR' ? 'AKADEMİK ÖDEV VE TESLİM TAKİBİ' : 'ACADEMIC HOMEWORKS & ASSIGNMENTS'}
          </span>
        </div>
        
        <button 
          id="btn_add_homework"
          onClick={() => setFormOpen(true)}
          className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-3 py-2 rounded-xl transition-all cursor-pointer shadow-md active:scale-95"
        >
          <Plus size={14} /> {t.homeworks.addBtn}
        </button>
      </div>

      {/* Segmented Filter Pills */}
      <div className="grid grid-cols-3 bg-slate-800/60 border border-slate-800 p-1 rounded-xl mb-4 text-xs font-bold font-sans select-none">
        <button 
          id="hw_filter_active"
          onClick={() => setFilter('active')}
          className={`py-2 rounded-lg transition-all cursor-pointer text-center ${filter === 'active' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
        >
          {language === 'TR' ? 'Aktif' : 'Active'}
        </button>
        <button 
          id="hw_filter_completed"
          onClick={() => setFilter('completed')}
          className={`py-2 rounded-lg transition-all cursor-pointer text-center ${filter === 'completed' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
        >
          {language === 'TR' ? 'Bitenler' : 'Completed'}
        </button>
        <button 
          id="hw_filter_all"
          onClick={() => setFilter('all')}
          className={`py-2 rounded-lg transition-all cursor-pointer text-center ${filter === 'all' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
        >
          {language === 'TR' ? 'Tümü' : 'All'}
        </button>
      </div>

      {/* Homework Cards List */}
      <div className="flex-1 flex flex-col gap-3 pb-20">
        {filteredHw.length === 0 ? (
          <div className="p-8 text-center bg-slate-800/30 border border-dashed border-slate-850 rounded-2xl text-slate-500 my-auto flex flex-col items-center justify-center select-none">
            <ClipboardList className="text-slate-600 mb-2" size={32} />
            <p className="text-xs font-bold text-slate-300">{t.homeworks.noHomeworks}</p>
            <p className="text-[10px] text-slate-500 mt-1">
              {language === 'TR' ? 'Gereksiz telaş yapmayın, yeni görev atayın!' : 'Stay ahead! Register any pending milestones right here.'}
            </p>
          </div>
        ) : (
          filteredHw.map((hw) => {
            const remains24 = !hw.completed && isUrgent(hw.dueDate);
            const countdownText = getRemainingTimeText(hw.dueDate);

            return (
              <div 
                id={`homework_item_${hw.id}`}
                key={hw.id}
                className={`bg-slate-850 border rounded-2xl p-3 flex flex-col gap-2 transition-all relative overflow-hidden ${
                  hw.completed 
                    ? 'border-slate-800/50 opacity-60' 
                    : remains24 
                    ? 'border-rose-500/30' 
                    : 'border-slate-800'
                }`}
              >
                {/* Red alerting glow line left side if <24h remaining */}
                {!hw.completed && remains24 && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500 animate-pulse"></div>
                )}

                <div className="flex items-start justify-between gap-2 pl-1.5">
                  <div className="flex items-start gap-2.5">
                    {/* Tick Checkbox */}
                    <button 
                      id={`btn_toggle_hw_${hw.id}`}
                      onClick={() => handleToggle(hw)}
                      className={`mt-0.5 rounded p-0.5 transition-all text-white border cursor-pointer ${
                        hw.completed 
                          ? 'bg-emerald-600 border-emerald-500' 
                          : remains24 
                          ? 'bg-red-500/10 border-red-500/40 text-red-400 hover:bg-red-500/20' 
                          : 'bg-slate-900 border-slate-700 hover:border-slate-600 text-indigo-400'
                      }`}
                    >
                      {hw.completed ? (
                        <Check size={12} className="stroke-[3]" />
                      ) : (
                        <div className="w-3 h-3"></div>
                      )}
                    </button>

                    <div>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">
                        {hw.lessonName}
                      </span>
                      <h4 className={`text-xs font-black text-white mt-0.5 leading-tight ${hw.completed ? 'line-through text-slate-500' : ''}`}>
                        {hw.title}
                      </h4>
                    </div>
                  </div>

                  {/* Delete button */}
                  <button 
                    id={`btn_delete_hw_${hw.id}`}
                    onClick={() => deleteHomework(hw.id)}
                    className="p-1 rounded bg-slate-800 hover:bg-red-950/40 text-slate-500 hover:text-red-400 transition-colors self-start cursor-pointer"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>

                {/* Card footer description and alarm offsets */}
                {hw.description && (
                  <p className="text-[10px] text-slate-400 pl-7 leading-relaxed bg-slate-900/40 p-2 rounded-lg border border-slate-800/50">
                    {hw.description}
                  </p>
                )}

                <div className="flex items-center justify-between pl-7 text-[9px] text-slate-500 font-mono pt-1 select-none">
                  <span className="flex items-center gap-1">
                    <Calendar size={11} />
                    {new Date(hw.dueDate).toLocaleDateString(language === 'TR' ? 'tr-TR' : 'en-US', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
                  </span>
                  
                  {!hw.completed && (
                    <span className={`flex items-center gap-0.5 font-bold ${remains24 ? 'text-red-400 animate-pulse' : 'text-slate-400'}`}>
                      <Clock size={11} className={remains24 ? 'animate-spin' : ''} />
                      {remains24 && <span className="mr-0.5 bg-red-600/20 px-1 py-0.2 rounded text-[8px] tracking-wide">{language === 'TR' ? 'ACİL' : 'URGENT'}</span>}
                      {countdownText}
                    </span>
                  )}
                  {hw.completed && (
                    <span className="text-emerald-400 font-extrabold flex items-center gap-0.5">
                      <Check size={11} /> {language === 'TR' ? 'TAMAMLANDI' : 'COMPLETED'}
                    </span>
                  )}
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* HOMEWORK ADD FORM OVERLAY */}
      {formOpen && (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 select-none">
          <div className="w-full max-w-sm bg-slate-800 rounded-3xl p-5 border border-slate-700 shadow-2xl">
            
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-black text-white uppercase">{language === 'TR' ? 'Yeni Ödev Ekle' : 'Add Homework Task'}</h3>
              <button 
                onClick={() => setFormOpen(false)}
                className="p-1.5 rounded-xl bg-slate-700 text-slate-400 hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3 text-xs text-slate-300">
              
              <div>
                <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">{t.homeworks.title}</label>
                <input 
                  id="inp_hw_title"
                  type="text"
                  required
                  placeholder={t.homeworks.titlePlaceholder}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">{t.homeworks.lessonName}</label>
                <input 
                  id="inp_hw_lesson"
                  type="text"
                  placeholder={t.homeworks.lessonPlaceholder}
                  value={lessonName}
                  onChange={(e) => setLessonName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider font-mono">{t.homeworks.dueDate}</label>
                <input 
                  id="inp_hw_date"
                  type="datetime-local"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">{t.homeworks.description}</label>
                <textarea 
                  id="inp_hw_desc"
                  placeholder={t.homeworks.descriptionPlaceholder}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none h-16 resize-none"
                />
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
                  id="btn_hw_submit"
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
