/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { 
  Lesson, Homework, Exam, Reminder, StudentProfile, 
  NotificationSettings, AppNotification 
} from '../types';
import { db, auth, isFirebaseConfigured, handleFirestoreError, OperationType } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { 
  collection, doc, getDoc, setDoc, deleteDoc, getDocs, updateDoc, 
  writeBatch, serverTimestamp, query 
} from 'firebase/firestore';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';


// Helper to generate IDs
const generateId = () => Math.random().toString(36).substring(2, 11);

interface StudentDataContextType {
  lessons: Lesson[];
  homeworks: Homework[];
  exams: Exam[];
  reminders: Reminder[];
  profile: StudentProfile;
  settings: NotificationSettings;
  notifications: AppNotification[];
  isOnline: boolean;
  isFirebaseSynced: boolean;
  firebaseActive: boolean;
  user: any; // Firebase user
  activeTab: string;
  language: 'TR' | 'EN';
  setLanguage: (lang: 'TR' | 'EN') => void;
  isNewUserForOnboarding: boolean;
  setIsNewUserForOnboarding: (val: boolean) => void;
  setActiveTab: (tab: string) => void;
  toggleOnline: () => void;
  triggerManualSync: () => Promise<void>;
  
  // Lessons API
  addLesson: (lesson: Omit<Lesson, 'id' | 'userId' | 'updatedAt'>) => Promise<void>;
  updateLesson: (lesson: Lesson) => Promise<void>;
  deleteLesson: (id: string) => Promise<void>;
  clearAllLessons: () => Promise<void>;
  
  // Homeworks API
  addHomework: (homework: Omit<Homework, 'id' | 'completed' | 'userId' | 'updatedAt'>) => Promise<void>;
  updateHomework: (homework: Homework) => Promise<void>;
  deleteHomework: (id: string) => Promise<void>;
  
  // Exams API
  addExam: (exam: Omit<Exam, 'id' | 'userId' | 'updatedAt'>) => Promise<void>;
  updateExam: (exam: Exam) => Promise<void>;
  deleteExam: (id: string) => Promise<void>;
  
  // Reminders API
  addReminder: (reminder: Omit<Reminder, 'id' | 'completed' | 'userId' | 'updatedAt'>) => Promise<void>;
  updateReminder: (reminder: Reminder) => Promise<void>;
  deleteReminder: (id: string) => Promise<void>;
  
  // Update Profile & Settings
  updateProfile: (profile: StudentProfile) => Promise<void>;
  updateSettings: (settings: NotificationSettings) => Promise<void>;
  
  // Clear lists for demo reset
  resetAllToDefault: () => void;
  clearNotification: (id: string) => void;
  addAppNotification: (title: string, body: string, type?: AppNotification['type']) => void;
}

const StudentDataContext = createContext<StudentDataContextType | undefined>(undefined);

// Initial Mock Profile
const defaultProfile: StudentProfile = {
  name: "Alperen Yılmaz",
  school: "İstanbul Atatürk Fen Lisesi",
  grade: "11-A",
  avatar: "👨‍💻",
  email: "alperen.yilmaz@okul.edu.tr"
};

// Initial Mock Settings
const defaultSettings: NotificationSettings = {
  enable24h: true,
  enable1h: true,
  enableExactTime: true
};

// Helper for relative timestamps based on current local time
const getISOStringOffset = (hoursOffset: number) => {
  const d = new Date();
  d.setHours(d.getHours() + hoursOffset);
  // Round to nearest 5 mins
  const mins = d.getMinutes();
  d.setMinutes(Math.round(mins / 5) * 5);
  d.setSeconds(0);
  d.setMilliseconds(0);
  
  // Format to standard localized YYYY-MM-DDTHH:mm
  const pad = (num: number) => String(num).padStart(2, '0');
  const year = d.getFullYear();
  const month = pad(d.getMonth() + 1);
  const date = pad(d.getDate());
  const hours = pad(d.getHours());
  const minutes = pad(d.getMinutes());
  return `${year}-${month}-${date}T${hours}:${minutes}`;
};

