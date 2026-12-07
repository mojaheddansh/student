/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { useStudentData } from '../lib/StudentDataContext';
import { 
  Upload, FileText, Image as ImageIcon, Loader2, CheckSquare, 
  Square, Check, AlertCircle, Sparkles, X, Trash2, Calendar, Search, Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ParsedLesson {
  name: string;
  teacher: string;
  classroom: string;
  day: number; // 1-7
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  academicYear?: string;
}

const DICT = {
  TR: {
    btnTitle: "Yapay Zeka ile Program Yükle ✨",
    modalHeader: "Yapay Zeka ile Program Yükle",
    modalSubtitle: "DERS PROGRAMI FOTOĞRAFI VEYA PDF DOSYASI YÜKLEYİN",
    dragText: "Ders programı görselini (PNG/JPG) veya PDF dosyasını buraya sürükleyin ya da",
    browseText: "Dosya Seçin",
    selectedFile: "Secilen Belge:",
    analyzeBtn: "Yapay Zeka ile Çözümlemeyi Başlat",
    analyzing: "Yapay Zeka Çözümlemesi Yapılıyor...",
    analyzeSuccess: "Ders programı yapay zeka tarafından başarıyla çözümlendi!",
    importBtn: "Seçili Dersleri Haftalık Programa Ekle",
    dayNames: ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"],
    importSuccess: "Seçtiğiniz tüm dersler haftalık ders programınıza başarıyla işlendi! 🎉",
    selectAll: "Görünür Olanların Tümünü Seç",
    deselectAll: "Görünen Seçimleri Kaldır",
    noClassesFound: "Ders programında işlenebilecek ders bulunamadı. Lütfen daha net bir ders programı tablosu veya PDF dosyası yükleyin.",
    classroom: "Sınıf / Derslik:",
    teacher: "Öğretmen:",
    searchPlaceholder: "Ders adına veya öğretmene göre ara...",
    gradeFilterLabel: "Akademik Sınıf / Dönem Filtresi:",
    allGradesOption: "Tüm Sınıflar & Dönemler",
    academicYearLabel: "Grup / Sınıf:",
    steps: [
      "Sistem yüklediğiniz belgeyi hazırlıyor...",
      "Görsel pikselleri Gemini Multi-Modal Vision modeline aktarılıyor...",
      "Tablodaki satırlar, sütunlar ve günler taranıyor...",
      "Ders saatleri, saat dilimleri ve derslik numaraları ilişkilendiriliyor...",
      "Sürpriz! Ders programındaki farklı akademik sınıflar (1. Sınıf, 2. Sınıf vb.) ayrıştırılıyor...",
      "Çözümleme verisi akıllı JSON formatına dönüştürülüyor..."
    ]
  },
  EN: {
    btnTitle: "Import with AI ✨",
    modalHeader: "AI Timetable Importer",
    modalSubtitle: "UPLOAD TIMETABLE PHOTO, SCREENSHOT OR PDF",
    dragText: "Drag & drop your timetable image (PNG/JPG) or PDF here, or",
    browseText: "Browse Files",
    selectedFile: "Selected Document:",
    analyzeBtn: "Start AI Magic Scan",
    analyzing: "AI Timetable Intelligence is Scanning...",
    analyzeSuccess: "Your curriculum timetable has been analyzed successfully!",
    importBtn: "Add Checked Courses to My Schedule",
    dayNames: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    importSuccess: "Target courses successfully registered inside your weekly program planner! 🎉",
    selectAll: "Select All Visible",
    deselectAll: "Deselect All Visible",
    noClassesFound: "No distinct classes could be retrieved. Try loading a high-resolution screenshot containing clean grid dividers.",
    classroom: "Room/Class:",
    teacher: "Instructor:",
    searchPlaceholder: "Search by course title or teacher name...",
    gradeFilterLabel: "Filter by Academic Level / Grade:",
    allGradesOption: "All Years & Grades",
    academicYearLabel: "Grade Level:",
    steps: [
      "Reading file source payload dynamically...",
      "Sending document frames to Gemini Vision neural network...",
      "Detecting schedule grids, days, and time headers...",
      "Extracting course names, lecture hours, and classroom rooms...",
      "Classifying multiple academic levels (1st Year, 2nd Year, etc.)...",
      "Formulating structured curriculum JSON outputs..."
    ]
  }
};

export const AIScheduleImporter: React.FC = () => {
  const { addLesson, language } = useStudentData();
  const [isOpen, setIsOpen] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loadingStep, setLoadingStep] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [parsedClasses, setParsedClasses] = useState<ParsedLesson[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  
  // Filtering and Searching States
  const [selectedGradeFilter, setSelectedGradeFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Memoized translation mapping to guarantee stable dependencies inside useEffect hooks
  const strings = React.useMemo(() => language === 'TR' ? DICT.TR : DICT.EN, [language]);

  // Percentage loader ticker logic
  useEffect(() => {
    let progressInterval: NodeJS.Timeout;
    let stepInterval: NodeJS.Timeout;
    
    if (loading) {
      setProgress(3);
      setLoadingStep(strings.steps[0]);
      
      // Dynamic simulated percentage algorithm
      progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev < 30) {
            return prev + Math.floor(Math.random() * 8) + 3; // Fast early boost
          } else if (prev < 70) {
            return prev + Math.floor(Math.random() * 4) + 1; // Standard processing speed
          } else if (prev < 90) {
            return prev + Math.floor(Math.random() * 2) + 0.5; // Fine-grained analytical scanning
          } else if (prev < 98) {
            return prev + 0.3; // Hold close to completion to wait on real server resolution
          }
          return prev;
        });
      }, 150);

      // Rotate text tips to engage the student
      let stepIndex = 1;
      stepInterval = setInterval(() => {
        setLoadingStep(strings.steps[stepIndex % strings.steps.length]);
        stepIndex++;
      }, 2500);

    } else {
      setProgress(0);
    }

    return () => {
      clearInterval(progressInterval);
      clearInterval(stepInterval);
    };
  }, [loading, strings.steps]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = reader.result as string;
        const actualBase64 = base64String.split(',')[1];
        resolve(actualBase64);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setParsedClasses([]);
    setSelectedGradeFilter('ALL');
    setSearchQuery('');

    try {
      const base64Data = await convertToBase64(file);
      const res = await fetch('/api/parse-timetable', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          base64Data,
          mimeType: file.type || 'image/png'
        })
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "An error occurred during scanning. Make sure the file is readable.");
      }

      const lessonsList: ParsedLesson[] = data.lessons || [];
      setParsedClasses(lessonsList);
      setProgress(100); // Complete on success
      
      // Auto-select all extracted classes initially
      setSelectedIndices(lessonsList.map((_, i) => i));

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to parse timetable. Check your API key.");
    } finally {
      // Small pause so user sees 100% success progress state
      setTimeout(() => {
        setLoading(false);
      }, 400);
    }
  };

  // Extract all distinct academic year classifications
  const detectedGrades = Array.from(
    new Set(
      parsedClasses
        .map(item => item.academicYear?.trim())
        .filter((val): val is string => !!val)
    )
  );

  // Filter lessons based on active searches & selected grade category
  const filteredClasses = parsedClasses.map((item, originalIndex) => ({
    ...item,
    originalIndex
  })).filter(item => {
    // 1. Grade check
    if (selectedGradeFilter !== 'ALL') {
      if (item.academicYear?.trim() !== selectedGradeFilter) return false;
    }
    // 2. Search query check
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      const matchName = item.name.toLowerCase().includes(query);
      const matchTeacher = item.teacher?.toLowerCase().includes(query);
      const matchRoom = item.classroom?.toLowerCase().includes(query);
      return matchName || matchTeacher || matchRoom;
    }
    return true;
  });

  const toggleSelect = (originalIndex: number) => {
    if (selectedIndices.includes(originalIndex)) {
      setSelectedIndices(selectedIndices.filter(i => i !== originalIndex));
    } else {
      setSelectedIndices([...selectedIndices, originalIndex]);
    }
  };

  // Toggle visible items in current filter state
  const isAllVisibleSelected = filteredClasses.every(item => selectedIndices.includes(item.originalIndex));
  const toggleVisible = () => {
    const visibleOriginalIndices = filteredClasses.map(item => item.originalIndex);
    if (isAllVisibleSelected) {
      // Remove visible indices
      setSelectedIndices(selectedIndices.filter(idx => !visibleOriginalIndices.includes(idx)));
    } else {
      // Add missing visible indices
      const union = Array.from(new Set([...selectedIndices, ...visibleOriginalIndices]));
      setSelectedIndices(union);
    }
  };

  const handleImport = async () => {
    if (selectedIndices.length === 0) return;
    
    // Smooth vibrant colors
    const colors = ['indigo', 'rose', 'emerald', 'amber', 'purple', 'sky', 'teal', 'orange'];
    
    for (const index of selectedIndices) {
      const item = parsedClasses[index];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      
      await addLesson({
        name: item.name,
        teacher: item.teacher || '',
        classroom: item.classroom || '',
        day: item.day || 1,
        startTime: item.startTime,
        endTime: item.endTime,
        color: randomColor
      });
    }

    // Success reset and feedback
    setParsedClasses([]);
    setSelectedIndices([]);
    setFile(null);
    alert(strings.importSuccess);
    setIsOpen(false);
  };

  return (
    <div className="select-none">
      
      {/* Importer Trigger Pill */}
      <button 
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold text-xs px-3.5 py-2.5 rounded-2xl transition-all cursor-pointer active:scale-95 shadow-lg shadow-indigo-600/10 border border-indigo-500/20"
      >
        <Sparkles size={13} className="text-amber-300 animate-pulse animate-duration-1000" />
        {strings.btnTitle}
      </button>

      {/* Main Screen Dialogue popup */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto no-scrollbar">
            <motion.div 
              initial={{ scale: 0.93, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.93, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-[30px] p-5 shadow-2xl overflow-hidden max-h-[92%] flex flex-col"
            >
              
              {/* Header Details */}
              <div className="flex justify-between items-center pb-3 border-b border-slate-850">
                <div>
                  <h3 className="text-white text-md font-black tracking-tight uppercase leading-none flex items-center gap-1.5">
                    <Sparkles size={16} className="text-amber-400" /> {strings.modalHeader}
                  </h3>
                  <span className="text-[9px] text-zinc-400 font-mono tracking-widest uppercase mt-1 block">
                    {strings.modalSubtitle}
                  </span>
                </div>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Scroll Container */}
              <div className="flex-1 overflow-y-auto no-scrollbar py-4 space-y-4">
                
                {parsedClasses.length === 0 && !loading && (
                  <div className="space-y-4">
                    {/* Drag Drop Area */}
                    <div 
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-3xl p-7 text-center group cursor-pointer transition-all ${
                        dragActive ? 'border-indigo-500 bg-indigo-500/5' : 'border-slate-800 bg-slate-950/25 hover:border-slate-700'
                      }`}
                    >
                      <input 
                        ref={fileInputRef}
                        type="file"
                        accept="image/*,application/pdf"
                        onChange={handleChange}
                        className="hidden"
                      />
                      
                      <div className="relative mb-3 flex justify-center">
                        <div className="p-3.5 bg-slate-850 hover:bg-slate-800 rounded-2xl text-indigo-400 group-hover:scale-105 transition-transform">
                          <Upload size={24} />
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 font-bold leading-relaxed max-w-[280px] mx-auto">
                        {strings.dragText} <span className="text-indigo-400 underline font-extrabold">{strings.browseText}</span>
                      </p>
                      
                      <p className="text-[10px] text-slate-500 block mt-2">
                        PNG, JPG, PDF (Up to 15MB)
                      </p>
                    </div>

                    {/* Meta information tags */}
                    {file && (
                      <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-850 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {file.type.includes('pdf') ? (
                            <FileText size={20} className="text-red-400" />
                          ) : (
                            <ImageIcon size={20} className="text-emerald-400" />
                          )}
                          <div className="max-w-[180px]">
                            <p className="text-[9px] text-zinc-500 font-mono uppercase">{strings.selectedFile}</p>
                            <p className="text-[#eee] text-xs font-black truncate">{file.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                          </div>
                        </div>

                        <button 
                          onClick={() => setFile(null)}
                          className="p-1.5 rounded-lg bg-red-950/10 hover:bg-red-950/30 text-red-400 text-xs transition-all cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    )}

                    {/* Analyze Action trigger */}
                    {file && (
                      <button 
                        onClick={handleAnalyze}
                        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs p-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg active:scale-98"
                      >
                        <Sparkles size={14} className="text-amber-200" />
                        {strings.analyzeBtn}
                      </button>
                    )}
                  </div>
                )}

                {/* Interactive percentage loading dashboard */}
                {loading && (
                  <div className="py-10 flex flex-col items-center justify-center text-center space-y-6">
                    
                    {/* Circle meter or horizontal thick progress bar */}
                    <div className="w-full space-y-2 max-w-sm px-4">
                      <div className="flex justify-between items-center text-xs font-mono font-bold">
                        <span className="text-indigo-400 uppercase tracking-widest">{strings.analyzing}</span>
                        <span className="text-amber-400 text-sm font-black">{Math.floor(progress)}%</span>
                      </div>
                      
                      {/* Outer track */}
                      <div className="w-full h-3.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5 relative">
                        {/* Shimmer inner progress */}
                        <motion.div 
                          className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-600 rounded-full relative"
                          style={{ width: `${progress}%` }}
                          layoutId="progressbar"
                          transition={{ type: "spring", stiffness: 80, damping: 15 }}
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" style={{ backgroundSize: '200% auto' }}></div>
                        </motion.div>
                      </div>
                    </div>

                    <div className="space-y-1 px-6">
                      <Loader2 size={24} className="text-indigo-400 animate-spin mx-auto opacity-75" />
                      <p className="text-[11px] text-[#eee] font-bold font-mono tracking-wide max-w-sm">
                        {loadingStep}
                      </p>
                      <p className="text-[9.5px] text-zinc-500 font-mono">
                        {progress > 85 ? "Refining grid cell bounds..." : "Gemini is sorting through rows..."}
                      </p>
                    </div>

                  </div>
                )}

                {/* Core Error Banner */}
                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3.5 rounded-2xl flex items-start gap-2.5 text-xs">
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                    <div>
                      <span className="font-extrabold uppercase">SCAN FAILED / HATA OLUŞTU:</span>
                      <p className="text-[10.5px] text-red-350 leading-relaxed mt-1">{error}</p>
                    </div>
                  </div>
                )}

                {/* Succeeded Result View & Selection Matrix */}
                {parsedClasses.length > 0 && !loading && (
                  <div className="space-y-4">
                    
                    {/* Clean Alert */}
                    <div className="bg-emerald-500/5 border border-emerald-500/10 p-3 rounded-2xl flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Check size={16} className="text-emerald-400 shrink-0" />
                        <span className="text-[11px] text-emerald-300 font-bold">{strings.analyzeSuccess}</span>
                      </div>
                      <span className="text-[10px] text-emerald-400 font-raw font-mono font-bold shrink-0">
                        {parsedClasses.length} Items Found
                      </span>
                    </div>

                    {/* Academic level / Grade Choice Grid (Only render if multiple grades detected!) */}
                    {detectedGrades.length > 0 && (
                      <div className="space-y-2 bg-slate-950/50 p-3 rounded-2xl border border-slate-850">
                        <label className="text-[9.5px] font-mono tracking-wider font-extrabold text-indigo-300 uppercase block">
                          {strings.gradeFilterLabel}
                        </label>
                        
                        {/* Selector Choice pills */}
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          <button
                            onClick={() => setSelectedGradeFilter('ALL')}
                            className={`px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
                              selectedGradeFilter === 'ALL'
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-750'
                            }`}
                          >
                            ⭐ {strings.allGradesOption}
                          </button>
                          
                          {detectedGrades.map((gradeVal) => (
                            <button
                              key={gradeVal}
                              onClick={() => setSelectedGradeFilter(gradeVal)}
                              className={`px-3 py-1.5 rounded-xl text-[10px] font-semibold transition-all cursor-pointer ${
                                selectedGradeFilter === gradeVal
                                  ? 'bg-indigo-600 text-white'
                                  : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-755'
                              }`}
                            >
                              📂 {gradeVal}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Integrated Search Tool */}
                    <div className="relative">
                      <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input 
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={strings.searchPlaceholder}
                        className="w-full bg-slate-950/70 border border-slate-850 focus:border-indigo-550 focus:outline-none focus:ring-1 focus:ring-indigo-500 rounded-2xl pl-9 pr-4 py-2 text-xs text-white"
                      />
                    </div>

                    {/* Filtered Controllers */}
                    <div className="flex justify-between items-center text-[10px] px-1 select-none">
                      <button 
                        onClick={toggleVisible}
                        className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-850 text-slate-200 font-bold transition-all cursor-pointer"
                      >
                        {isAllVisibleSelected ? strings.deselectAll : strings.selectAll}
                      </button>
                      
                      <span className="text-zinc-400 font-mono font-bold bg-slate-950/50 py-1 px-2.5 rounded-lg border border-slate-850/50">
                        {selectedIndices.filter(idx => filteredClasses.some(item => item.originalIndex === idx)).length} / {filteredClasses.length} Selected
                      </span>
                    </div>

                    {/* Results Roster */}
                    <div className="space-y-2 max-h-[250px] overflow-y-auto no-scrollbar pr-1">
                      {filteredClasses.length === 0 ? (
                        <div className="text-center py-8 text-slate-500 text-[11px]">
                          {strings.noClassesFound}
                        </div>
                      ) : (
                        filteredClasses.map((item) => {
                          const isSelected = selectedIndices.includes(item.originalIndex);
                          const dayLabel = strings.dayNames[(item.day || 1) - 1];

                          return (
                            <div 
                              key={item.originalIndex}
                              onClick={() => toggleSelect(item.originalIndex)}
                              className={`p-3 rounded-2xl border transition-all cursor-pointer flex gap-3.5 items-center select-none ${
                                isSelected 
                                  ? 'bg-indigo-950/20 border-indigo-700/60 text-[#eee]' 
                                  : 'bg-slate-950/40 border-slate-850 text-slate-400 hover:border-slate-800'
                              }`}
                            >
                              <div className="shrink-0">
                                {isSelected ? (
                                  <CheckSquare size={16} className="text-indigo-500" />
                                ) : (
                                  <Square size={16} className="text-slate-600" />
                                )}
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-[9px] bg-indigo-500/10 text-indigo-300 px-1.5 py-0.5 rounded font-black font-mono">
                                    {dayLabel}
                                  </span>
                                  <span className="text-[9px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded font-bold font-mono">
                                    {item.startTime} - {item.endTime}
                                  </span>
                                  {item.academicYear && (
                                    <span className="text-[8.5px] bg-amber-500/10 text-amber-300 px-1.5 py-0.5 rounded font-semibold font-mono tracking-tight max-w-[120px] truncate">
                                      {item.academicYear}
                                    </span>
                                  )}
                                </div>

                                <h5 className="text-xs font-black text-white leading-tight mt-1 truncate">{item.name}</h5>
                                
                                <div className="flex items-center gap-2 text-[9.5px] mt-1 text-slate-500">
                                  {item.classroom && <span>{strings.classroom} <strong className="text-slate-300 font-medium">{item.classroom}</strong></span>}
                                  {item.classroom && item.teacher && <span>•</span>}
                                  {item.teacher && <span>{strings.teacher} <strong className="text-slate-300 font-medium">{item.teacher}</strong></span>}
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Core Bulk Add Action */}
                    <button 
                      onClick={handleImport}
                      disabled={selectedIndices.length === 0}
                      className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black text-xs p-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg active:scale-98"
                    >
                      <Check size={14} />
                      {strings.importBtn} ({selectedIndices.length})
                    </button>

                  </div>
                )}

              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
