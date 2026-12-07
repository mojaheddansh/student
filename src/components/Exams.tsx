/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useStudentData } from '../lib/StudentDataContext';
import { translations } from '../lib/translations';
import { Plus, Trash2, Calendar, MapPin, Award, BookOpen, Clock, X } from 'lucide-react';

export const Exams: React.FC = () => {
  const { exams, addExam, deleteExam, language } = useStudentData();
  const t = translations[language];

  const [formOpen, setFormOpen] = useState(false);

  // Form states
  const [lessonName, setLessonName] = useState('');
  const [examDate, setExamDate] = useState('');
  const [location, setLocation] = useState('');
  const [topics, setTopics] = useState('');

  const isUrgent = (dateStr: string) => {
    const target = new Date(dateStr);
    const now = new Date();
    const diffMs = target.getTime() - now.getTime();
    if (diffMs < 0) return false;
    return diffMs / (1000 * 60 * 60) < 24;
  };

  const getRemainingTimeText = (dateStr: string) => {
    const target = new Date(dateStr);
    const now = new Date();
    const diffMs = target.getTime() - now.getTime();
    if (diffMs < 0) return language === 'TR' ? "Sınav Başladı/Geçti" : "Exam started / passed";
    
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

  const sortedExams = [...exams].sort((a,b) => {
    const urgentA = isUrgent(a.examDate);
    const urgentB = isUrgent(b.examDate);
    if (urgentA && !urgentB) return -1;
    if (!urgentA && urgentB) return 1;
    return new Date(a.examDate).getTime() - new Date(b.examDate).getTime();
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lessonName || !examDate) return;

    await addExam({
      lessonName,
      examDate,
      location: location || (language === 'TR' ? 'Derslik' : 'Classroom'),
      topics
    });

    setFormOpen(false);
    setLessonName('');
    setExamDate('');
    setLocation('');
    setTopics('');
  };

  return (
    <div className="flex-1 flex flex-col p-4 bg-slate-900 overflow-y-auto no-scrollbar relative min-h-full">
      
      {/* Header */}
      <div className="flex justify-between items-center mt-3 mb-4 select-none">
        <div>
          <h2 className="text-white text-lg font-black tracking-tight uppercase leading-none">{t.exams.header}</h2>
          <span className="text-[10px] text-slate-400 font-mono tracking-wider">
            {language === 'TR' ? 'AKADEMİK SINAVLAR VE NOTLAR' : 'ACADEMIC EXAMS & NOTES'}
          </span>
        </div>
        
        <button 
          id="btn_add_exam"
          onClick={() => setFormOpen(true)}
          className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-3 py-2 rounded-xl transition-all cursor-pointer shadow-md active:scale-95"
        >
          <Plus size={14} /> {t.exams.addBtn}
        </button>
      </div>

      {/* Sınavlar Listeleri */}
      <div className="flex-1 flex flex-col gap-3 pb-20">
        {sortedExams.length === 0 ? (
          <div className="p-8 text-center bg-slate-800/30 border border-dashed border-slate-850 rounded-2xl text-slate-500 my-auto flex flex-col items-center justify-center select-none">
            <Award className="text-slate-600 mb-2" size={32} />
            <p className="text-xs font-bold text-slate-300">{t.exams.noExams}</p>
            <p className="text-[10px] text-slate-500 mt-1">
              {language === 'TR' ? 'Zinde kalın! Yeni bir sınav olduğunda buraya kaydedin.' : 'Stay ready! Add a new exam as soon as it is announced.'}
            </p>
          </div>
        ) : (
          sortedExams.map((exam) => {
            const remains24 = isUrgent(exam.examDate);
            const countdownText = getRemainingTimeText(exam.examDate);

            return (
              <div 
                id={`exam_item_${exam.id}`}
                key={exam.id}
                className={`bg-slate-850 border rounded-2xl p-3.5 flex flex-col gap-2.5 transition-all relative overflow-hidden ${
                  remains24 ? 'border-red-500/30' : 'border-slate-800'
                }`}
              >
                {/* Red alerting glow line left side if <24h remaining */}
                {remains24 && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500 animate-pulse"></div>
                )}

                <div className="flex justify-between items-start pl-1">
                  <div>
                    <span className="text-[9px] text-amber-400 font-bold uppercase tracking-widest bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full select-none">
                      {language === 'TR' ? 'Akademik Sınav' : 'Academic Exam'}
                    </span>
                    <h4 className="text-sm font-black text-white mt-1.5 leading-tight">{exam.lessonName}</h4>
                  </div>
                  
                  <button 
                    id={`btn_delete_exam_${exam.id}`}
                    onClick={() => deleteExam(exam.id)}
                    className="p-1 rounded bg-slate-800 hover:bg-red-950/40 text-slate-500 hover:text-red-400 transition-colors cursor-pointer"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>

                {/* Sınav Konuları Detayı */}
                {exam.topics && (
                  <div className="text-[10px] text-slate-300 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-[9px] font-mono text-slate-500 uppercase block mb-0.5 select-none font-bold">
                      {language === 'TR' ? 'Sınav Yapısı ve Konuları:' : 'Exam Structure & Topics:'}
                    </span>
                    {exam.topics}
                  </div>
                )}

                {/* Sınav Meta Bilgileri */}
                <div className="flex justify-between items-center pl-1 text-[9px] text-slate-400 font-mono border-t border-slate-800/40 pt-2 flex-wrap gap-2">
                  <span className="flex items-center gap-1 select-none">
                    <MapPin size={11} className="text-slate-500" />
                    {language === 'TR' ? 'Salon:' : 'Location:'} {exam.location || (language === 'TR' ? 'Bilinmiyor' : 'Unknown')}
                  </span>

                  <span className="flex items-center gap-1 select-none">
                    <Calendar size={11} />
                    {new Date(exam.examDate).toLocaleDateString(language === 'TR' ? 'tr-TR' : 'en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </span>

                  <span className={`flex items-center gap-0.5 font-bold ${remains24 ? 'text-red-400 animate-pulse' : 'text-slate-300'}`}>
                    <Clock size={11} className={remains24 ? 'animate-spin' : ''} />
                    {countdownText}
                  </span>
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* EXAM ADD MODAL OVERLAY */}
      {formOpen && (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 select-none">
          <div className="w-full max-w-sm bg-slate-800 rounded-3xl p-5 border border-slate-700 shadow-2xl">
            
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-black text-white uppercase">{language === 'TR' ? 'Yeni Sınav Programı Girdisi' : 'Academic Exam Register'}</h3>
              <button 
                onClick={() => setFormOpen(false)}
                className="p-1.5 rounded-xl bg-slate-700 text-slate-400 hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3 text-xs text-slate-300">
              
              <div>
                <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">{t.exams.lessonName}</label>
                <input 
                  id="inp_exam_lesson"
                  type="text"
                  required
                  placeholder={t.exams.lessonPlaceholder}
                  value={lessonName}
                  onChange={(e) => setLessonName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider font-mono">{t.exams.examDate}</label>
                  <input 
                    id="inp_exam_date"
                    type="datetime-local"
                    required
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">{t.exams.location}</label>
                  <input 
                    id="inp_exam_location"
                    type="text"
                    placeholder={t.exams.locationPlaceholder}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">{t.exams.topics}</label>
                <textarea 
                  id="inp_exam_topics"
                  placeholder={t.exams.topicsPlaceholder}
                  value={topics}
                  onChange={(e) => setTopics(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none h-20 resize-none"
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
                  id="btn_exam_submit"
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
