/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { useStudentData } from '../lib/StudentDataContext';
import { translations } from '../lib/translations';
import { 
  Play, Pause, RotateCcw, SkipForward, Award, 
  Clock, Plus, Minus, Volume2, VolumeX, Coffee, Sparkles 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type TimerMode = 'study' | 'shortBreak' | 'longBreak';

export const FocusTimer: React.FC = () => {
  const { language, addAppNotification } = useStudentData();
  const t = translations[language].focusTimer;

  // Presets in seconds
  const PRESETS: Record<TimerMode, number> = {
    study: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60,
  };

  const [mode, setMode] = useState<TimerMode>('study');
  const [secondsLeft, setSecondsLeft] = useState<number>(PRESETS.study);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [totalSeconds, setTotalSeconds] = useState<number>(PRESETS.study);

  // Stats stored locally
  const [completedSets, setCompletedSets] = useState<number>(() => {
    const saved = localStorage.getItem('focus_completed_sets');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [totalStudyMin, setTotalStudyMin] = useState<number>(() => {
    const saved = localStorage.getItem('focus_total_minutes');
    return saved ? parseInt(saved, 10) : 0;
  });

  // Audio mute preference
  const [isMuted, setIsMuted] = useState<boolean>(false);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Update seconds when switching modes or if not active
  useEffect(() => {
    if (!isActive) {
      setSecondsLeft(PRESETS[mode]);
      setTotalSeconds(PRESETS[mode]);
    }
  }, [mode]);

  // Handle countdown logic
  useEffect(() => {
    if (isActive) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, mode]);

  // Synthetic beep sound using standard Web Audio API
  const playAlertSound = () => {
    if (isMuted) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      
      const ctx = new AudioCtx();
      
      // Nice dual-tone academic chime
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc1.frequency.setValueAtTime(523.25, ctx.currentTime); // C5 node
      osc2.frequency.setValueAtTime(659.25, ctx.currentTime); // E5 node
      
      osc1.type = 'sine';
      osc2.type = 'sine';

      gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.2);

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc1.start();
      osc2.start();
      
      osc1.stop(ctx.currentTime + 1.2);
      osc2.stop(ctx.currentTime + 1.2);
    } catch (e) {
      console.warn("Could not synth audio browser autoplay restrictions:", e);
    }
  };

  const handleTimerComplete = () => {
    setIsActive(false);
    playAlertSound();

    if (mode === 'study') {
      const minutesFinished = Math.round(totalSeconds / 60);
      const newSets = completedSets + 1;
      const newMinutes = totalStudyMin + minutesFinished;

      setCompletedSets(newSets);
      setTotalStudyMin(newMinutes);
      localStorage.setItem('focus_completed_sets', String(newSets));
      localStorage.setItem('focus_total_minutes', String(newMinutes));

      // Trigger app notifications
      addAppNotification(t.sessionFinishTitle, t.sessionFinishBody, 'success');
      
      // Switch automatically to shortBreak for convenience
      setMode('shortBreak');
    } else {
      // Break mode complete
      addAppNotification(t.breakFinishTitle, t.breakFinishBody, 'info');
      setMode('study');
    }
  };

  // Skip, start/pause, reset
  const togglePlay = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setSecondsLeft(PRESETS[mode]);
    setTotalSeconds(PRESETS[mode]);
  };

  const skipTimer = () => {
    setIsActive(false);
    if (mode === 'study') {
      setMode('shortBreak');
    } else if (mode === 'shortBreak') {
      setMode('longBreak');
    } else {
      setMode('study');
    }
  };

  // Custom adjustments (+/- minutes)
  const adjustTime = (amountSeconds: number) => {
    setSecondsLeft((prev) => {
      const next = Math.max(60, prev + amountSeconds);
      if (!isActive) {
        setTotalSeconds(next);
      }
      return next;
    });
  };

  // Drag slider or manual input changes target duration
  const handleSliderChange = (newMinutes: number) => {
    const secs = Math.max(1, newMinutes) * 60;
    setSecondsLeft(secs);
    if (!isActive) {
      setTotalSeconds(secs);
    }
  };

  // Convert seconds to human readout
  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Calculate Ring properties
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = secondsLeft / totalSeconds;
  const strokeDashoffset = circumference * (1 - progressRatio);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4.5 shadow-xl select-none">
      
      {/* Title Header */}
      <div className="flex justify-between items-center mb-4 border-b border-slate-800/80 pb-3">
        <div>
          <h2 className="text-white text-md font-black tracking-tight uppercase leading-none flex items-center gap-1.5">
            <Clock size={16} className="text-indigo-400 animate-pulse" /> {t.header}
          </h2>
          <span className="text-[9px] text-slate-400 font-mono tracking-widest uppercase mt-1 block">
            {t.subtitle}
          </span>
        </div>
        
        {/* Audio controls */}
        <button 
          onClick={() => setIsMuted(!isMuted)}
          className="p-1 px-2 rounded-lg bg-slate-850 hover:bg-slate-805 text-slate-400 hover:text-slate-200 text-xs flex items-center gap-1 transition-colors cursor-pointer"
        >
          {isMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
          <span className="text-[9px] font-bold uppercase tracking-wider">{isMuted ? 'Muted' : 'Sound'}</span>
        </button>
      </div>

      {/* Mode selectors */}
      <div className="grid grid-cols-3 gap-1.5 bg-slate-950 p-1 rounded-2xl mb-5 border border-slate-850">
        {(['study', 'shortBreak', 'longBreak'] as TimerMode[]).map((m) => {
          const isSelected = mode === m;
          let label = t.studyChoice;
          if (m === 'shortBreak') label = t.shortBreakChoice;
          if (m === 'longBreak') label = m === 'longBreak' && language === 'TR' ? 'Uzun Mola' : 'Long Break';

          return (
            <button
              key={m}
              onClick={() => {
                setMode(m);
                setIsActive(false);
              }}
              className={`py-2 px-1 text-[10px] font-bold uppercase rounded-xl transition-all cursor-pointer ${
                isSelected 
                  ? 'bg-indigo-600 text-white shadow-md scale-101 border border-indigo-500/30' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Circle Countdown visualizer */}
      <div className="flex flex-col items-center justify-center relative my-4">
        
        {/* Animated circle container */}
        <div className="relative w-48 h-48 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90">
            {/* Background ring */}
            <circle
              cx="96"
              cy="96"
              r={radius}
              className="stroke-slate-800"
              strokeWidth="5"
              fill="transparent"
            />
            {/* Active dynamic progress ring */}
            <circle
              cx="96"
              cy="96"
              r={radius}
              className={`transition-all duration-300 ${
                mode === 'study' ? 'stroke-indigo-500 shadow-indigo-500/20' : 'stroke-emerald-450'
              }`}
              strokeWidth="6"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
            />
          </svg>

          {/* Time display content stack */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            
            {/* Mini current preset badge */}
            <span className={`text-[8px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-full mb-1 border ${
              mode === 'study' 
                ? 'bg-indigo-505/10 bg-indigo-500/10 border-indigo-500/20 text-indigo-400' 
                : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
            }`}>
              {mode === 'study' ? t.statusStudying : t.statusResting}
            </span>

            {/* Countdown string text with custom tracker fonts */}
            <span className="text-3xl font-black text-white px-2 tracking-tighter font-mono select-all">
              {formatTime(secondsLeft)}
            </span>

            {/* Manual time adjustment shortcuts inside circle */}
            <div className="flex items-center gap-3.5 mt-2">
              <button 
                onClick={() => adjustTime(-60)}
                className="w-5 h-5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
                title="-1 Min"
              >
                <Minus size={10} strokeWidth={3} />
              </button>
              <span className="text-[9px] text-slate-500 font-bold uppercase font-mono">
                {language === 'TR' ? 'SÜRE' : 'TIME'}
              </span>
              <button 
                onClick={() => adjustTime(60)}
                className="w-5 h-5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
                title="+1 Min"
              >
                <Plus size={10} strokeWidth={3} />
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* Comfort Time Adjustment Settings Board */}
      <div className="bg-slate-950 p-3 rounded-2xl mb-4 border border-slate-850 space-y-3 select-none">
        
        {/* Quick presetting clickers */}
        <div className="flex items-center justify-between text-[9px] font-bold text-slate-400 uppercase tracking-wide">
          <span>{language === 'TR' ? 'Hızlı Dakika Ekle/Çıkar' : 'Quick Add/Sub'}</span>
          <span className="font-mono text-indigo-400">±5, ±10 dk</span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          <button 
            onClick={() => adjustTime(-10 * 60)}
            className="py-1 px-1 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-750 text-[10px] text-red-400 font-bold font-mono transition-colors cursor-pointer border-t"
          >
            -10m
          </button>
          <button 
            onClick={() => adjustTime(-5 * 60)}
            className="py-1 px-1 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-750 text-[10px] text-red-300 font-bold font-mono transition-colors cursor-pointer border-t"
          >
            -5m
          </button>
          <button 
            onClick={() => adjustTime(5 * 60)}
            className="py-1 px-1 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-750 text-[10px] text-emerald-300 font-bold font-mono transition-colors cursor-pointer border-t"
          >
            +5m
          </button>
          <button 
            onClick={() => adjustTime(10 * 60)}
            className="py-1 px-1 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-750 text-[10px] text-emerald-450 font-bold font-mono transition-colors cursor-pointer border-t"
          >
            +10m
          </button>
        </div>

        {/* Range Slider for ultra dragging */}
        <div className="space-y-1.5 pt-1 border-t border-slate-900">
          <div className="flex justify-between items-center text-[9px]">
            <span className="text-slate-400 font-bold uppercase">{language === 'TR' ? 'Hassas Süre Kaydırıcı' : 'Interactive Drag Range'}</span>
            <span className="text-white font-extrabold font-mono text-[10.5px]">
              {Math.max(1, Math.round(secondsLeft / 60))} {t.minutesAbbrev}
            </span>
          </div>
          <input 
            type="range"
            min="1"
            max="120"
            value={Math.max(1, Math.round(secondsLeft / 60))}
            onChange={(e) => handleSliderChange(parseInt(e.target.value, 10))}
            className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-400 focus:outline-none"
          />
        </div>

        {/* Native precise text typed input */}
        <div className="flex items-center justify-between gap-3 pt-1 border-t border-slate-900">
          <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wide">
            {language === 'TR' ? 'Özel Dakika Yaz:' : 'Or Type Minutes Directly:'}
          </label>
          <div className="flex items-center gap-1.5">
            <input 
              type="number"
              min="1"
              max="240"
              placeholder={Math.max(1, Math.round(secondsLeft / 60)).toString()}
              value={Math.round(secondsLeft / 60) || ''}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                if (val > 0 && val <= 240) {
                  handleSliderChange(val);
                }
              }}
              className="w-16 bg-slate-905 bg-slate-900 border border-slate-800 rounded-lg py-1 px-2.5 text-center font-mono text-white text-xs focus:outline-none focus:border-indigo-500"
            />
            <span className="text-[9px] text-slate-500 font-bold">{t.minutesAbbrev}</span>
          </div>
        </div>

      </div>

      {/* Control Actions buttons tray */}
      <div className="flex justify-center items-center gap-2.5 mt-2.5 mb-5">
        <button
          onClick={resetTimer}
          className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer active:scale-95"
          title={t.resetBtn}
        >
          <RotateCcw size={15} />
        </button>

        <button
          onClick={togglePlay}
          className={`px-7 py-3 rounded-xl font-bold text-xs uppercase flex items-center gap-2 transition-all cursor-pointer active:scale-95 shadow-md ${
            isActive 
              ? 'bg-amber-600 hover:bg-amber-500 text-white' 
              : 'bg-indigo-600 hover:bg-indigo-500 text-white'
          }`}
        >
          {isActive ? (
            <>
              <Pause size={14} fill="currentColor" />
              <span>{t.pauseBtn}</span>
            </>
          ) : (
            <>
              <Play size={14} fill="currentColor" />
              <span>{t.startBtn}</span>
            </>
          )}
        </button>

        <button
          onClick={skipTimer}
          className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer active:scale-95"
          title={t.skipBtn}
        >
          <SkipForward size={15} />
        </button>
      </div>

      {/* Daily Student Study analytics board */}
      <div className="grid grid-cols-2 gap-2 bg-slate-950/70 p-3 rounded-2xl border border-slate-850 text-center select-none/none">
        <div className="border-r border-slate-850">
          <div className="flex items-center justify-center gap-1 text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">
            <Award size={11} className="text-amber-400" />
            <span>{t.completedSessions}</span>
          </div>
          <span className="text-sm font-black text-amber-405 text-amber-400 font-mono">
            {completedSets} <span className="text-[10px] text-slate-500 font-normal">sets</span>
          </span>
        </div>

        <div>
          <div className="flex items-center justify-center gap-1 text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">
            <Sparkles size={11} className="text-indigo-400" />
            <span>{t.totalStudyMin}</span>
          </div>
          <span className="text-sm font-black text-white font-mono">
            {totalStudyMin} <span className="text-[10px] text-zinc-500 font-normal">{t.minutesAbbrev}</span>
          </span>
        </div>
      </div>

    </div>
  );
};
