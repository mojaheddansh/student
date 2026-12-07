/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useStudentData } from '../lib/StudentDataContext';
import { translations } from '../lib/translations';
import { db, auth, isFirebaseConfigured } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { User, School, Book, Award, Key, LogOut, RefreshCcw, Save, Trash2 } from 'lucide-react';

const AVATARS = ["👨‍💻", "👩‍🔬", "🎓", "📚", "✍️", "🎨", "🧪", "⚽", "🧩", "🚀"];

export const Profile: React.FC = () => {
  const { profile, updateProfile, resetAllToDefault, firebaseActive, user, addAppNotification, language } = useStudentData();
  const t = translations[language];
  
  const [name, setName] = useState(profile.name);
  const [school, setSchool] = useState(profile.school);
  const [grade, setGrade] = useState(profile.grade);
  const [avatar, setAvatar] = useState(profile.avatar);
  const [email, setEmail] = useState(profile.email);

  const [isSaving, setIsSaving] = useState(false);

  // Synchronize state when the global profile updates asynchronously on authentication
  React.useEffect(() => {
    setName(profile.name);
    setSchool(profile.school);
    setGrade(profile.grade);
    setAvatar(profile.avatar);
    setEmail(profile.email);
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !school) return;

    setIsSaving(true);
    await updateProfile({
      name,
      school,
      grade,
      avatar,
      email
    });

    addAppNotification(
      language === 'TR' ? "Profil Güncellendi 🎉" : "Profile Updated 🎉",
      language === 'TR' ? "Profil ayrıntılarınız başarıyla güncellendi." : "Your profile details have been saved successfully.",
      'success'
    );
    
    setTimeout(() => {
      setIsSaving(false);
    }, 400);
  };

  const handleLogout = async () => {
    if (!firebaseActive || !auth) return;
    try {
      await signOut(auth);
      addAppNotification(
        language === 'TR' ? "Oturum Kapatıldı 🔓" : "Logged Out 🔓", 
        language === 'TR' 
          ? "Hesabınızdan güvenle çıkış yapıldı, yerel veriler cihazda kalmaya devam ediyor."
          : "Logged out securely. Local records remain preserved on this device.",
        'info'
      );
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="flex-1 flex flex-col p-4 bg-slate-900 overflow-y-auto no-scrollbar relative min-h-full">
      
      {/* Header */}
      <div className="flex justify-between items-center mt-3 mb-4 select-none">
        <div>
          <h2 className="text-white text-lg font-black tracking-tight uppercase leading-none">{t.profile.header}</h2>
          <span className="text-[10px] text-slate-400 font-mono tracking-wider">
            {language === 'TR' ? 'KULLANICI VE AKADEMİK KAYITLAR' : 'USER & ACADEMIC RECORDS'}
          </span>
        </div>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSave} className="flex flex-col gap-4 text-xs text-slate-300">
        
        {/* Avatar selection grid */}
        <div className="bg-slate-850/50 border border-slate-800 p-4 rounded-2xl text-center flex flex-col items-center justify-center">
          {(() => {
            const rawAvatar = avatar || '';
            const cleanAvatar = rawAvatar.trim().replace(/^["']|["']$/g, '');
            const isUrl = cleanAvatar.startsWith('http://') || cleanAvatar.startsWith('https://');
            if (isUrl) {
              return (
                <img 
                  src={cleanAvatar} 
                  alt="Avatar" 
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-full object-cover border-2 border-slate-750 shadow-md mb-2"
                />
              );
            }
            return (
              <span className="text-5xl block mb-2 select-none">{cleanAvatar || '🎓'}</span>
            );
          })()}
          <span className="text-[9px] text-slate-400 block mb-3 font-mono uppercase tracking-wider select-none">
            {language === 'TR' ? 'PROFİL EMOJİSİ SEÇİN' : 'SELECT PROFILE EMOJI'}
          </span>
          
          <div className="flex flex-wrap gap-2 justify-center select-none">
            {AVATARS.map((av) => (
              <button
                type="button"
                key={av}
                onClick={() => setAvatar(av)}
                className={`w-9 h-9 text-lg rounded-xl flex items-center justify-center transition-all bg-slate-950/40 hover:bg-slate-700 border cursor-pointer ${
                  avatar === av ? 'border-indigo-500 scale-110' : 'border-slate-800'
                }`}
              >
                {av}
              </button>
            ))}
          </div>
        </div>

        {/* Input parameters */}
        <div className="flex flex-col gap-3 py-1">
          <div>
            <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider select-none">
              {language === 'TR' ? 'ADINIZ VE SOYADINIZ' : 'YOUR FULL NAME'}
            </label>
            <div className="relative">
              <span className="absolute left-3 top-3 text-slate-500"><User size={14} /></span>
              <input 
                id="inp_prof_name"
                type="text"
                required
                placeholder={language === 'TR' ? "Örn: Alperen Yılmaz" : "e.g. Alperen Yilmaz"}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 pl-10 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider select-none">
              {language === 'TR' ? 'OKUL ADI' : 'SCHOOL NAME'}
            </label>
            <div className="relative">
              <span className="absolute left-3 top-3 text-slate-500"><School size={14} /></span>
              <input 
                id="inp_prof_school"
                type="text"
                required
                placeholder={language === 'TR' ? "Örn: Kadıköy Anadolu Lisesi" : "e.g. Kadıköy Anatolian High School"}
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 pl-10 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider select-none">
                {language === 'TR' ? 'SINIF / ŞUBE' : 'GRADE / CLASS'}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-slate-500"><Book size={14} /></span>
                <input 
                  id="inp_prof_grade"
                  type="text"
                  placeholder="Örn: 11-A"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 pl-10 text-xs text-white focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-1 font-bold uppercase tracking-wider select-none">E-POSTA</label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-slate-500"><Award size={14} /></span>
                <input 
                  id="inp_prof_email"
                  type="email"
                  placeholder="eposta@okul.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 pl-10 text-xs text-white focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <button
          id="btn_save_profile"
          type="submit"
          disabled={isSaving}
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer active:scale-95 select-none"
        >
          <Save size={14} />
          {isSaving ? t.common.loading : t.common.save}
        </button>

      </form>

      {/* DANGEROUS RESET SECTION */}
      <h3 className="text-xs font-extrabold text-red-500 uppercase tracking-widest font-mono mt-7 mb-2 pb-0.5 border-b border-red-950/40 select-none">
        {language === 'TR' ? 'TEHLİKELİ ALAN & HESAP' : 'DANGER ZONE & ACCOUNT'}
      </h3>
      
      <div className="bg-slate-850/40 border border-slate-800 p-3 rounded-2xl flex flex-col gap-2.5 text-xs select-none">
        
        {/* Firebase Account section */}
        {firebaseActive && user ? (
          <div className="bg-slate-900/40 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between text-[11px]">
            <div className="min-w-0 flex-1">
              <span className="text-[9px] text-indigo-400 font-bold block uppercase tracking-wider font-mono">
                {language === 'TR' ? 'BAĞLI GOOGLE HESABI' : 'LINKED GOOGLE ACCOUNT'}
              </span>
              <span className="text-white truncate block">{user.displayName || 'İsimsiz'}</span>
              <span className="text-slate-500 truncate block text-[10px] font-mono">{user.email}</span>
            </div>
            
            <button
              id="btn_auth_logout"
              type="button"
              onClick={handleLogout}
              className="p-2 bg-red-900/20 text-red-400 hover:bg-red-900/35 hover:text-red-300 rounded-lg transition-colors flex items-center gap-1 cursor-pointer font-bold text-[10px]"
            >
              <LogOut size={11} /> {t.profile.logoutBtn}
            </button>
          </div>
        ) : firebaseActive ? (
          <div className="text-[10px] text-slate-400 leading-normal bg-indigo-500/10 p-2.5 rounded-xl border border-indigo-500/20">
            {language === 'TR'
              ? '🔒 Giriş yapılmadı. Üst HUD panelinde bulut eşitleme aktif, fakat verilerinizi bulut ortamına aktarmak için Google Hesabı eşleşmesi yapmanız önerilir.'
              : '🔒 Not logged in. Cloud sync is active on state level, but we recommend signing in to backup credentials safely.'}
          </div>
        ) : null}

        {/* Factory Reset button */}
        <div className="p-2.5 border border-red-500/20 rounded-xl bg-red-550/5 flex flex-col gap-1.5">
          <span className="text-[10px] text-red-400 font-bold leading-none block uppercase tracking-wider">
            {language === 'TR' ? 'SIFIRLAMA SİMÜLATÖRÜ' : 'SYSTEM RESET TOOL'}
          </span>
          <p className="text-[10px] text-slate-400 leading-normal">
            {language === 'TR'
              ? 'Tüm dersler, ödevler ve sınavlar silinerek uygulamanın ilk açılışındaki varsayılan demo verilerine geri dönecektir.'
              : 'All lessons, homeworks and exams will be deleted, restoring default demo mock configurations.'}
          </p>
          <button
            id="btn_factory_reset"
            type="button"
            onClick={() => {
              const confirmMsg = language === 'TR'
                ? "Tüm veri kayıtlarınızı sıfırlamak istediğinize emin misiniz?"
                : "Are you sure you want to restore default application settings? This deletes active tasks.";
              if (window.confirm(confirmMsg)) {
                resetAllToDefault();
              }
            }}
            className="w-full py-2 bg-red-950/20 hover:bg-red-950/50 text-red-400 hover:text-red-300 text-xs font-bold rounded-lg border border-red-500/10 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Trash2 size={12} /> {language === 'TR' ? 'Varsayılana Sıfırla (Reset)' : 'Factory Reset Data'}
          </button>
        </div>

      </div>

      {/* DEVELOPER CREDITS SECTION */}
      <h3 className="text-xs font-extrabold text-indigo-400 uppercase tracking-widest font-mono mt-6 mb-2 pb-0.5 border-b border-indigo-950/40 select-none">
        {language === 'TR' ? 'PROJE GELİŞTİRİCİLERİ' : 'PROJECT DEVELOPERS'}
      </h3>

      <div className="bg-gradient-to-br from-indigo-950/40 to-slate-900/60 border border-indigo-500/15 p-4 rounded-2xl flex flex-col gap-3 text-xs mb-16 select-none">
        <div className="flex items-center gap-2 text-indigo-300">
          <Award size={16} className="text-indigo-400 animate-pulse" />
          <span className="font-extrabold text-xs uppercase tracking-wider">{language === 'TR' ? 'Akademik Öğrenci Asistanı' : 'Academic Student Assistant'}</span>
        </div>
        
        <p className="text-[11px] text-slate-400 leading-relaxed font-medium">
          {language === 'TR'
            ? 'Bu uygulama, akademik başarı ve planlamayı kolaylaştırmak amacıyla aşağıdaki geliştiriciler tarafından büyük bir özveriyle tasarlanmış ve kodlanmıştır:'
            : 'Designed and deployed with commitment toward academic productivity by:'}
        </p>

        <div className="flex flex-col gap-2.5 mt-1 border-t border-slate-800/60 pt-2.5">
          {/* Ahmed Mutaz */}
          <div className="flex items-center justify-between bg-slate-950/40 p-2 rounded-xl border border-slate-850">
            <div>
              <span className="text-xs font-bold text-white block">Ahmed Mutaz</span>
              <span className="text-[10px] text-slate-500 font-mono">ahmedmutaz612@gmail.com</span>
            </div>
            <span className="text-[10px] bg-indigo-500/10 text-indigo-400 font-mono font-bold px-2 py-0.5 rounded-lg border border-indigo-500/10 uppercase">
              Full-Stack
            </span>
          </div>

          {/* Mücahid Abdüllatif */}
          <div className="flex items-center justify-between bg-slate-950/40 p-2 rounded-xl border border-slate-850">
            <div>
              <span className="text-xs font-bold text-white block">Mücahid Abdüllatif</span>
              <span className="text-[10px] text-slate-500 font-mono">mojahed.dansh@gmail.com</span>
            </div>
            <span className="text-[10px] bg-indigo-500/10 text-indigo-400 font-mono font-bold px-2 py-0.5 rounded-lg border border-indigo-500/10 uppercase">
              Full-Stack
            </span>
          </div>
        </div>

        <div className="text-[10px] text-slate-500 text-center italic mt-1 font-mono uppercase tracking-wider">
          © {new Date().getFullYear()} • Ahmed Mutaz &amp; Mucahid Abdullatif
        </div>
      </div>

    </div>
  );
};
