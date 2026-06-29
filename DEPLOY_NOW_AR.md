# نشر SentinelGRC خارج localhost

هذه الملفات أصبحت جاهزة للنشر:

- `render.yaml` لنشر Backend + PostgreSQL على Render.
- `frontend/vercel.json` لنشر Frontend على Vercel.
- `backend/Dockerfile` إذا أردت VPS أو Docker.
- `frontend/.env.production.example` مثال متغيرات الواجهة.
- `backend/.env.example` مثال متغيرات backend.

## 1. ارفع المشروع إلى GitHub

من مجلد المشروع:

```powershell
git init
git add .
git commit -m "Initial SentinelGRC production-ready release"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/sentinel-grc.git
git push -u origin main
```

لا ترفع ملفات الأسرار. `.gitignore` يمنع `.env`, `.venv`, `node_modules`, SQLite, reports, uploads.

## 2. نشر Backend على Render

1. افتح Render.
2. اختر New Blueprint.
3. اختر GitHub repo.
4. Render سيقرأ `render.yaml`.
5. سيُنشئ:
   - Web Service باسم `sentinel-grc-api`.
   - PostgreSQL باسم `sentinel-grc-db`.

بعد إنشاء الخدمة، ضع هذه المتغيرات التي عليها `sync: false`:

```env
JWT_SECRET=اكتب_قيمة_طويلة_عشوائية_جدا_لا_تشاركها
CORS_ORIGINS=https://YOUR_FRONTEND_DOMAIN
TRUSTED_HOSTS=YOUR_BACKEND_HOST,api.yourdomain.com
OPENAI_API_KEY=your_openai_key_optional
```

مثال مؤقت إذا كان frontend على Vercel وbackend على Render:

```env
CORS_ORIGINS=https://sentinel-grc.vercel.app
TRUSTED_HOSTS=sentinel-grc-api.onrender.com
COOKIE_SECURE=true
COOKIE_SAMESITE=none
```

## 3. نشر Frontend على Vercel

1. افتح Vercel.
2. New Project.
3. اختر نفس GitHub repo.
4. Root Directory:

```text
frontend
```

5. Environment Variable:

```env
VITE_API_URL=https://YOUR_BACKEND_HOST/api
```

6. Deploy.

## 4. ربط الدومين

الأفضل:

```text
https://app.yourdomain.com
https://api.yourdomain.com
```

Backend:

```env
CORS_ORIGINS=https://app.yourdomain.com
TRUSTED_HOSTS=api.yourdomain.com
COOKIE_SECURE=true
COOKIE_SAMESITE=lax
```

Frontend:

```env
VITE_API_URL=https://api.yourdomain.com/api
```

إذا بقيت تستخدم دومينين مختلفين مثل Vercel + Render:

```env
COOKIE_SAMESITE=none
COOKIE_SECURE=true
```

## 5. اختبار بعد النشر

افتح:

```text
https://YOUR_BACKEND_HOST/health
```

يجب أن يرجع:

```json
{"status":"ok","service":"SentinelGRC"}
```

ثم افتح الواجهة وسجل حساب جديد من:

```text
Create a new organization
```

## 6. ملاحظات مهمة

- لا تستخدم SQLite في production. الكود يمنع ذلك إذا `ENVIRONMENT=production`.
- لا تستخدم `JWT_SECRET=change-me-in-production`. الكود يمنع ذلك في production.
- يجب أن يكون HTTPS مفعلًا لأن cookies آمنة.
- Render/Vercel يوفران HTTPS تلقائيًا.
- Evidence uploads على Render filesystem ليست مثالية للإنتاج الطويل. الأفضل لاحقًا S3 أو Azure Blob.
