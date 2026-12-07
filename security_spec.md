# Security Specification - Öğrenci Asistanı

## 1. Data Invariants
- **Kullanıcı İzolasyonu**: Her öğrenci yalnızca kendine ait `/users/{userId}/...` altındaki dersleri, ödevleri, sınavları, hatırlatıcıları, profil bilgilerini ve ayarları okuyabilir veya yazabilir. Başka öğrencilerin verilerine erişim kesinlikle yasaktır (`request.auth.uid == userId`).
- **Veri Tutarlılığı & Şema Doğrulaması**: Eklenen ders, ödev, sınav ve hatırlatıcı nesnelerinin anahtar kelimeleri ve veri türleri tam belirtilen şemaya uymalıdır. Shadow keys (ekstra yetkilendirme alanları) geçersiz sayılacaktır.
- **Kimlik Değişmezliği**: Güncelleme işlemlerinde veri sahibinin kimliği (`userId`) değiştirilemez.

## 2. The "Dirty Dozen" Malicious Payloads

Aşağıdaki isteklerin tamamı Firestore Güvenlik Kuralları tarafından **PERMISSION_DENIED** ile engellenmelidir:

1. **Identity Spoofing on Lessons**: Kullanıcı `student_A` olarak giriş yapıp `student_B` adına ders eklemeye çalışıyor:
   `POST /users/student_B/lessons/lesson1 { "userId": "student_B", "name": "Matematik", ... }`

2. **Shadow Field Injection (Privilege Escalation) on Profile**: Kullanıcı profiline `isAdmin: true` alanını eklemeye çalışıyor:
   `SET /users/student_A/profile/data { "name": "Ali", "isAdmin": true, ... }`

3. **Orphaned Write on Homework**: İlişkili olmayan geçersiz bir ders adı veya alanı ile ödev ekleme:
   `POST /users/student_A/homeworks/hw1 { "title": "Biyoloji Ödevi", "dueDate": "2026-05-19T23:59:59Z", "userId": "student_A", "ghost_key": "hacked" }`

4. **Resource Poisoning (Huge ID)**: Çok büyük, anlamsız karakterler barındıran doküman ID'si ile sınav ekleme:
   `SET /users/student_A/exams/extremely_long_id_greater_than_128_chars_xxxxxxxxx... { "lessonName": "Fizik", ... }`

5. **Modification of Read-Only Field**: Sınav kaydında yaradılıştan sonra `userId` alanını değiştirmeye çalışmak:
   `UPDATE /users/student_A/exams/exam1 { "userId": "student_B" }`

6. **Status Skip in Homework**: Başka bir kullanıcının ödevinin tamamlanma durumunu onaylamadan değiştirme:
   `UPDATE /users/student_B/homeworks/hw1 { "completed": true }`

7. **Bypassing Verification Rule**: `email_verified` alanı `false` iken yazma yapmaya çalışmak:
   `POST /users/unverified_student/lessons/lesson1 { ... }`

8. **Blanket Read Attack**: Kimliği doğrulanmış bir kullanıcının tüm kullanıcı listesini veya profil verilerini toplu çekmesi:
   `GET /users` (Sorgu kuralı kısıtlamalı olmalı, toplu listelemeye izin verilmemeli)

9. **Invalid Data Type (Value Poisoning)**: Ödev bitiş tarihini string yerine sayısal bir değer göndererek bozmaya çalışmak:
   `POST /users/student_A/homeworks/hw1 { "dueDate": 1234567890, ... }`

10. **Tampering with Time**: Hatırlatıcıda gelecek bir tarih yerine manipüle edilmiş geçmiş bir tarih veya geçersiz zaman formatı göndermek:
    `POST /users/student_A/reminders/rem1 { "remindDate": "geçersiz-tarih", ... }`

11. **Excessive List Size Attack**: Haftalık programa tek seferde yüzlerce ders rengi adı içeren büyük bir dizi yollamak:
    `POST /users/student_A/lessons/lesson1 { "color": "blue-class-extremely-long-to-bloat..." }`

12. **Malicious Delete Action**: Bir kullanıcının diğer kullanıcının hatırlatıcısını silmeye yeltenmesi:
    `DELETE /users/student_B/reminders/rem1`

---

## 3. Rules Implementation (firestore.rules)
Security rules will establish exact checks of identity boundary constraints and types.
