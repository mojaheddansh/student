/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useStudentData } from '../lib/StudentDataContext';
import { translations } from '../lib/translations';
import { Bell, Save, AlertCircle, Settings } from 'lucide-react';

export const NotificationSettings: React.FC = () => {
  const { settings, updateSettings, addAppNotification, language, setLanguage } = useStudentData();
  const t = translations[language];
  
  const [enable24h, setEnable24h] = useState(settings.enable24h);
  const [enable1h, setEnable1h] = useState(settings.enable1h);
  const [enableExactTime, setEnableExactTime] = useState(settings.enableExactTime);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    await updateSettings({
      enable24h,
      enable1h,
      enableExactTime
    });

    addAppNotification(
      language === 'TR' ? "Ayarlar Güncellendi ⚙️" : "Settings Updated ⚙️",
      t.settings.successMsg,
      'success'
    );

    setTimeout(() => {
      setIsSaving(false);
    }, 400);
  };

  return (
    <div className="flex-1 flex flex-col p-4 bg-slate-900 overflow-y-auto no-scrollbar relative min-h-full">
      
      {/* Page Header */}
      <div className="flex justify-between items-center mt-3 mb-4">
        <div>
          <h2 className="text-white text-lg font-black tracking-tight uppercase leading-none">{t.settings.header}</h2>
          <span className="text-[10px] text-slate-400 font-mono tracking-wider">
            {language === 'TR' ? 'AKILLI BİLDİRİM VE UYARI SİSTEMLERİ' : 'SMART NOTIFICATION SYSTEM SETTINGS'}
          </span>
        </div>
      </div>

      <form onSubmit={handleSave} className="flex-1 flex flex-col gap-4 text-xs text-slate-350">
        
        {/* Language Selection Card */}
        <div className="bg-slate-850/50 border border-slate-800 p-4 rounded-3xl flex flex-col gap-4.5 shadow-sm">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800/80">
            <Settings size={16} className="text-indigo-400" />
            <h3 className="text-xs font-black text-white uppercase font-sans">
              {t.settings.languageLabel}
            </h3>
          </div>

          <div className="flex items-center justify-between gap-4 py-1">
            <div className="flex-1">
              <span className="text-xs font-black text-white block">
                {language === 'TR' ? 'Sistem Dili / System Language' : 'System Language'}
              </span>
              <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">
                {language === 'TR' ? 'Uygulama arayüzünün dilini seçin.' : 'Choose the application interface language.'}
              </p>
            </div>

            <div className="flex bg-slate-950/80 p-1 rounded-xl border border-slate-800 shrink-0 gap-1.5 select-none">
              <button
                type="button"
                onClick={() => setLanguage('TR')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  language === 'TR'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                TR
              </button>
              <button
                type="button"
                onClick={() => setLanguage('EN')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  language === 'EN'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>

        {/* Main Toggles Card */}
        <div className="bg-slate-850/50 border border-slate-800 p-4 rounded-3xl flex flex-col gap-4.5 shadow-sm">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800/80">
            <Bell size={16} className="text-indigo-400" />
            <h3 className="text-xs font-black text-white uppercase font-sans">{t.settings.notificationAlert}</h3>
          </div>

          {/* 1️⃣ 24 Saat Önce Bildirim */}
          <div className="flex items-center justify-between gap-4 py-1">
            <div className="flex-1">
              <span className="text-xs font-black text-white block">
                {language === 'TR' ? 'Yaklaşan Görev (24 Saat Önce)' : 'Upcoming Tasks (24 Hours Prior)'}
              </span>
              <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">
                {t.settings.rule24h}
              </p>
            </div>
            
            {/* Custom Toggle Switch */}
            <button
              id="toggle_24h_notifications"
              type="button"
              onClick={() => setEnable24h(!enable24h)}
              className={`w-11 h-6 rounded-full p-1 transition-all duration-300 ${
                enable24h ? 'bg-indigo-600' : 'bg-slate-700'
              }`}
            >
              <div className={`w-4 h-4 rounded-full bg-white transition-all transform duration-300 ${
                enable24h ? 'translate-x-5' : 'translate-x-0'
              }`}></div>
            </button>
          </div>

          {/* 2️⃣ 1 Saat Önce Bildirim */}
          <div className="flex items-center justify-between gap-4 py-1">
            <div className="flex-1">
              <span className="text-xs font-black text-white block">
                {language === 'TR' ? 'Son Hazırlık (1 Saat Önce)' : 'Last Check (1 Hour Prior)'}
              </span>
              <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">
                {t.settings.rule1h}
              </p>
            </div>
            
            <button
              id="toggle_1h_notifications"
              type="button"
              onClick={() => setEnable1h(!enable1h)}
              className={`w-11 h-6 rounded-full p-1 transition-all duration-300 ${
                enable1h ? 'bg-indigo-600' : 'bg-slate-700'
              }`}
            >
              <div className={`w-4 h-4 rounded-full bg-white transition-all transform duration-300 ${
                enable1h ? 'translate-x-5' : 'translate-x-0'
              }`}></div>
            </button>
          </div>

          {/* 3️⃣ Zamanı Geldi Bildirimi */}
          <div className="flex items-center justify-between gap-4 py-1 font-sans">
            <div className="flex-1">
              <span className="text-xs font-black text-white block">
                {language === 'TR' ? 'Zamanı Geldi Bildirimleri' : 'Real-time Notifications'}
              </span>
              <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">
                {t.settings.ruleExact}
              </p>
            </div>
            
            <button
              id="toggle_exact_notifications"
              type="button"
              onClick={() => setEnableExactTime(!enableExactTime)}
              className={`w-11 h-6 rounded-full p-1 transition-all duration-300 ${
                enableExactTime ? 'bg-indigo-600' : 'bg-slate-700'
              }`}
            >
              <div className={`w-4 h-4 rounded-full bg-white transition-all transform duration-300 ${
                enableExactTime ? 'translate-x-5' : 'translate-x-0'
              }`}></div>
            </button>
          </div>

        </div>

        {/* Informational Alerts Note Panel */}
        <div className="p-3.5 bg-slate-850/40 border border-slate-800 rounded-2xl flex gap-2.5 items-start">
          <AlertCircle size={16} className="text-indigo-400 shrink-0 mt-0.5" />
          <div className="text-[10px] text-slate-400 leading-normal">
            <span className="font-bold text-slate-300 block mb-0.5">
              {language === 'TR' ? 'Push Bildirim Simülatörü Aktif!' : 'Push Notification Simulator Active!'}
            </span>
            {language === 'TR'
              ? 'Uygulamanın akıllı durum makinesi her 15 saniyede bir ders programlarınızı ve ödev tarihlerinizi denetler. Belirlenen saat uyum sağladığında telefon çerçevesinin üst kısmından anlık olarak push bildirim kartı düşer.'
              : 'Our system automatically verifies deadlines and courses in the background. In case of matching reminders, standard system notifications appear immediately.'}
          </div>
        </div>

        {/* Submit */}
        <button
          id="btn_save_settings"
          type="submit"
          disabled={isSaving}
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all mt-auto mb-16 shadow-md cursor-pointer active:scale-95"
        >
          <Save size={14} />
          {isSaving ? t.common.loading : t.common.save}
        </button>

      </form>

    </div>
  );
};
