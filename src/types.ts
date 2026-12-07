/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Lesson {
  id: string;
  name: string;      // Ders adı
  teacher: string;   // Öğretmen
  classroom: string; // Sınıf / Derslik
  day: number;       // Haftanın günü (1: Pazartesi, ..., 7: Pazar)
  startTime: string; // "09:00"
  endTime: string;   // "09:50"
  color: string;     // Tailwind renk sınıfı (örn: "bg-blue-500")
  userId: string;
  updatedAt: number;
}

export interface Homework {
  id: string;
  title: string;       // Ödev başlığı
  lessonName: string;  // İlişkili ders adı
  dueDate: string;     // Son teslim tarihi (ISO string "YYYY-MM-DDTHH:mm")
  description: string; // Ödev açıklaması
  completed: boolean;  // Tamamlandı mı?
  userId: string;
  updatedAt: number;
}

export interface Exam {
  id: string;
  lessonName: string;  // Sınavın dersi
  examDate: string;    // Sınav tarihi (ISO string "YYYY-MM-DDTHH:mm")
  location: string;    // Sınav yeri
  topics: string;      // Sınav konuları / açıklamalar
  userId: string;
  updatedAt: number;
}

export interface Reminder {
  id: string;
  title: string;       // Hatırlatıcı başlığı
  remindDate: string;  // Hatırlatıcı zamanı (ISO string "YYYY-MM-DDTHH:mm")
  recurrence: 'once' | 'daily' | 'weekly'; // Tekrar durumu ("once", "daily", "weekly")
  completed: boolean;
  userId: string;
  updatedAt: number;
}

export interface StudentProfile {
  name: string;        // Adı Soyadı
  school: string;      // Okul Adı
  grade: string;       // Sınıf / Şube (örn: "11-A")
  avatar: string;      // Profil resmi (emoji veya url)
  email: string;
}

export interface NotificationSettings {
  enable24h: boolean;      // 24 saat önce bildir
  enable1h: boolean;       // 1 saat önce bildir
  enableExactTime: boolean; // Zamanı geldiğinde bildir
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  time: string;           // "20:43" etc
  type: 'info' | 'alert' | 'success';
  read: boolean;
}