// Return a valid mock lesson
const defaultLessons = (): Lesson[] => [
  { id: 'l1', name: 'İleri Matematik', teacher: 'Dr. Ahmet Öz', classroom: '302-A', day: 1, startTime: '08:40', endTime: '09:30', color: 'indigo', userId: 'local', updatedAt: Date.now() },
  { id: 'l2', name: 'İleri Matematik', teacher: 'Dr. Ahmet Öz', classroom: '302-A', day: 1, startTime: '09:40', endTime: '10:30', color: 'indigo', userId: 'local', updatedAt: Date.now() },
  { id: 'l3', name: 'Fizik Kinetik', teacher: 'Sibel Akman', classroom: 'Fizik Lab', day: 1, startTime: '10:40', endTime: '11:30', color: 'rose', userId: 'local', updatedAt: Date.now() },
  { id: 'l4', name: 'Türk Dili ve Ed.', teacher: 'Murat Aydın', classroom: '102', day: 1, startTime: '13:00', endTime: '13:40', color: 'emerald', userId: 'local', updatedAt: Date.now() },
  { id: 'l5', name: 'Kimya Deneyleri', teacher: 'Prof. Leyla Kaya', classroom: 'Kimya Lab', day: 2, startTime: '09:40', endTime: '10:30', color: 'amber', userId: 'local', updatedAt: Date.now() },
  { id: 'l6', name: 'Yabancı Dil - İngilizce', teacher: 'Sophie Clau', classroom: 'Multi-Medya', day: 2, startTime: '11:40', endTime: '12:30', color: 'purple', userId: 'local', updatedAt: Date.now() },
  { id: 'l7', name: 'Tarih Savaşları', teacher: 'Mehmet Kaplan', classroom: '204', day: 3, startTime: '08:40', endTime: '09:30', color: 'sky', userId: 'local', updatedAt: Date.now() },
  { id: 'l8', name: 'Biyoloji & Genetik', teacher: 'Dr. Bahar Şen', classroom: 'Biyo Lab', day: 4, startTime: '14:00', endTime: '14:50', color: 'teal', userId: 'local', updatedAt: Date.now() },
  { id: 'l9', name: 'Coğrafya & Jeoloji', teacher: 'Caner Bulut', classroom: '104', day: 5, startTime: '10:40', endTime: '11:30', color: 'orange', userId: 'local', updatedAt: Date.now() }
];

// Return valid mock homeworks
const defaultHomeworks = (): Homework[] => [
  { id: 'h1', title: 'Matematik Süreklilik Soruları sf: 124-128', lessonName: 'İleri Matematik', dueDate: getISOStringOffset(3), description: 'Yarım kalan türev ve limit geçiş soruları çözülüp deftere yazılacak.', completed: false, userId: 'local', updatedAt: Date.now() }, // 3 saat kaldı: Son 24 saat içinde (Kırmızı)
  { id: 'h2', title: 'Fizik Kinetik Enerji Laboratuvar Raporu', lessonName: 'Fizik Kinetik', dueDate: getISOStringOffset(18), description: 'Dönme hareketi deney sonuçları Excel tablosu grafik çizimi.', completed: false, userId: 'local', updatedAt: Date.now() }, // 18 saat kaldı: Son 24 saat içinde (Kırmızı)
  { id: 'h3', title: 'İngilizce Kitap Özeti Teslimi', lessonName: 'Yabancı Dil - İngilizce', dueDate: getISOStringOffset(72), description: 'Seçilen fantezi kurgu veya bilim kurgu romanının 3 sayfalık İngilizce analizi.', completed: false, userId: 'local', updatedAt: Date.now() } // 3 gün var (Normal)
];

// Return valid mock exams
const defaultExams = (): Exam[] => [
  { id: 'e1', lessonName: 'İleri Matematik', examDate: getISOStringOffset(5), location: 'Konferans Salonu', topics: 'Limit, Türev Teorisi ve Trigonometri Formülleri', userId: 'local', updatedAt: Date.now() }, // 5 saat kaldı: Son 24 saat içinde (Kırmızı)
  { id: 'e2', lessonName: 'Kimya Deneyleri', examDate: getISOStringOffset(48), location: 'Kimya Laboratuvarı', topics: 'Asit Baz Reaksiyonları, Mol Hesaplama ve Karışımlar Dengesi', userId: 'local', updatedAt: Date.now() } // 2 gün var (Normal)
];

// Return valid mock reminders
const defaultReminders = (): Reminder[] => [
  { id: 'r1', title: 'Okul Projesi için Poster Kartonları ve Akrilik Boya Al', remindDate: getISOStringOffset(1.5), recurrence: 'once', completed: false, userId: 'local', updatedAt: Date.now() }, // 1.5 saat kaldı: Son 24 saat içinde (Kırmızı)
  { id: 'r2', title: 'Nutuk Kitabından En Az 30 Sayfa Oku', remindDate: getISOStringOffset(25), recurrence: 'daily', completed: false, userId: 'local', updatedAt: Date.now() }, // 25 saat kaldı (Normal)
  { id: 'r3', title: 'Haftalık Soru Çözüm Hedeflerini Kontrol Et', remindDate: getISOStringOffset(120), recurrence: 'weekly', completed: false, userId: 'local', updatedAt: Date.now() } // 5 gün kaldı (Normal)
];

