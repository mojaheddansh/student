/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useStudentData } from '../lib/StudentDataContext';
import { 
  Smartphone, Cpu, CheckCircle2, Terminal, Code2, 
  ChevronRight, Compass, Settings, AlertCircle, Sparkles, AppWindow
} from 'lucide-react';
import { motion } from 'motion/react';

export const MobileKitGuide: React.FC = () => {
  const { language } = useStudentData();
  const [activeTab, setActiveTab] = useState<'android' | 'ios' | 'about'>('about');

  // Translations
  const content = {
    TR: {
      header: "Mobil Cihaz Entegrasyonu",
      subtitle: "ANDROID & IOS SEKTÖRÜ DERLEME KILAVUZU",
      aboutTitle: "Derleme Hakkında 📱",
      androidTitle: "Android Kılavuzu",
      iosTitle: "iOS Kılavuzu",
      statusReady: "Mobil Altyapı Hazır ✅",
      aboutText: "Evet! Bu uygulamayı Capacitor kullanarak kolayca gerçek bir Android veya iOS uygulamasına dönüştürebilirsiniz. Sizin için gerekli tüm Capacitor kütüphanelerini kurduk, 'capacitor.config.json' dosyasını yapılandırdık ve derleme kısayollarını ekledik.",
      featuresTitle: "Mobil Sürüme özel avantajlar:",
      feature1: "🔔 Telefon ekranında tam zamanlı yerel sistem bildirimleri (Native Local Notifications).",
      feature2: "🌐 Çevrimdışı ders ve ödev kayıtları için cihaza gömülü limitsiz performanslı hafıza.",
      feature3: "⚡ İnternet bağlantısı olmasa bile anında yüklenen kusursuz akışkan arayüz hızı.",
      stepsTitle: "Sırasıyla Yapılması Gereken Terminal Komutları:",
      stepBuild: "1. Önce web projesini paketleyin:",
      stepAdd: "2. İstediğiniz mobil platformu projeye ekleyin:",
      stepSync: "3. Kodları senkronize edin:",
      stepOpen: "4. Geliştirici editöründe açıp cihazı başlatın:",
      notesTitle: "Önemli Gereksinimler:",
      noteAndroid: "Derleme ve APK çıktısı alabilmek için bilgisayarınızda Android Studio ve SDK kurulu olmalıdır.",
      noteIos: "iOS derlemesi yapabilmek için macOS yüklü bir Mac bilgisayara ve Xcode programına ihtiyacınız vardır."
    },
    EN: {
      header: "Mobile Compilation Kit",
      subtitle: "EXPORT TO ANDROID & IOS PROTOCOL",
      aboutTitle: "About Exporting 📱",
      androidTitle: "Android Protocol",
      iosTitle: "iOS Protocol",
      statusReady: "Mobile Port Configured ✅",
      aboutText: "Yes! You can completely export this app into native Android (APK) & iOS (IPA) installation packages using our pre-configured Ionic Capacitor integration. We've equipped the build, config, and native alert systems.",
      featuresTitle: "Native Mobile Platform Perks:",
      feature1: "🔔 True background Mobile Notifications (Native Local Alerts) triggered right on the lock-screen.",
      feature2: "🌐 Secure sandbox local storage for studying database offline without server interruptions.",
      feature3: "⚡ Drastically increased render-rates and buttery-smooth gestures.",
      stepsTitle: "Local Shell Commands Execution Flow:",
      stepBuild: "1. Compile web bundle static assets:",
      stepAdd: "2. Add your mobile terminal platform:",
      stepSync: "3. Synchronize assets folder to Capacitor:",
      stepOpen: "4. Load inside IDE of choice to trigger deployment:",
      notesTitle: "Requirements & Checklist:",
      noteAndroid: "Requires Android Studio with Android SDK installed locally to compile and export packages.",
      noteIos: "Requires macOS machine with Xcode installed to sign and boot on iPhones."
    }
  };

  const getLang = () => {
    if (language === 'TR') return content.TR;
    return content.EN;
  };

  const c = getLang();

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4.5 shadow-xl select-none">
      
      {/* Upper Status Block */}
      <div className="flex justify-between items-center mb-4 border-b border-slate-800/80 pb-3">
        <div>
          <h2 className="text-white text-md font-black tracking-tight uppercase leading-none flex items-center gap-1.5">
            <Smartphone size={16} className="text-emerald-400" /> {c.header}
          </h2>
          <span className="text-[9px] text-zinc-400 font-mono tracking-widest uppercase mt-1 block">
            {c.subtitle}
          </span>
        </div>
        <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold px-2 py-0.5 rounded-full uppercase font-mono">
          Ready
        </span>
      </div>

      {/* Tabs list */}
      <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-2xl mb-4 border border-slate-850">
        <button
          onClick={() => setActiveTab('about')}
          className={`py-1.5 px-1 text-[9.5px] font-bold rounded-xl transition-all cursor-pointer ${
            activeTab === 'about' ? 'bg-indigo-650 bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          {c.aboutTitle}
        </button>
        <button
          onClick={() => setActiveTab('android')}
          className={`py-1.5 px-1 text-[9.5px] font-bold rounded-xl transition-all cursor-pointer ${
            activeTab === 'android' ? 'bg-indigo-650 bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Android 🤖
        </button>
        <button
          onClick={() => setActiveTab('ios')}
          className={`py-1.5 px-1 text-[9.5px] font-bold rounded-xl transition-all cursor-pointer ${
            activeTab === 'ios' ? 'bg-indigo-650 bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          iOS 🍏
        </button>
      </div>

      {/* Dynamic Content Panel */}
      <div className="space-y-4">
        
        {activeTab === 'about' && (
          <div className="space-y-3.5">
            <p className="text-xs text-slate-300 leading-relaxed text-center">
              {c.aboutText}
            </p>

            <div className="bg-slate-950/60 p-3.5 border border-slate-850 rounded-2xl space-y-2">
              <h4 className="text-[10px] text-indigo-400 font-black uppercase tracking-wider flex items-center gap-1">
                <Sparkles size={11} /> {c.featuresTitle}
              </h4>
              <ul className="space-y-1.5 text-[11px] text-slate-400 font-medium">
                <li>{c.feature1}</li>
                <li>{c.feature2}</li>
                <li>{c.feature3}</li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'android' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">{c.stepsTitle}</span>
              
              <div className="space-y-2.5 font-mono text-[10.5px]">
                {/* Step 1 */}
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                  <span className="text-slate-500 text-[9px] block mb-1">{c.stepBuild}</span>
                  <div className="flex items-center justify-between text-white">
                    <span>npm run build</span>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                  <span className="text-slate-500 text-[9px] block mb-1">{c.stepAdd}</span>
                  <div className="flex items-center justify-between text-indigo-400">
                    <span>npm run cap:add-android</span>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                  <span className="text-slate-500 text-[9px] block mb-1">{c.stepSync}</span>
                  <div className="flex items-center justify-between text-indigo-400">
                    <span>npm run cap:sync</span>
                  </div>
                </div>

                {/* Step 4 */}
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                  <span className="text-slate-500 text-[9px] block mb-1">{c.stepOpen}</span>
                  <div className="flex items-center justify-between text-emerald-400">
                    <span>npm run cap:open-android</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5 text-[10px] text-amber-300">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <span>{c.noteAndroid}</span>
            </div>
          </div>
        )}

        {activeTab === 'ios' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">{c.stepsTitle}</span>
              
              <div className="space-y-2.5 font-mono text-[10.5px]">
                {/* Step 1 */}
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                  <span className="text-slate-500 text-[9px] block mb-1">{c.stepBuild}</span>
                  <div className="flex items-center justify-between text-white">
                    <span>npm run build</span>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                  <span className="text-slate-500 text-[9px] block mb-1">{c.stepAdd}</span>
                  <div className="flex items-center justify-between text-indigo-400">
                    <span>npm run cap:add-ios</span>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="bg-slate-955 bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                  <span className="text-slate-500 text-[9px] block mb-1">{c.stepSync}</span>
                  <div className="flex items-center justify-between text-indigo-400">
                    <span>npm run cap:sync</span>
                  </div>
                </div>

                {/* Step 4 */}
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                  <span className="text-slate-500 text-[9px] block mb-1">{c.stepOpen}</span>
                  <div className="flex items-center justify-between text-emerald-400">
                    <span>npm run cap:open-ios</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5 text-[10px] text-amber-300">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <span>{c.noteIos}</span>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
