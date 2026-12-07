# 🎓 Akıllı Öğrenci Asistanı / Smart Student Assistant

Akademik hayatınızı akıllıca yöneten; yapay zeka entegrasyonuna (Gemini), haftalık ders programı okuyucusu, sınav takvimi, ödevler, kişiselleştirilmiş hatırlatıcılar ve gelişmiş mobil (Android / iOS) desteğine sahip yeni nesil tam donanımlı öğrenci asistanı uygulaması.

A next-generation fully equipped student assistant application that smartly manages your academic life; featuring AI integration (Gemini), weekly schedule importer, exam calendar, homework assignments tracker, personalized reminders, and advanced mobile (Android / iOS) support.

---

## 👥 Geliştiriciler / Proje Sahipleri (Credits)

Bu proje aşağıdaki yetenekli geliştiriciler tarafından hazırlanmış ve geliştirilmiştir / This project has been designed and developed by:
*   **Ahmed Mutaz** (ahmedmutaz612@gmail.com)
*   **Mücahid Abdüllatif** (mojahed.dansh@gmail.com)

---

## ✨ Anahtar Özellikler & Yenilikler / Key Features & Innovations

### 1️⃣ Yapay Zeka ile Ders Programı Yükleme / AI Timetable Importer 🤖🔮
*   **Yapay Zeka Timetable Scanner:** Artık okulunuzun veya üniversitenizin ders programı tablosunun (fotoğrafını, ekran görüntüsünü) veya PDF formatındaki belgesini sisteme yükleyerek saniyeler içinde tüm derslerinizi otomatik tanımlayabilirsiniz.
*   **Gemini Multimodal Vision Analysis:** Analyzes uploaded PNG, JPG or PDF formats to extract class title, teacher name, exam halls, date, and hourly schedules correctly.
*   **%100 Doğru Dil Eşitleme / Multi-Language Aware:** Yapay zeka arayüzü ve çözümleme dili, uygulama aktif diline (Türkçe veya İngilizce) göre dinamik olarak kendisini eşzamanlar.
*   **% Ticker Indicator:** Çözümleme işlemi başladığı andan itibaren, kullanıcının sıkılmaması için ekranda dinamik olarak değişen yüzdelik ilerleme durum baremi (%10, %35, %68, %85, %98, %100) ve o sırada yapay zekanın hangi işlemi yaptığını bildiren bilgilendirici mikro-durum yazıları gösterilir.
*   **Sınıf / Dönem Ayrıştırıcı Filter:** Özellikle birden fazla sınıfın/akademik yılın derslerini içeren karmaşık bütünleşik tablolarda (Örn. BİLGİSAYAR MÜHENDİSLİĞİ 1, 2, 3, 4), dönemsel sınıf seçim butonları (piller) otomatik listelenir. Kullanıcı kendi sınıfını seçerek sadece kendine ait dersleri anında izole edebilir.
*   **Hızlı Arama ve Toplu Ekleme:** Çözümlenen dersler arasından istediklerinizi isme göre arayabilir, sadece görünür olan dönem derslerini tek tıkla seçebilir ve toplu olarak haftalık ders programınıza ekleyebilirsiniz.

### 2️⃣ Comfort Focus Timer ⏱️🧘
- **Gelişmiş Süre Ayarlayıcılar:** Odaklanma veya ders çalışma süresini daha konforlu değiştirmek için dilediğiniz süreyi aralık kaydırıcı (Range Slider) ile sürükleyebilir veya dakika hanesini klavyeniz ile doğrudan yazarak belirtebilirsiniz.
- **Hızlı Butonlar:** Süreye tek dokunuşla "+5dk", "+10dk", "-5dk", "-10dk" ekleyip çıkartabilirsiniz.
- **Mobil Uyumlu Kesintisiz Odaklanma:** Hem tarayıcı hem de yerel mobil işletim araçlarında çalışır.

### 3️⃣ %100 Yerel Mobil Bildirimler / Native Mobile Notifications 🔔📱
- Uygulama masaüstü tarayıcılarda standart web bildirimleri kullanırken, mobil cihazlarda yerel işletim sisteminin tam performanslı **Capacitor Yerel Bildirimler** altyapısını kullanacak şekilde güncellenmiştir.
- Bu sayede telefon arayüzünde gerçek arka plan uyarıları ve zamanlayıcı bildirimleri alabilirsiniz.

---

## 🚀 Mobil Cihazlara Derleme / Mobile Compilation Guide (Android & iOS)

Proje içerisinde **Ionic Capacitor** entegrasyonu tamamen kurulmuş ve `package.json` dosyasına pratik derleme kısayolları (scripts) eklenmiştir.