export const StudentDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [isFirebaseSynced, setIsFirebaseSynced] = useState<boolean>(true);
  const [user, setUser] = useState<any>(null);
  const [isNewUserForOnboarding, setIsNewUserForOnboarding] = useState<boolean>(false);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [language, setLanguageState] = useState<'TR' | 'EN'>('TR');

  const setLanguage = useCallback((lang: 'TR' | 'EN') => {
    setLanguageState(lang);
    localStorage.setItem('sa_language', lang);
  }, []);
  
  // App states
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [homeworks, setHomeworks] = useState<Homework[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [profile, setProfile] = useState<StudentProfile>(defaultProfile);
  const [settings, setSettings] = useState<NotificationSettings>(defaultSettings);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  // Local sync changes tracker (dirty flags)
  const [dirty, setDirty] = useState<{
    lessons: string[];
    homeworks: string[];
    exams: string[];
    reminders: string[];
    profile: boolean;
    settings: boolean;
  }>({
    lessons: [],
    homeworks: [],
    exams: [],
    reminders: [],
    profile: false,
    settings: false,
  });

  // Track Firebase activation
  const firebaseActive = isFirebaseConfigured;

  // App notification adder
  const addAppNotification = useCallback((title: string, body: string, type: AppNotification['type'] = 'info') => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const newNotif: AppNotification = {
      id: generateId(),
      title,
      body,
      time: timeStr,
      type,
      read: false
    };
    setNotifications(prev => [newNotif, ...prev].slice(0, 30)); // Max 30 notifications
  }, []);

  // Set browser online standard listener but respect our manual override
  useEffect(() => {
    const handleBrowserOnline = () => {
      setIsOnline(true);
    };
    const handleBrowserOffline = () => {
      setIsOnline(false);
    };
    window.addEventListener('online', handleBrowserOnline);
    window.addEventListener('offline', handleBrowserOffline);
    return () => {
      window.removeEventListener('online', handleBrowserOnline);
      window.removeEventListener('offline', handleBrowserOffline);
    };
  }, []);

  // Initialize data from LocalStorage or Load mock if empty
  useEffect(() => {
    try {
      const savedLessons = localStorage.getItem('sa_lessons');
      const savedHw = localStorage.getItem('sa_homeworks');
      const savedExams = localStorage.getItem('sa_exams');
      const savedRem = localStorage.getItem('sa_reminders');
      const savedProf = localStorage.getItem('sa_profile');
      const savedSet = localStorage.getItem('sa_settings');
      const savedNotif = localStorage.getItem('sa_notifications');

      if (savedLessons) setLessons(JSON.parse(savedLessons));
      else setLessons(defaultLessons());

      if (savedHw) setHomeworks(JSON.parse(savedHw));
      else setHomeworks(defaultHomeworks());

      if (savedExams) setExams(JSON.parse(savedExams));
      else setExams(defaultExams());

      if (savedRem) setReminders(JSON.parse(savedRem));
      else setReminders(defaultReminders());

      if (savedProf) setProfile(JSON.parse(savedProf));
      else setProfile(defaultProfile);

      if (savedSet) setSettings(JSON.parse(savedSet));
      else setSettings(defaultSettings);

      const savedLang = localStorage.getItem('sa_language');
      if (savedLang === 'TR' || savedLang === 'EN') {
        setLanguageState(savedLang);
      } else {
        setLanguageState('TR');
      }

      if (savedNotif) setNotifications(JSON.parse(savedNotif));
      else {
        // Initial greetings notification
        const welcomeNotif: AppNotification = {
          id: 'welcome',
          title: "Öğrenci Asistanı'na Hoş Geldiniz! 🎓",
          body: "Haftalık planlarınızı, sınavları ve ödevlerinizi takip ederek başarıya bir adım daha yaklaşın.",
          time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
          type: 'success',
          read: false
        };
        setNotifications([welcomeNotif]);
      }
      setIsInitialized(true);
    } catch (e) {
      console.error("Local storage initialization failed, loading defaults:", e);
      setLessons(defaultLessons());
      setHomeworks(defaultHomeworks());
      setExams(defaultExams());
      setReminders(defaultReminders());
      setProfile(defaultProfile);
      setSettings(defaultSettings);
      setIsInitialized(true);
    }
  }, []);

  // Save changes to localStorage whenever hooks trigger
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('sa_lessons', JSON.stringify(lessons));
    }
  }, [lessons, isInitialized]);
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('sa_homeworks', JSON.stringify(homeworks));
    }
  }, [homeworks, isInitialized]);
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('sa_exams', JSON.stringify(exams));
    }
  }, [exams, isInitialized]);
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('sa_reminders', JSON.stringify(reminders));
    }
  }, [reminders, isInitialized]);
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('sa_profile', JSON.stringify(profile));
    }
  }, [profile, isInitialized]);
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('sa_settings', JSON.stringify(settings));
    }
  }, [settings, isInitialized]);
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('sa_notifications', JSON.stringify(notifications));
    }
  }, [notifications, isInitialized]);

  // Handle Firebaseauth observer if active
  useEffect(() => {
    if (firebaseActive && auth) {
      const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
        if (authUser) {
          setUser(authUser);
          
          try {
            const uid = authUser.uid;
            
            // 1. Fetch profile doc
            const profileRef = doc(db, 'users', uid, 'profile', 'data');
            const profileSnap = await getDoc(profileRef);
            
            // 2. Fetch settings
            const settingsRef = doc(db, 'users', uid, 'settings', 'notifications');
            const settingsSnap = await getDoc(settingsRef);

            // 3. Fetch list collections
            const lessonsSnap = await getDocs(collection(db, 'users', uid, 'lessons'));
            const homeworksSnap = await getDocs(collection(db, 'users', uid, 'homeworks'));
            const examsSnap = await getDocs(collection(db, 'users', uid, 'exams'));
            const remindersSnap = await getDocs(collection(db, 'users', uid, 'reminders'));

            const fetchedLessons: Lesson[] = [];
            lessonsSnap.forEach(d => fetchedLessons.push(d.data() as Lesson));

            const fetchedHomeworks: Homework[] = [];
            homeworksSnap.forEach(d => fetchedHomeworks.push(d.data() as Homework));

            const fetchedExams: Exam[] = [];
            examsSnap.forEach(d => fetchedExams.push(d.data() as Exam));

            const fetchedReminders: Reminder[] = [];
            remindersSnap.forEach(d => fetchedReminders.push(d.data() as Reminder));

            // Is the user brand new on Firestore?
            // A user is new if they have no profile AND no items in collections on Firestore!
            const isNew = !profileSnap.exists() && 
                          fetchedLessons.length === 0 && 
                          fetchedHomeworks.length === 0 && 
                          fetchedExams.length === 0 && 
                          fetchedReminders.length === 0;

            if (isNew) {
              // Brand new user: clean empty slate!
              setLessons([]);
              setHomeworks([]);
              setExams([]);
              setReminders([]);

              const newDisplayName = authUser.displayName || authUser.email?.split('@')[0] || "Yeni Öğrenci";
              const newProf: StudentProfile = {
                name: newDisplayName,
                school: "Girilmemiş",
                grade: "Girilmemiş",
                avatar: authUser.photoURL || "🎓",
                email: authUser.email || ""
              };
              setProfile(newProf);
              setSettings(defaultSettings);

              // Update LocalStorage immediately so that subsequent reloads preserve empty state
              localStorage.setItem('sa_lessons', JSON.stringify([]));
              localStorage.setItem('sa_homeworks', JSON.stringify([]));
              localStorage.setItem('sa_exams', JSON.stringify([]));
              localStorage.setItem('sa_reminders', JSON.stringify([]));
              localStorage.setItem('sa_profile', JSON.stringify(newProf));
              localStorage.setItem('sa_settings', JSON.stringify(defaultSettings));

              // Store empty setup in Firestore to block consecutive triggering
              await setDoc(profileRef, newProf);
              await setDoc(settingsRef, defaultSettings);

              setIsNewUserForOnboarding(true); // Trigger onboarding step guide
              setIsFirebaseSynced(true);

              addAppNotification(
                "Profil Başlatıldı ☁️", 
                `Merhaba ${newDisplayName}, asistan hesabın başarıyla hazırlandı! Sana yardımcı olacak bir kılavuz açıldı.`, 
                'success'
              );
            } else {
              // Existing user: Load saved items from database
              if (profileSnap.exists()) {
                setProfile(profileSnap.data() as StudentProfile);
              } else {
                setProfile({
                  name: authUser.displayName || "Kayıtlı Öğrenci",
                  school: "Girilmemiş",
                  grade: "Girilmemiş",
                  avatar: authUser.photoURL || "🎓",
                  email: authUser.email || ""
                });
              }

              if (settingsSnap.exists()) {
                setSettings(settingsSnap.data() as NotificationSettings);
              }

              setLessons(fetchedLessons);
              setHomeworks(fetchedHomeworks);
              setExams(fetchedExams);
              setReminders(fetchedReminders);

              // Update LocalStorage
              localStorage.setItem('sa_lessons', JSON.stringify(fetchedLessons));
              localStorage.setItem('sa_homeworks', JSON.stringify(fetchedHomeworks));
              localStorage.setItem('sa_exams', JSON.stringify(fetchedExams));
              localStorage.setItem('sa_reminders', JSON.stringify(fetchedReminders));
              if (profileSnap.exists()) localStorage.setItem('sa_profile', JSON.stringify(profileSnap.data()));
              localStorage.setItem('sa_settings', JSON.stringify(settingsSnap.exists() ? settingsSnap.data() : defaultSettings));

              setIsNewUserForOnboarding(false);
              setIsFirebaseSynced(true);

              addAppNotification(
                "Veriler Geri Yüklendi ☁️", 
                `Hoş geldin! Bulut verilerin başarıyla eşitlendi ve güncellendi.`, 
                'success'
              );
            }
          } catch (err) {
            console.error("Critical: Firestore connection failed to fetch data:", err);
            setIsNewUserForOnboarding(false);
          }
        } else {
          setUser(null);
          setIsNewUserForOnboarding(false);
        }
      });
      return () => unsubscribe();
    }
  }, [firebaseActive, addAppNotification]);

  // Firestore Sync Method
  const triggerManualSync = useCallback(async () => {
    if (!firebaseActive || !user || !isOnline) {
      setIsFirebaseSynced(true);
      return;
    }

    try {
      const uid = user.uid;
      
      // Upload lessons
      for (const item of lessons) {
        const itemWithUser = { ...item, userId: uid, updatedAt: Date.now() };
        await setDoc(doc(db, 'users', uid, 'lessons', item.id), itemWithUser);
      }
      
      // Upload homeworks
      for (const item of homeworks) {
        const itemWithUser = { ...item, userId: uid, updatedAt: Date.now() };
        await setDoc(doc(db, 'users', uid, 'homeworks', item.id), itemWithUser);
      }

      // Upload exams
      for (const item of exams) {
        const itemWithUser = { ...item, userId: uid, updatedAt: Date.now() };
        await setDoc(doc(db, 'users', uid, 'exams', item.id), itemWithUser);
      }

      // Upload reminders
      for (const item of reminders) {
        const itemWithUser = { ...item, userId: uid, updatedAt: Date.now() };
        await setDoc(doc(db, 'users', uid, 'reminders', item.id), itemWithUser);
      }

      // Upload Profile
      await setDoc(doc(db, 'users', uid, 'profile', 'data'), {
        name: profile.name,
        school: profile.school,
        grade: profile.grade,
        avatar: profile.avatar,
        email: profile.email
      });

      // Upload Settings
      await setDoc(doc(db, 'users', uid, 'settings', 'notifications'), {
        enable24h: settings.enable24h,
        enable1h: settings.enable1h,
        enableExactTime: settings.enableExactTime
      });

      setIsFirebaseSynced(true);
      setDirty({
        lessons: [],
        homeworks: [],
        exams: [],
        reminders: [],
        profile: false,
        settings: false
      });
      addAppNotification("Eşitleme Başarılı", "Tüm akademik verileriniz Firebase bulut veritabanı ile eşitlendi.", "success");
    } catch (error) {
      setIsFirebaseSynced(false);
      try {
        handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
      } catch (logErr) {
        console.warn("Sync logs logged recursively on security rule exceptions.");
      }
    }
  }, [firebaseActive, user, isOnline, lessons, homeworks, exams, reminders, profile, settings, addAppNotification]);

  // Automatic Sync effect when network returns online or dirty triggers
  useEffect(() => {
    if (isOnline && !isFirebaseSynced && user) {
      const delaySync = setTimeout(() => {
        triggerManualSync();
      }, 5000); // Debounce automated sync slightly so operations can finish
      return () => clearTimeout(delaySync);
    }
  }, [isOnline, isFirebaseSynced, user, triggerManualSync]);

  // CRUD for Lessons
  const addLesson = async (newLesson: Omit<Lesson, 'id' | 'userId' | 'updatedAt'>) => {
    const lesson: Lesson = {
      ...newLesson,
      id: 'l_' + generateId(),
      userId: user?.uid || 'local',
      updatedAt: Date.now()
    };
    setLessons(prev => [...prev, lesson]);
    setIsFirebaseSynced(false);
    addAppNotification("Ders Eklendi 📚", `Yeni ders programı girdisi oluşturuldu: ${lesson.name}`);
    
    if (isOnline && user && firebaseActive) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'lessons', lesson.id), lesson);
        setIsFirebaseSynced(true);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/lessons/${lesson.id}`);
      }
    }
  };

  const updateLesson = async (updated: Lesson) => {
    setLessons(prev => prev.map(item => item.id === updated.id ? updated : item));
    setIsFirebaseSynced(false);
    addAppNotification("Ders Güncellendi ✏️", `${updated.name} ders detayları güncellendi.`);
    
    if (isOnline && user && firebaseActive) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'lessons', updated.id), updated);
        setIsFirebaseSynced(true);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/lessons/${updated.id}`);
      }
    }
  };

  const deleteLesson = async (id: string) => {
    const target = lessons.find(item => item.id === id);
    setLessons(prev => prev.filter(item => item.id !== id));
    setIsFirebaseSynced(false);
    if (target) {
      addAppNotification("Ders Çıkarıldı 🗑️", `${target.name} dersi haftalık programınızdan kaldırıldı.`, 'alert');
    }
    
    if (isOnline && user && firebaseActive) {
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'lessons', id));
        setIsFirebaseSynced(true);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/lessons/${id}`);
      }
    }
  };

  const clearAllLessons = async () => {
    setLessons([]);
    setIsFirebaseSynced(false);
    addAppNotification(
      language === 'TR' ? "Tüm Dersler Silindi 🗑️" : "All Classes Cleared 🗑️", 
      language === 'TR' ? "Haftalık planlayıcınızdan dönem bittiği için tüm ders programı temizlendi." : "All registered timetable classes have been wiped clean for the new semester.", 
      'alert'
    );
    
    if (isOnline && user && firebaseActive) {
      try {
        const lessonsSnap = await getDocs(collection(db, 'users', user.uid, 'lessons'));
        const batch = writeBatch(db);
        lessonsSnap.forEach(docSnap => {
          batch.delete(docSnap.ref);
        });
        await batch.commit();
        setIsFirebaseSynced(true);
      } catch (err) {
        console.error("Failed to delete lessons collection:", err);
      }
    }
  };

  // CRUD for Homeworks
  const addHomework = async (newHw: Omit<Homework, 'id' | 'completed' | 'userId' | 'updatedAt'>) => {
    const homework: Homework = {
      ...newHw,
      id: 'h_' + generateId(),
      completed: false,
      userId: user?.uid || 'local',
      updatedAt: Date.now()
    };
    setHomeworks(prev => [...prev, homework]);
    setIsFirebaseSynced(false);
    addAppNotification("Ödev Eklendi 📝", `Yeni ödev eklendi: ${homework.title}`);
    
    if (isOnline && user && firebaseActive) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'homeworks', homework.id), homework);
        setIsFirebaseSynced(true);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/homeworks/${homework.id}`);
      }
    }
  };

  const updateHomework = async (updated: Homework) => {
    setHomeworks(prev => prev.map(item => item.id === updated.id ? updated : item));
    setIsFirebaseSynced(false);
    
    // Status completion alert
    const prevItem = homeworks.find(item => item.id === updated.id);
    if (prevItem && prevItem.completed !== updated.completed) {
      if (updated.completed) {
        addAppNotification("Ödev Tamamlandı 🎉", `Bravo! "${updated.title}" ödevini bitirdiniz.`, 'success');
      } else {
        addAppNotification("Ödev Geri Alındı ⚠️", `"${updated.title}" ödevi tamamlanmamış olarak işaretlendi.`);
      }
    } else {
      addAppNotification("Ödev Güncellendi ✏️", `"${updated.title}" bilgileri güncellendi.`);
    }

    if (isOnline && user && firebaseActive) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'homeworks', updated.id), updated);
        setIsFirebaseSynced(true);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/homeworks/${updated.id}`);
      }
    }
  };

  const deleteHomework = async (id: string) => {
    const target = homeworks.find(item => item.id === id);
    setHomeworks(prev => prev.filter(item => item.id !== id));
    setIsFirebaseSynced(false);
    if (target) {
      addAppNotification("Ödev Silindi 🗑️", `"${target.title}" ödevi başarıyla kaldırıldı.`, 'alert');
    }
    
    if (isOnline && user && firebaseActive) {
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'homeworks', id));
        setIsFirebaseSynced(true);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/homeworks/${id}`);
      }
    }
  };

  // CRUD for Exams
  const addExam = async (newExam: Omit<Exam, 'id' | 'userId' | 'updatedAt'>) => {
    const exam: Exam = {
      ...newExam,
      id: 'e_' + generateId(),
      userId: user?.uid || 'local',
      updatedAt: Date.now()
    };
    setExams(prev => [...prev, exam]);
    setIsFirebaseSynced(false);
    addAppNotification("Sınav Takvime Eklendi ✍️", `${exam.lessonName} sınavı planlandı.`);
    
    if (isOnline && user && firebaseActive) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'exams', exam.id), exam);
        setIsFirebaseSynced(true);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/exams/${exam.id}`);
      }
    }
  };

  const updateExam = async (updated: Exam) => {
    setExams(prev => prev.map(item => item.id === updated.id ? updated : item));
    setIsFirebaseSynced(false);
    addAppNotification("Sınav Güncellendi ✏️", `${updated.lessonName} sınav bilgileri düzenlendi.`);

    if (isOnline && user && firebaseActive) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'exams', updated.id), updated);
        setIsFirebaseSynced(true);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/exams/${updated.id}`);
      }
    }
  };

  const deleteExam = async (id: string) => {
    const target = exams.find(item => item.id === id);
    setExams(prev => prev.filter(item => item.id !== id));
    setIsFirebaseSynced(false);
    if (target) {
      addAppNotification("Sınav Silindi 🗑️", `${target.lessonName} sınavı programdan çıkarıldı.`, 'alert');
    }
    
    if (isOnline && user && firebaseActive) {
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'exams', id));
        setIsFirebaseSynced(true);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/exams/${id}`);
      }
    }
  };

  // CRUD for Reminders
  const addReminder = async (newRem: Omit<Reminder, 'id' | 'completed' | 'userId' | 'updatedAt'>) => {
    const reminder: Reminder = {
      ...newRem,
      id: 'r_' + generateId(),
      completed: false,
      userId: user?.uid || 'local',
      updatedAt: Date.now()
    };
    setReminders(prev => [...prev, reminder]);
    setIsFirebaseSynced(false);
    addAppNotification("Hatırlatıcı Ayarlandı ⏰", `"${reminder.title}" için işlem kuruldu.`);
    
    if (isOnline && user && firebaseActive) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'reminders', reminder.id), reminder);
        setIsFirebaseSynced(true);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/reminders/${reminder.id}`);
      }
    }
  };

  const updateReminder = async (updated: Reminder) => {
    setReminders(prev => prev.map(item => item.id === updated.id ? updated : item));
    setIsFirebaseSynced(false);
    
    const prevItem = reminders.find(item => item.id === updated.id);
    if (prevItem && prevItem.completed !== updated.completed) {
      if (updated.completed) {
        addAppNotification("Hatırlatıcı Tamamlandı ✅", `"${updated.title}" yapıldı.`);
      }
    } else {
      addAppNotification("Hatırlatıcı Düzenlendi ✏️", `"${updated.title}" detayları güncellendi.`);
    }

    if (isOnline && user && firebaseActive) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'reminders', updated.id), updated);
        setIsFirebaseSynced(true);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/reminders/${updated.id}`);
      }
    }
  };

  const deleteReminder = async (id: string) => {
    const target = reminders.find(item => item.id === id);
    setReminders(prev => prev.filter(item => item.id !== id));
    setIsFirebaseSynced(false);
    if (target) {
      addAppNotification("Hatırlatıcı İptal Edildi 🗑️", `"${target.title}" hatırlatıcısı silindi.`, 'alert');
    }
    
    if (isOnline && user && firebaseActive) {
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'reminders', id));
        setIsFirebaseSynced(true);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/reminders/${id}`);
      }
    }
  };

  // Update Profile & Settings
  const updateProfile = async (newProfile: StudentProfile) => {
    setProfile(newProfile);
    setIsFirebaseSynced(false);
    addAppNotification("Profil Güncellendi 👤", "Kişisel profil detaylarınız güncellendi.");
    
    if (isOnline && user && firebaseActive) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'profile', 'data'), newProfile);
        setIsFirebaseSynced(true);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/profile/data`);
      }
    }
  };

  const updateSettings = async (newSettings: NotificationSettings) => {
    setSettings(newSettings);
    setIsFirebaseSynced(false);
    addAppNotification("Bildirim Tercihleri Değiştirildi ⚙️", "Akıllı bildirim uyarı aralıkları kaydedildi.");
    
    if (isOnline && user && firebaseActive) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'settings', 'notifications'), newSettings);
        setIsFirebaseSynced(true);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/settings/notifications`);
      }
    }
  };

  const resetAllToDefault = () => {
    setLessons(defaultLessons());
    setHomeworks(defaultHomeworks());
    setExams(defaultExams());
    setReminders(defaultReminders());
    setProfile(defaultProfile);
    setSettings(defaultSettings);
    setIsFirebaseSynced(false);
    addAppNotification("Fabrika Ayarlarına Dönüldü 🔄", "Tüm verileriniz varsayılan örnek veriler ile değiştirildi.", "info");
  };

  const clearNotification = (id: string) => {
    setNotifications(prev => prev.filter(item => item.id !== id));
  };

  const toggleOnline = () => {
    setIsOnline(prev => {
      const targetState = !prev;
      addAppNotification(
        targetState ? "Cihaz Çevrimiçi Moduna Geçti ⚡" : "Cihaz Çevrimdışı (Offline) Moduna Alındı 📡",
        targetState ? "İnternet bağlantısı sağlandı. Değişiklikler otomatik eşitlenecektir." : "Eşitleme geçici olarak durduruldu, veriler yerel hafızaya (offline) kaydediliyor.",
        targetState ? 'success' : 'alert'
      );
      return targetState;
    });
  };

  // Helper to send native browser / OS notifications in addition to in-app notification center banners
  const sendSystemNotification = useCallback((title: string, body: string) => {
    // 1. Native Mobile (Android & iOS) via Capacitor LocalNotifications
    if (Capacitor.isNativePlatform()) {
      LocalNotifications.checkPermissions().then((status) => {
        if (status.display === 'granted') {
          LocalNotifications.schedule({
            notifications: [
              {
                title: title,
                body: body,
                id: Math.floor(Math.random() * 1000000),
                schedule: { at: new Date(Date.now() + 500) }, // fire instantly
                sound: 'beep.wav'
              }
            ]
          }).catch(err => {
            console.warn("Failed scheduling native Capacitor notification:", err);
          });
        } else {
          LocalNotifications.requestPermissions().then((reqStatus) => {
            if (reqStatus.display === 'granted') {
              LocalNotifications.schedule({
                notifications: [
                  {
                    title: title,
                    body: body,
                    id: Math.floor(Math.random() * 1000000),
                    schedule: { at: new Date(Date.now() + 500) },
                    sound: 'beep.wav'
                  }
                ]
              }).catch(err => console.warn(err));
            }
          });
        }
      }).catch((e) => {
        console.warn("Capacitor permissions status check error:", e);
      });
      return;
    }

    // 2. Standard Web Browser Mode Fallback
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        try {
          new Notification(title, { body });
        } catch (e) {
          console.warn("Could not fire native notification on this device/iFrame:", e);
        }
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            try {
              new Notification(title, { body });
            } catch (e) {
              console.warn("Could not fire native notification on this device/iFrame:", e);
            }
          }
        });
      }
    }
  }, []);

  // Request notification permission on first context load
  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      LocalNotifications.requestPermissions().catch(err => {
        console.warn("Capacitor local notifications permissions rejected:", err);
      });
    } else if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission !== 'granted' && Notification.permission !== 'denied') {
        Notification.requestPermission().catch(err => {
          console.warn("Browser notification permissions request rejected inside iframe view context:", err);
        });
      }
    }
  }, []);

  // SMART ALERTS CHECKER (Simulate background worker checking timing offsets of active items)
  // Check once when component mounts and on database updates
  useEffect(() => {
    const checkSmartAlerts = () => {
      const now = new Date();
      
      // Calculate differences
      const checkItemNotification = (id: string, title: string, itemDateString: string, category: string) => {
        const itemDate = new Date(itemDateString);
        if (isNaN(itemDate.getTime())) return;
        
        const diffMs = itemDate.getTime() - now.getTime();
        const diffHours = diffMs / (1000 * 60 * 60);

        // Define identifier for local check
        const alert_24h_id = `alert_24h_${category}_${id}`;
        const alert_1h_id = `alert_1h_${category}_${id}`;
        const alert_exact_id = `alert_exact_${category}_${id}`;

        // Human category name translated
        let displayCategory = category;
        if (language === 'EN') {
          if (category === "Ödev") displayCategory = "Homework";
          else if (category === "Sınav") displayCategory = "Exam";
          else if (category === "Kişisel Hatırlatıcı") displayCategory = "Agenda Reminder";
        }

        // 24 Hours Alert Trigger (Buffer range: 23 hrs to 24.5 hrs)
        if (settings.enable24h && diffHours > 23 && diffHours < 24.5) {
          if (!localStorage.getItem(alert_24h_id)) {
            const trTitle = `🔔 Yaklaşan Görev (24 Saat Kaldı): ${displayCategory}`;
            const trBody = `"${title}" görevinin başlamasına tam 24 saat kalmıştır.`;
            const enTitle = `🔔 Upcoming Task (24 Hours Left): ${displayCategory}`;
            const enBody = `"${title}" is starting in 24 hours.`;

            const chosenTitle = language === 'TR' ? trTitle : enTitle;
            const chosenBody = language === 'TR' ? trBody : enBody;

            addAppNotification(chosenTitle, chosenBody, 'info');
            sendSystemNotification(chosenTitle, chosenBody);
            localStorage.setItem(alert_24h_id, 'triggered');
          }
        }

        // 1 Hour Alert Trigger (Buffer range: 0.9 hrs to 1.1 hrs)
        if (settings.enable1h && diffHours > 0.8 && diffHours < 1.2) {
          if (!localStorage.getItem(alert_1h_id)) {
            const trTitle = `🔔 Yaklaşan Görev (1 Saat Kaldı): ${displayCategory}`;
            const trBody = `"${title}" görevinin başlamasına yaklaşık 1 saat kaldı! Lütfen hazırlanın.`;
            const enTitle = `🔔 Upcoming Task (1 Hour Left): ${displayCategory}`;
            const enBody = `"${title}" is starting in about 1 hour! Please get ready.`;

            const chosenTitle = language === 'TR' ? trTitle : enTitle;
            const chosenBody = language === 'TR' ? trBody : enBody;

            addAppNotification(chosenTitle, chosenBody, 'alert');
            sendSystemNotification(chosenTitle, chosenBody);
            localStorage.setItem(alert_1h_id, 'triggered');
          }
        }

        // Exact Time Alert Trigger (Buffer range: -5 min to 2 min)
        if (settings.enableExactTime && diffHours >= -0.1 && diffHours <= 0.05) {
          if (!localStorage.getItem(alert_exact_id)) {
            const trTitle = `⚡ Zamanı Geldi Bildirimi: ${displayCategory}`;
            const trBody = `"${title}" görevinizin zamanı geldi! Başlıyor.`;
            const enTitle = `⚡ Starting Now Notification: ${displayCategory}`;
            const enBody = `"${title}" is starting now!`;

            const chosenTitle = language === 'TR' ? trTitle : enTitle;
            const chosenBody = language === 'TR' ? trBody : enBody;

            addAppNotification(chosenTitle, chosenBody, 'success');
            sendSystemNotification(chosenTitle, chosenBody);
            localStorage.setItem(alert_exact_id, 'triggered');
          }
        }
      };

      // Check Homeworks
      homeworks.forEach(hw => {
        if (!hw.completed) {
          checkItemNotification(hw.id, hw.title, hw.dueDate, "Ödev");
        }
      });

      // Check Exams
      exams.forEach(ex => {
        checkItemNotification(ex.id, `${ex.lessonName} Sınavı`, ex.examDate, "Sınav");
      });

      // Check Reminders
      reminders.forEach(rem => {
        if (!rem.completed) {
          checkItemNotification(rem.id, rem.title, rem.remindDate, "Kişisel Hatırlatıcı");
        }
      });
    };

    // Check alerts immediately and then run simulation checklist every 15 seconds
    checkSmartAlerts();
    const intervalAlert = setInterval(checkSmartAlerts, 15000);
    return () => clearInterval(intervalAlert);
  }, [lessons, homeworks, exams, reminders, settings, addAppNotification]);

  return (
    <StudentDataContext.Provider value={{
      lessons,
      homeworks,
      exams,
      reminders,
      profile,
      settings,
      notifications,
      isOnline,
      isFirebaseSynced,
      firebaseActive,
      user,
      activeTab,
      language,
      setLanguage,
      isNewUserForOnboarding,
      setIsNewUserForOnboarding,
      setActiveTab,
      toggleOnline,
      triggerManualSync,
      
      addLesson,
      updateLesson,
      deleteLesson,
      clearAllLessons,
      
      addHomework,
      updateHomework,
      deleteHomework,
      
      addExam,
      updateExam,
      deleteExam,
      
      addReminder,
      updateReminder,
      deleteReminder,
      
      updateProfile,
      updateSettings,
      
      resetAllToDefault,
      clearNotification,
      addAppNotification
    }}>
      {children}
    </StudentDataContext.Provider>
  );
};

export const useStudentData = () => {
  const context = useContext(StudentDataContext);
  if (context === undefined) {
    throw new Error('useStudentData must be used within a StudentDataProvider');
  }
  return context;
};
