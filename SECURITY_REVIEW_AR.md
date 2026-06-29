# مراجعة أمنية مختصرة قبل الإطلاق

لا يوجد تطبيق يمكن ضمان أنه "بلا ثغرات" بدون اختبارات أمنية مستمرة وبيئة production حقيقية. لكن هذه حالة المنصة الحالية وما يلزم قبل إطلاقها للناس.

## ما تم تأمينه الآن

- JWT authentication موجود.
- جلسة المتصفح تستخدم HttpOnly cookie بدل تخزين JWT حساس داخل `localStorage`.
- Password hashing موجود عبر bcrypt/passlib.
- RBAC موجود حسب أدوار المستخدم داخل الشركة.
- عزل بيانات الشركات موجود عبر organization membership.
- Endpoints الأساسية محمية.
- CORS يقرأ من متغير بيئة `CORS_ORIGINS`.
- Trusted Host Middleware مفعل عبر `TRUSTED_HOSTS`.
- Security Headers مضافة: CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, وHSTS في production.
- تشغيل production يمنع:
  - `JWT_SECRET` الافتراضي.
  - SQLite.
  - `COOKIE_SECURE=false`.
- Login/Register عليها rate limit بسيط داخل الذاكرة.
- رفع Evidence أصبح:
  - يسمح بأنواع محددة فقط.
  - يضع حد حجم 10MB.
  - يخزن الملف باسم generated بدل اسم المستخدم.
- تغيير كلمة المرور أصبح يتطلب كلمة المرور الحالية.
- الواجهة لم تعد تدخل Demo صامت إذا backend متوقف.
- شاشة الدخول لا تحتوي كلمة مرور demo hardcoded.
- Logout يحذف cookie من backend.
- Scanner لم يعد يستخدم `verify=False` عند فحص HTTP/TLS.

## مخاطر لا تطلق بدون معالجتها

1. SQLite غير مناسب لإنتاج SaaS.
   استخدم PostgreSQL.

2. جلسات المتصفح الآن HttpOnly cookie، لكن في الإنتاج يجب ضبط `COOKIE_SECURE=true` واستخدام HTTPS فقط.

3. لا يوجد Rate Limiting.
   تمت إضافة rate limiting بسيط على login/register، لكن في production الأفضل استخدام Redis أو API gateway rate limiting.

4. لا يوجد Email Verification أو Password Reset.
   أضف تحقق بريد واستعادة كلمة مرور.

5. Scanner قد يستخدم لفحص أهداف غير مصرح بها.
   في الإنتاج اجعله background job، وقيّد الأهداف، وسجل الموافقة، وشغل scanner داخل شبكة معزولة.

6. Evidence storage محلي.
   في الإنتاج استخدم S3/Azure Blob مع private buckets وsigned URLs.

7. لا يوجد MFA.
   أضف MFA للمسؤولين.

8. CORS يحتاج ضبط production.
   موجود عبر env، ويجب ضبطه فقط على دومين الواجهة الحقيقي.

9. لا يوجد Security Headers من backend/reverse proxy.
   تمت إضافة headers أساسية في backend. في production يفضل دعمها أيضًا من Nginx/Cloudflare.

10. لا يوجد Pentest خارجي.
    قبل إطلاق حقيقي، اعمل اختبار اختراق على بيئة staging.

## كيف تختبر أمنيًا

- شغل smoke tests.
- شغل dependency audit:

```powershell
cd frontend
npm.cmd audit
```

- افحص backend dependencies:

```powershell
cd backend
.\.venv\Scripts\python.exe -m pip list --outdated
```

- اختبر الصلاحيات:
  - مستخدم شركة A لا يرى بيانات شركة B.
  - Viewer لا ينشئ assets.
  - Auditor لا يعدل findings.
  - Org admin يقدر يدير شركته فقط.

- اختبر رفع الملفات:
  - PDF يعمل.
  - EXE يفشل.
  - ملف أكبر من 10MB يفشل.
  - اسم ملف يحتوي `../` لا يكتب خارج مجلد uploads.

- اختبر تسجيل الدخول:
  - كلمة مرور خاطئة تفشل.
  - token ناقص يفشل.
  - token مستخدم من شركة أخرى لا يصل للبيانات.

## مراجع أمنية

- OWASP ASVS
- OWASP Authentication Cheat Sheet
- OWASP Session Management Cheat Sheet
- OWASP File Upload Cheat Sheet
