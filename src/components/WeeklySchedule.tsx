/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useStudentData } from '../lib/StudentDataContext';
import { translations } from '../lib/translations';
import { Lesson } from '../types';
import { Plus, Trash2, Calendar, User, BookOpen, MapPin, Check, X, ShieldAlert } from 'lucide-react';
import { AIScheduleImporter } from './AIScheduleImporter';

const COLORS = [
  { name: 'Default', value: 'indigo' },
  { name: 'Vibrant', value: 'rose' },
  { name: 'Natural', value: 'emerald' },
  { name: 'Warm', value: 'amber' },
  { name: 'Mystic', value: 'purple' },
  { name: 'Cloud', value: 'sky' },
  { name: 'Teal', value: 'teal' },
  { name: 'Orange', value: 'orange' }
];

export const WeeklySchedule: React.FC = () => {
  const { lessons, addLesson, updateLesson, deleteLesson, clearAllLessons, language } = useStudentData();
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const t = translations[language];

  const DAYS = language === 'TR' ? [
    { id: 1, label: 'Pazartesi', code: 'Pzt' },
    { id: 2, label: 'Salı', code: 'Sal' },
    { id: 3, label: 'Çarşamba', code: 'Çar' },
    { id: 4, label: 'Perşembe', code: 'Per' },
    { id: 5, label: 'Cuma', code: 'Cum' },
    { id: 6, label: 'Cumartesi', code: 'Cmt' },
    { id: 7, label: 'Pazar', code: 'Paz' }
  ] : [
    { id: 1, label: 'Monday', code: 'Mon' },
    { id: 2, label: 'Tuesday', code: 'Tue' },
    { id: 3, label: 'Wednesday', code: 'Wed' },
    { id: 4, label: 'Thursday', code: 'Thu' },
    { id: 5, label: 'Friday', code: 'Fri' },
    { id: 6, label: 'Saturday', code: 'Sat' },
    { id: 7, label: 'Sunday', code: 'Sun' }
  ];

  const [selectedDay, setSelectedDay] = useState<number>(1); 

  // Modal / Form state
  const [formOpen, setFormOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [teacher, setTeacher] = useState('');
  const [classroom, setClassroom] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('09:40');
  const [color, setColor] = useState('indigo');

  // Filter lessons for the selected day
  const dailyLessons = lessons
    .filter(l => l.day === selectedDay)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const handleOpenAdd = () => {
    setEditingLesson(null);
    setName('');
    setTeacher('');
    setClassroom('');
    setStartTime('09:00');
    setEndTime('09:40');
    setColor('indigo');
    setFormOpen(true);
  };

  const handleOpenEdit = (lesson: Lesson) => {
    setEditingLesson(lesson);
    setName(lesson.name);
    setTeacher(lesson.teacher);
    setClassroom(lesson.classroom);
    setStartTime(lesson.startTime);
    setEndTime(lesson.endTime);
    setColor(lesson.color);
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !startTime || !endTime) return;

    if (editingLesson) {
      await updateLesson({
        ...editingLesson,
        name,
        teacher,
        classroom,
        startTime,
        endTime,
        color,
        day: selectedDay
      });
    } else {
      await addLesson({
        name,
        teacher,
        classroom,
        startTime,
        endTime,
        color,
        day: selectedDay
      });
    }

    setFormOpen(false);
  };

  return (
    <div className="flex-1 flex flex-col p-4 bg-slate-900 overflow-y-auto no-scrollbar relative min-h-full">
      
       {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mt-3 mb-4 select-none">
        <div>
          <h2 className="text-white text-lg font-black tracking-tight uppercase leading-none">{t.weekly.header}</h2>
          <span className="text-[10px] text-slate-400 font-mono tracking-wider">
            {language === 'TR' ? 'HAFTALIK AKADEMİK PLANLAYICI' : 'WEEKLY ACADEMIC PLANNER'}
          </span>
        </div>
        
        <div className="flex items-center gap-1.5 w-full sm:w-auto flex-wrap sm:flex-nowrap">
          <AIScheduleImporter />
          <button 
            id="btn_add_lesson"
            onClick={handleOpenAdd}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1 bg-indigo-650 hover:bg-indigo-600 text-white font-bold text-xs px-3.5 py-2.5 rounded-2xl transition-all cursor-pointer active:scale-95 shadow-md border border-indigo-550 border-indigo-500/20"
          >
            <Plus size={14} /> {t.weekly.addLesson}
          </button>
          
          {lessons.length > 0 && (
            <button 
              id="btn_clear_semester_lessons"
              onClick={() => setConfirmClearOpen(true)}
              className="flex items-center justify-center bg-red-950/40 hover:bg-red-900/50 border border-red-900/40 text-red-450 font-bold text-xs px-3 py-2.5 rounded-2xl transition-all cursor-pointer active:scale-95 shadow-md"
              title={language === 'TR' ? "Hepsini Sil / Dönem Bitti" : "Delete All / Semester Finished"}
            >
              <Trash2 size={13} className="mr-1" />
              {language === 'TR' ? "Dönemi Bitir" : "Clear Sem."}
            </button>
          )}
        </div>
      </div>

      {/* 7 Days Bento Horizontal Selector */}
      <div className="flex gap-1.5 overflow-x-auto pb-3 sticky top-0 bg-slate-900 z-10 no-scrollbar pr-1.5 select-none">
        {DAYS.map((day) => {
          const count = lessons.filter(l => l.day === day.id).length;
          const isSelected = selectedDay === day.id;

          return (
            <button
               id={`day_tab_${day.id}`}
              key={day.id}
              onClick={() => setSelectedDay(day.id)}
              className={`flex flex-col items-center justify-center min-w-[50px] aspect-[4/5] py-2 rounded-xl border transition-all cursor-pointer ${
                isSelected 
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-md transform scale-105' 
                  : 'bg-slate-800/60 text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
            >
              <span className="text-[10px] font-mono leading-none tracking-wide">{day.code}</span>
              <span className="text-xs font-black mt-1 leading-none">{day.id}</span>
              {count > 0 && (
                <span className={`w-1.5 h-1.5 rounded-full mt-1.5 ${isSelected ? 'bg-white' : 'bg-slate-500'}`}></span>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Day Large Text Banner */}
      <h3 className="text-xs font-extrabold text-indigo-400 uppercase tracking-widest font-mono mb-3 mt-1 select-none">
        {DAYS.find(d => d.id === selectedDay)?.label} {language === 'TR' ? 'Dersleri' : 'Classes'}
      </h3>

      {/* Lessons List for Day */}
      <div className="flex-1 flex flex-col gap-3">
        {dailyLessons.length === 0 ? (
          <div className="p-8 text-center bg-slate-800/30 border border-dashed border-slate-850 rounded-2xl text-slate-500 my-auto flex flex-col items-center justify-center select-none">
            <Calendar className="text-slate-600 mb-2" size={32} />
            <p className="text-xs font-bold text-slate-300">{t.weekly.noLessons}</p>
            <p className="text-[10px] text-slate-500 mt-1">
              {language === 'TR' ? 'Günü boş geçmeyin, sağ üstten yeni ders ekleyebilirsiniz.' : 'Classes schedulers are clean. Click add above to record curriculum.'}
            </p>
          </div>
        ) : (
          <div className="grid gap-2.5 pb-20">
            {dailyLessons.map((lesson) => {
              let colorClasses = "bg-indigo-500/10 border-indigo-500/20 text-indigo-300";
              const c = lesson.color;
              if (c === 'rose') colorClasses = "bg-rose-500/10 border-rose-500/20 text-rose-300";
              else if (c === 'emerald') colorClasses = "bg-emerald-500/10 border-emerald-500/20 text-emerald-300";
              else if (c === 'amber') colorClasses = "bg-amber-500/10 border-amber-500/20 text-amber-300";
              else if (c === 'purple') colorClasses = "bg-purple-500/10 border-purple-500/20 text-purple-300";
              else if (c === 'sky') colorClasses = "bg-sky-500/10 border-sky-500/20 text-sky-300";
              else if (c === 'teal') colorClasses = "bg-teal-500/10 border-teal-500/20 text-teal-300";
              else if (c === 'orange') colorClasses = "bg-orange-500/10 border-orange-500/20 text-orange-300";

              return (
                <div 
                  id={`lesson_item_${lesson.id}`}
                  key={lesson.id} 
                  className={`border rounded-2xl p-3 flex flex-col justify-between items-start relative overflow-hidden bg-slate-850/50  ${colorClasses}`}
                >
                  <div className="flex-1 min-w-0 pr-6">
                    <div className="flex items-center gap-1.5 flex-wrap select-none">
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider bg-slate-900 border`}>
                        {lesson.startTime} - {lesson.endTime}
                      </span>
                      {lesson.classroom && (
                        <span className="text-[9px] bg-slate-900/40 text-slate-300 px-1.5 py-0.5 rounded flex items-center gap-1">
                          <MapPin size={9} /> {lesson.classroom}
                        </span>
                      )}
                    </div>
                    
                    <h4 className="text-sm font-black text-white mt-1.5 leading-tight truncate">{lesson.name}</h4>
                    
                    <div className="flex items-center gap-2 mt-1.5 text-[10px] text-slate-400">
                      <span className="flex items-center gap-0.5"><User size={11} /> {lesson.teacher || (language === 'TR' ? 'Girilmedi' : 'Unknown')}</span>
                      <span>•</span>
                      <span className="flex items-center gap-0.5"><BookOpen size={11} /> {language === 'TR' ? 'Sınıf' : 'Class'} {lesson.classroom || '-'}</span>
                    </div>
                  </div>

                  {/* Actions (Edit / Delete) */}
                  <div className="flex gap-1.5 mt-3.5 w-full shrink-0 border-t border-slate-800/80 pt-2 justify-end">
                    <button 
                      id={`btn_edit_lesson_${lesson.id}`}
                      onClick={() => handleOpenEdit(lesson)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button 
                      id={`btn_delete_lesson_${lesson.id}`}
                      onClick={() => deleteLesson(lesson.id)}
                      className="p-1.5 rounded-lg bg-red-900/30 hover:bg-red-900/55 text-red-300 transition-colors cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* FULL RECORD SUBMISSION FORM */}
      {formOpen && (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 select-none">
          <div className="w-full max-w-sm bg-slate-800 rounded-3xl p-5 border border-slate-700 shadow-2xl overflow-y-auto no-scrollbar max-h-[90%]">
            
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-black text-white uppercase">
                {editingLesson ? (language === 'TR' ? 'Dersi Güncelle' : 'Update Class') : (language === 'TR' ? 'Yeni Ders Ekle' : 'Add Class')}
              </h3>
              <button 
                onClick={() => setFormOpen(false)}
                className="p-1.5 rounded-xl bg-slate-700 text-slate-400 hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 text-xs text-slate-300">
              
              <div>
                <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">{t.weekly.lessonName}</label>
                <input 
                  id="inp_lesson_name"
                  type="text"
                  required
                  placeholder={t.weekly.lessonNamePlaceholder}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">{t.weekly.teacher}</label>
                  <input 
                    id="inp_lesson_teacher"
                    type="text"
                    placeholder={t.weekly.teacherPlaceholder}
                    value={teacher}
                    onChange={(e) => setTeacher(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">{t.weekly.classroom}</label>
                  <input 
                    id="inp_lesson_classroom"
                    type="text"
                    placeholder={t.weekly.classroomPlaceholder}
                    value={classroom}
                    onChange={(e) => setClassroom(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">{t.weekly.startTime}</label>
                  <input 
                    id="inp_lesson_start"
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">{t.weekly.endTime}</label>
                  <input 
                    id="inp_lesson_end"
                    type="time"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              {/* Day info reminder */}
              <div className="py-1.5 px-3 bg-indigo-500/10 rounded-xl text-[10px] text-indigo-300 flex items-center gap-1.5">
                <ShieldAlert size={12} />
                <span>
                  {language === 'TR' ? (
                    <>Bu ders <strong>{DAYS.find(d => d.id === selectedDay)?.label}</strong> gününe eklenecektir.</>
                  ) : (
                    <>This class will be registered for <strong>{DAYS.find(d => d.id === selectedDay)?.label}</strong>.</>
                  )}
                </span>
              </div>

              {/* Color picker */}
              <div>
                <label className="text-[10px] text-slate-400 block mb-1.5 font-bold uppercase tracking-wider">{t.weekly.color}</label>
                <div className="flex flex-wrap gap-2">
                  {COLORS.map((col) => {
                    const isSelected = color === col.value;
                    let dotBg = "bg-indigo-500";
                    if (col.value === 'rose') dotBg = "bg-rose-500";
                    else if (col.value === 'emerald') dotBg = "bg-emerald-500";
                    else if (col.value === 'amber') dotBg = "bg-amber-500";
                    else if (col.value === 'purple') dotBg = "bg-purple-500";
                    else if (col.value === 'sky') dotBg = "bg-sky-500";
                    else if (col.value === 'teal') dotBg = "bg-teal-500";
                    else if (col.value === 'orange') dotBg = "bg-orange-500";

                    return (
                      <button
                        type="button"
                        key={col.value}
                        onClick={() => setColor(col.value)}
                        className={`w-6 h-6 rounded-full border-2 ${dotBg} flex items-center justify-center transition-all cursor-pointer ${
                          isSelected ? 'scale-115 border-white' : 'border-transparent'
                        }`}
                      >
                        {isSelected && <Check size={11} className="text-white bg-slate-950/40 rounded-full" />}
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
                  id="btn_lesson_submit"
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

      {/* Confirmation modal for wiping curriculum */}
      {confirmClearOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-50 select-none">
          <div className="w-full max-w-xs bg-slate-900 border border-slate-800 rounded-[2.5rem] p-6 shadow-2xl text-center flex flex-col items-center space-y-4">
            
            <div className="w-12 h-12 bg-red-500/10 text-red-505 rounded-full flex items-center justify-center animate-bounce">
              <ShieldAlert size={22} className="text-red-500" />
            </div>

            <div className="space-y-1.5">
              <h4 className="text-white text-md font-black tracking-tight uppercase leading-none">
                {language === 'TR' ? "Emin misiniz?" : "Are you sure?"}
              </h4>
              <p className="text-[10.5px] text-zinc-400 leading-relaxed font-sans">
                {language === 'TR' 
                  ? "Dönem bitti mi? Bu işlem haftalık ders programınızdaki TÜM dersleri silecektir ve geri alınamaz."
                  : "Has the semester ended? This will permanently delete ALL weekly schedule lessons. This action is irreversible."
                }
              </p>
            </div>

            <div className="w-full flex gap-3 text-xs pt-1">
              <button
                onClick={() => setConfirmClearOpen(false)}
                className="flex-1 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold p-3 rounded-2xl cursor-pointer"
              >
                {t.common.cancel || (language === 'TR' ? "İptal" : "Cancel")}
              </button>
              <button
                onClick={async () => {
                  try {
                    await clearAllLessons();
                  } finally {
                    setConfirmClearOpen(false);
                  }
                }}
                className="flex-1 bg-red-650 hover:bg-red-600 text-white font-black p-3 rounded-2xl cursor-pointer active:scale-95 shadow-lg shadow-red-950/50"
              >
                {language === 'TR' ? "Evet, Sil" : "Yes, Wipe"}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
