/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useStudentData } from '../lib/StudentDataContext';
import { ChevronLeft, ChevronRight, Calendar as CalIcon, BookOpen, Clock, AlertTriangle, ShieldCheck } from 'lucide-react';

const MONTHS_TR = [
  "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
  "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
];

const WEEKDAYS_TR = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

export const CalendarView: React.FC = () => {
  const { lessons, homeworks, exams, reminders } = useStudentData();
  
  // Initialize with current local time (May 2026 from metadata)
  const [currentDate, setCurrentDate] = useState<Date>(new Date(2026, 4, 19)); // May is 4 (0-indexed)
  const [selectedDay, setSelectedDay] = useState<number>(19); // Default 19

  // Get Info about month
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  // Day of week for first day of month (JS: 0 for Sunday, 1 for Monday, ..., 6 for Saturday)
  let firstDayIndex = new Date(year, month, 1).getDay();
  // Translate to our model (0 for Pazartesi, ..., 6 for Pazar)
  firstDayIndex = firstDayIndex === 0 ? 6 : firstDayIndex - 1;

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
    setSelectedDay(1);
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    setSelectedDay(1);
  };

  // ----------------------------------------------------
  // DATA FILTERING FOR CALENDAR DAY EVENTS
  // ----------------------------------------------------
  const getDayEvents = (dayNum: number) => {
    const list: any[] = [];
    const dateObj = new Date(year, month, dayNum);
    
    // ISO string matching helper
    const isSameDate = (isoStr: string) => {
      const d = new Date(isoStr);
      return d.getFullYear() === year && d.getMonth() === month && d.getDate() === dayNum;
    };

    // 1. Lessons: Weekly recurring schedule
    // JS getDay has Sunday=0, Monday=1, ... Translate to 1-7 (Pazartesi-Pazar)
    let dayOfWeek = dateObj.getDay();
    if (dayOfWeek === 0) dayOfWeek = 7;
    const dayLessons = lessons.filter(l => l.day === dayOfWeek);
    dayLessons.forEach(l => {
      list.push({
        id: l.id,
        title: l.name,
        sub: `${l.classroom} • ${l.teacher}`,
        time: `${l.startTime} - ${l.endTime}`,
        type: 'Ders',
        dotColor: 'bg-indigo-500'
      });
    });

    // 2. Homeworks Due on this day
    const dayHws = homeworks.filter(hw => isSameDate(hw.dueDate));
    dayHws.forEach(hw => {
      list.push({
        id: hw.id,
        title: hw.title,
        sub: hw.completed ? 'Ödev Tamamlandı 🎉' : 'Ödev Teslim Zamanı 📝',
        time: new Date(hw.dueDate).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        type: 'Ödev',
        dotColor: 'bg-emerald-500',
        completed: hw.completed
      });
    });

    // 3. Exams Scheduled on this day
    const dayExams = exams.filter(ex => isSameDate(ex.examDate));
    dayExams.forEach(ex => {
      list.push({
        id: ex.id,
        title: `${ex.lessonName} Sınavı ✍️`,
        sub: `Salon: ${ex.location || 'Derslik'}`,
        time: new Date(ex.examDate).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        type: 'Sınav',
        dotColor: 'bg-amber-500'
      });
    });

    // 4. Reminders set on this day
    const dayRems = reminders.filter(rem => isSameDate(rem.remindDate));
    dayRems.forEach(rem => {
      list.push({
        id: rem.id,
        title: rem.title,
        sub: rem.recurrence === 'once' ? 'Hatırlatıcı ⏰' : 'Tekrarlı Hatırlatıcı 🔄',
        time: new Date(rem.remindDate).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        type: 'Hatırlatıcı',
        dotColor: 'bg-rose-500',
        completed: rem.completed
      });
    });

    return list;
  };

  const selectedDayEvents = getDayEvents(selectedDay);

  // Generate calendar squares grid
  const squares: React.ReactNode[] = [];
  
  // Pushes empty padding squares for starting weekday offset
  for (let i = 0; i < firstDayIndex; i++) {
    squares.push(<div key={`empty-${i}`} className="aspect-square opacity-0"></div>);
  }

  // Push actual month dates
  for (let d = 1; d <= daysInMonth; d++) {
    const isToday = d === selectedDay;
    const events = getDayEvents(d);
    
    // Sort visual dots by types
    const hasLesson = events.some(e => e.type === 'Ders');
    const hasHw = events.some(e => e.type === 'Ödev' && !e.completed);
    const hasExam = events.some(e => e.type === 'Sınav');
    const hasReminder = events.some(e => e.type === 'Hatırlatıcı' && !e.completed);

    squares.push(
      <button
        id={`calendar_day_${d}`}
        key={`day-${d}`}
        onClick={() => setSelectedDay(d)}
        className={`aspect-square rounded-xl border flex flex-col justify-between p-1.5 transition-all text-left relative cursor-pointer ${
          isToday 
            ? 'bg-indigo-600 border-indigo-400 text-white shadow-md' 
            : 'bg-slate-800/40 border-slate-800 hover:border-slate-700 text-slate-350'
        }`}
      >
        <span className="text-[11px] font-black font-mono leading-none">{d}</span>
        
        {/* Indicators dot bar bottom */}
        <div className="flex gap-0.5 mt-auto self-center select-none">
          {hasExam && <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>}
          {hasHw && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>}
          {hasLesson && <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>}
          {hasReminder && <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>}
        </div>
      </button>
    );
  }

  return (
    <div className="flex-1 flex flex-col p-4 bg-slate-900 overflow-y-auto no-scrollbar relative min-h-full">
      
      {/* Page Header */}
      <div className="flex justify-between items-center mt-3 mb-4">
        <div>
          <h2 className="text-white text-lg font-black tracking-tight uppercase leading-none">Takvim Görünümü</h2>
          <span className="text-[10px] text-slate-400 font-mono tracking-wider">GENEL AKADEMİK TAKVİM VE KAYITLAR</span>
        </div>
      </div>

      {/* Month selectors HUD */}
      <div className="flex justify-between items-center bg-slate-800 border border-slate-700/80 px-3.5 py-2.5 rounded-2xl mb-4 shadow-sm select-none">
        <button 
          id="btn_prev_month"
          onClick={handlePrevMonth}
          className="p-1 px-1.5 rounded-lg bg-slate-900 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
        >
          <ChevronLeft size={16} />
        </button>
        
        <span className="text-xs font-black text-white uppercase tracking-wider font-mono">
          {MONTHS_TR[month]} {year}
        </span>

        <button 
          id="btn_next_month"
          onClick={handleNextMonth}
          className="p-1 px-1.5 rounded-lg bg-slate-900 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Weekday columns labels */}
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono mb-1.5 select-none">
        {WEEKDAYS_TR.map(day => (
          <div key={day}>{day}</div>
        ))}
      </div>

      {/* Monthly grid squares container */}
      <div className="grid grid-cols-7 gap-1 bg-slate-850/30 border border-slate-800/40 p-1.5 rounded-2xl mb-4.5">
        {squares}
      </div>

      {/* Events scheduled on Selected day */}
      <h3 className="text-xs font-extrabold text-indigo-400 uppercase tracking-widest font-mono mb-2 pb-0.5 border-b border-slate-800/80">
        {selectedDay} {MONTHS_TR[month]} Etkinlikleri
      </h3>

      <div className="flex-1 flex flex-col gap-2 pb-20">
        {selectedDayEvents.length === 0 ? (
          <div className="p-5 text-center bg-slate-800/20 border border-dashed border-slate-850 rounded-xl text-slate-500 text-[11px] py-6 select-none flex flex-col items-center">
            <CalIcon size={20} className="text-slate-600 mb-1" />
            Bugün için girilmiş herhangi bir ders, sınav veya görev yok.
          </div>
        ) : (
          selectedDayEvents.map((ev, index) => (
            <div key={`${ev.type}-${index}`} className="bg-slate-850 border border-slate-800 p-2.5 rounded-xl flex items-center gap-3">
              <div className={`w-1.5 h-10 rounded-full ${ev.dotColor} shrink-0`}></div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[8px] font-bold bg-slate-900 border text-slate-400 px-1 py-0.2 rounded uppercase font-mono tracking-wide">
                    {ev.type}
                  </span>
                  {ev.completed && (
                    <span className="text-[8px] bg-emerald-500/10 text-emerald-400 px-1 py-0.2 rounded flex items-center gap-0.5 font-bold">
                      BİTTİ
                    </span>
                  )}
                </div>
                
                <h4 className={`text-xs font-black text-white mt-1 leading-tight truncate ${ev.completed ? 'line-through text-slate-500' : ''}`}>
                  {ev.title}
                </h4>
                <p className="text-[10px] text-slate-450 truncate mt-0.5">{ev.sub}</p>
              </div>

              <div className="text-right shrink-0">
                <span className="text-[10px] font-bold text-slate-300 font-mono bg-slate-800 px-2 py-1 rounded-lg">
                  {ev.time}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
};