### 📋 Ön Gereksinimler (Prerequisites)
1. Bilgisayarınızda **Node.js** yüklü olmalıdır.
2. **Android için:** Bilgisayarınızda **Android Studio** ve Android SDK kurulu olmalıdır.
3. **iOS için:** macOS yüklü bir Apple bilgisayar ve **Xcode** yazılımı kurulu olmalıdır.

### 🛠️ Derleme Adımları / Compilation Steps

#### 1. Projeyi Paketle (Build Web Code)
```bash
npm run build
```

#### 2. Android Platformu Ekleme & Çalıştırma (Android Port)
```bash
# Android platform klasörünü oluşturur
npm run cap:add-android

# Web kodlarını Android klasörüne senkronize eder
npm run cap:sync

# Projenizi Android Studio editöründe açar
npm run cap:open-android
```

#### 3. iOS Platformu Ekleme & Çalıştırma (iOS Port)
```bash
# iOS Xcode platform klasörünü oluşturur
npm run cap:add-ios

# Web kodlarını iOS projesine senkronize eder
npm run cap:sync

# Projeyi Xcode programında açar
npm run cap:open-ios
```

---

## 🚀 Firebase Bağlantı Kılavuzu / Firebase Integration Guide

### 1️⃣ Firebase Projesi Oluşturma / Creating Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/).
2. Click **"Add Project"**.
3. Name your project (e.g., `ogrenci-asistani`) and complete the creation steps.

### 2️⃣ Web Uygulaması Ekleme / Adding Web App
1. Under the Project Overview tab, click the **Web (</>)** icon.
2. Register your web app name (e.g., `ogrenci-web`).
3. Copy the generated your `firebaseConfig` properties block.

### 3️⃣ Firebase Auth & Cloud Firestore'u Etkinleştirme
*   **Firebase Authentication:**
     1. Go to **Build > Authentication** tab.
     2. Enable **Email/Password** provider option.
     3. Enable **Google** sign-in option.
*   **Cloud Firestore Database:**
     1. Go to **Build > Firestore Database** tab.
     2. Create the Database in Test or Production Mode.

### 4️⃣ Güvenlik Kurallarını Ayarlama / Firestore Rules Config
Copy and paste rules inside your firestore.rules configuration tab:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### 5️⃣ Prosedür ve Yapılandırma Dosyalarını Güncelleme
Edit the parameters inside your root `/firebase-applet-config.json` configuration file.

---

## 🧠 Yapay Zeka (Gemini AI) Çalışma Prensipleri, Güvenlik ve Ölçeklendirme (Multi-User & API Guide)

### 1️⃣ API Anahtarı Nereden Gelir ve Nasıl Korunur? (API Key Security)
- **Ters Vekil Sunucusu (Backend Proxy):** Projede asla istemci taraflı (tarayıcıda veya mobil cihaz içinde doğrudan kodlanmış) API anahtarı barındırılmaz. Tüm işlemler, güvenli bir Node.js / Express arka plan sunucusu aracılığıyla işletilir.
- **Güvenli Ortam Değişkeni:** Gemini API Anahtarı sunucuda gizli `GEMINI_API_KEY` ortam değişkeniyle yapılandırılır. Kullanıcılar veya üçüncü şahıslar web geliştirme araçlarını (Inspect Element/Network tab) açsa dahi asla anahtarınızı göremezler.

### 2️⃣ Yoğun Kullanıcı Trafiğinde Ölçeklendirme ve Concurrency Çalışması
- **Asenkron Stateless Yapı (Durumsuz Mimari):** `/api/parse-timetable` sunucu rotası tamamen durumsuzdur (stateless). Bu sayede binlerce öğrenci aynı anda kendi program görselini yüklese bile sunucu her isteği bağımsız birer iş parçacığı (async process threads) olarak ele alır, tıkanma yaşanmaz.
- **Yüksek Eşzamanlılık (High Concurrency):** Google Gemini 3.5 Flash modeli, saniyede yüzlerce çoklu-modlu (multimodal) isteği işleyebilecek küresel bir altyapıya sahiptir. Yoğun sınav veya kayıt dönemlerinde dahi model otomatik olarak yatayda ölçeklenir ve gecikme yaşanmadan her öğrencinin görselini saniyeler içinde ayrıştırır.
- **Yük Dengeleme (Cloud Run Auto-scaling):** Uygulama bulutta (Cloud Run/Docker container) çalıştırıldığında, gelen istek hacmine göre kendisini otomatik olarak çoğaltır (CPU Auto-scaling). Böylece sistem kesintisiz hizmet vermeye devam eder.

---

## 🛠️ Teknik Özellikler / Technical Specifications

- **Framework:** React 18 (Vite tabanlı, yüksek hızlı)
- **Styling:** Tailwind CSS (Yüksek performanslı arayüz tasarımı)
- **State Management:** Offline-first yerel depolama özellikli Akıllı React Context
- **Veritabanı & Entegrasyon:** Cloud Firestore & Firebase Auth (Tam sürüm senkronizasyon yeteneği)
- **Yapay Zeka (AI):** @google/genai TypeScript SDK + Gemini 3.5 Flash Model (Çoklu-Modlu Tarayıcı Servisi)
- **Mobil Entegrasyon:** Ionic Capacitor (Yerel Native Android & iOS köprü kütüphaneleri)

---

## 📱 الدليل التفصيلي لبناء التطبيق وتشغيله على الهواتف (Android APK & iOS)

هذا الدليل يشرح لك خطوة بخطوة كيفية تحميل كود التطبيق ومزامنة ملفات الويب، ثم بناء ملف تشغيل حقيقي **APK للاندرويد** وملف تشغيل **ايفون (iOS)**.

---

### 📥 الخطوة 1: تنزيل كود التطبيق وتثبيت المكتبات البرمجية (Preparation)
1. **تنزيل المشروع:** قم بتحميل ملفات المشروع بصيغة ZIP من قائمة الإعدادات في AI Studio وفك الضغط عنها، أو قم بعمل Clone للمستودع عبر GitHub.
2. **برامج أساسية بجهازك:** تأكد من تثبيت بيئة تشغيل [Node.js](https://nodejs.org/) على جهاز الكمبيوتر الخاص بك.
3. **تثبيت الحزم (npm packages):** افتح موجه الأوامر (Terminal / Command Prompt) داخل مجلد المشروع الرئيسي، ثم نفّذ الأمر التالي لتثبيت كل المكتبات المطلوبة:
   ```bash
   npm install
   ```

---

### 🏗️ الخطوة 2: بناء ملفات الويب المضغوطة (Frontend Build)
قبل تحويل التطبيق لنسخة هاتف، يجب تحويل كود React مع Tailwind CSS إلى ملفات ويب محسنة وثابتة داخل مجلد يسمى `dist`:
```bash
npm run build
```
*ملاحظة: تأكد من نجاح هذه الخطوة وظهور مجلد `dist` في مجلد مشروعك قبل الانتقال للخطوات التالية.*

---

### 🤖 الخطوة 3: التشغيل وبناء ملف محاكي للاندرويد (Android APK Generation)

#### أ) تهيئة منصة الأندرويد:
إذا كانت هذه هي المرة الأولى، أضف منصة الأندرويد للمشروع عبر تشغيل:
```bash
npm run cap:add-android
```

#### ب) مزامنة كود الويب مع مجلد الأندرويد:
عند إحداث أي تغيير مستقبلي في ملفات React، قم بنسخها التلقائي إلى مجلد الاندرويد عبر تشغيل:
```bash
npm run cap:sync
```

#### ج) فتح المشروع داخل Android Studio:
افتح برنامج الأندرويد ستوديو تلقائياً بمجلد مشروعك عبر تشغيل:
```bash
npm run cap:open-android
```

#### د) استخراج ملف الـ APK النهائي من داخل Android Studio:
1. انتظر حتى ينتهي الأندرويد ستوديو من قراءة ملفات Gradle (ستشاهد بار تحميل بالأسفل ينتهي بكلمة Sync Successful).
2. **للاستخراج السريع والاختبار (Debug APK):**
   * من القائمة العلوية اذهب إلى: **Build** ➜ **Build Bundle(s) / APK(s)** ➜ **Build APK(s)**.
   * انتظر ثوانٍ، وسيظهر إشعار بالأسفل يخبرك بانتهاء البناء، اضغط على كلمة **"locate"** لتجد ملف `app-debug.apk` جاهزاً ومتاحاً للإرسال والتثبيت مباشرة على أي هاتف أندرويد.
3. **لاستخراج نسخة رسمية للنشر (Release Signed APK):**
   * من القائمة العلوية اذهب إلى: **Build** ➜ **Generate Signed Bundle / APK...**
   * اختر **APK** ثم اضغط Next.
   * قم بإنشاء ملف مفتاح Keystore جديد وحفظ كلمة السر، لكي يتم تشفير وتوقيع التطبيق بأمان.
   * اختر نوع التوزيع **release**، ثم اضغط Finish ليفتح لك المجلد النهائي الذي يحتوي على ملف الـ APK المشفر والموقع للرفع لمتجر Play Store أو مشاركته.

---

### 🍏 الخطوة 4: التشغيل وبناء ملف للايفون (iOS Xcode Build)

*(ملاحظة: يتطلب بناء تطبيقات الايفون توفر جهاز كمبيوتر بنظام macOS وتثبيت برنامج Xcode).*

#### أ) تهيئة منصة الايفون:
أضف منصة الايفون للمشروع عبر تشغيل:
```bash
npm run cap:add-ios
```

#### ب) مزامنة الأكواد:
انسخ ملفات الواجهة والأصول التفاعلية لمجلد الـ iOS عبر تشغيل:
```bash
npm run cap:sync
```

#### ج) فتح المشروع داخل Xcode لبرمجيات آبل:
افتح مشروع الايفون مباشرة في بيئة Xcode عبر تشغيل:
```bash
npm run cap:open-ios
```

#### د) تشغيل واختبار التطبيق وتصديره من Xcode:
1. **اختيار المحاكي:** من القائمة العلوية في Xcode، اختر جهاز الايفون الافتراضي الذي ترغب بالاختبار عليه (مثل iPhone 15 Pro).
2. **التشغيل:** اضغط على زر **Run (المثلث الصغير في الأعلى)** ليعمل التطبيق داخل كبسولة المحاكاة بنظام آي أو إس التفاعلي بالكامل.
3. **تأكيد الهوية (Signing):** لتثبيته على هاتفك الشخصي بدلاً من المحاكي، اضغط على مجلد `App` الرئيسي باليسار، ثم اذهب لتبويب **Signing & Capabilities** واختر حساب آبل الخاص بك برمجياً لتخطي حواجب الحماية.
4. **تصدير ملف تشغيل الايفون النهائي (IPA File & Archive):**
   * قم بتوجيه منصة التشغيل المستهدفة إلى **Any iOS Device (arm64)** من القائمة العلوية.
   * من شريط القوائم العلوي ببرنامج Xcode اذهب إلى: **Product** ➜ **Archive**.
   * بعد اكتمال الأرشفة بنجاح، ستفتح لك نافذة المنظم (Organizer)، حدد الأرشيف الأخير واضغط على زر **"Distribute App"** على الجانب الأيمن.
   * اختر واجهة التصدير المفضلة مثل **Ad Hoc** (للاختبار الداخلي ومشاركته يدوياً مع أجهزة اصدقائك المسجلة) أو **App Store Connect** (للرفع النهائي إلى متجر App Store).
   * اتبع المعالج وسيتم تصدير ملف بصيغة `.ipa` جاهز للتثبيت والمشاركة.

---

### 🎨 الخطوة 5: تعيين أيقونة التطبيق الخارجية للهواتف (App Icon / Launcher Logo)
أيقونة التطبيق الرسمية التي قمنا بتجهيزها لك موجودة داخل مسار المشروع في: `/src/assets/logo.png`. لتطبيق هذه الأيقونة كشعار رسمي يظهر على شاشات الهواتف من الخارج للاندرويد والايفون:

#### أ) تعيين الأيقونة تلقائياً باستخدام أداة Capacitor Assets (أسرع وأسهل طريقة):
1. قم بتثبيت أداة توليد الأصول التلقائية بتشغيل هذا الأمر بـ Terminal المشروع وبشكل مؤقت:
   ```bash
   npm install -D @capacitor/assets
   ```
2. ضع نسخة مكررة من ملف الأيقونة بمسار جذر المشروع مباشرة باسم `assets/icon-only.png` أو `assets/icon.png`.
3. قم بتشغيل الأمر السحري التالي الذي سيقوم بقص وتوليد كافة المقاسات وتوزيعها تلقائياً لمجلدات Android و iOS بضغطة واحدة:
   ```bash
   npx capacitor-assets generate
   ```

#### ب) تعيين الأيقونة يدوياً (Manual):
*   **للأندرويد (Android Studio):**
    1. ابحث عن المجلد التالي بمدير الملفات: `android/app/src/main/res/`.
    2. استخدم أداة **Asset Studio** المدمجة ببرنامج أندرويد ستوديو عن طريق الضغط بزر الماوس الأيمن على مجلد `res` ➜ **New** ➜ **Image Asset**.
    3. اختر مسار الصورة `/src/assets/logo.png` في حقل **Path**، واضبط الحواف لتلائم الذوق، وثم اضغط **Finish** لتحديث كافة المقاسات المدمجة.
*   **للايفون (Xcode):**
    1. افتح المشروع بـ Xcode، واهبط باليسار إلى مجلد `App` ➜ `App` ➜ `Assets`.
    2. ستجد مجموعة تسمى **AppIcon**.
    3. قم بسحب وإسقاط ملف كود الأيقونة `/src/assets/logo.png` بأبعاده ومقاساته المطلوبة داخل المربعات الفارغة ليتم ترقيتها فوراً.


