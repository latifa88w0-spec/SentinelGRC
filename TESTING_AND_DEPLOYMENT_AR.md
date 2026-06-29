# دليل الاختبار والتشغيل والنشر

هذا الدليل يوضح كيف تتأكد أن منصة SentinelGRC تعمل فعليًا، وكيف تنقلها من `localhost` إلى سيرفر حقيقي.

## 1. تشغيل المشروع محليًا

### Backend

```powershell
cd C:\Users\Latee\Documents\Codex\2026-06-25\ai-powered-governance-risk-compliance-platform\backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

إذا كانت قاعدة البيانات غير موجودة أو تريد بيانات تجريبية:

```powershell
.\.venv\Scripts\python.exe -m app.seed
```

### Frontend

```powershell
cd C:\Users\Latee\Documents\Codex\2026-06-25\ai-powered-governance-risk-compliance-platform\frontend
npm.cmd run dev -- --host 127.0.0.1 --port 5173
```

افتح:

```text
http://127.0.0.1:5173/
```

بيانات الدخول التجريبية:

```text
admin@sentinelgrc.com
Sentinel@12345
```

## 2. كيف تم اختبار أنه يعمل

تم اختبار الآتي:

- `GET /health` يرجع `200`.
- تسجيل الدخول يرجع JWT token.
- `GET /api/auth/me` يرجع المستخدم الحالي.
- `GET /api/dashboard?organization_id=1` يرجع مؤشرات dashboard.
- `GET /api/assets?organization_id=1` يرجع الأصول.
- `POST /api/scans/assets/{asset_id}` يشغل scanner ويولد نتائج.
- `PATCH /api/findings/{finding_id}` يحدث حالة finding والتعيين والـ control.
- `PATCH /api/compliance/controls/{control_id}` يحدث حالة control.
- `POST /api/reports/pdf` يولد تقرير PDF.
- `POST /api/reports/excel` يولد ملف Excel.
- `POST /api/ai/assistant` يرجع تحليل AI.
- `npm.cmd run build` يبني واجهة production بنجاح.
- `python -m compileall app` يفحص backend syntax.

يمكنك تشغيل smoke test الرسمي:

```powershell
cd C:\Users\Latee\Documents\Codex\2026-06-25\ai-powered-governance-risk-compliance-platform\backend
.\.venv\Scripts\python.exe tests\smoke_test.py
```

## 3. كيف تختبر الأزرار بنفسك

1. سجل دخول.
2. افتح `Assets`.
3. اضغط `Add Asset` وأدخل hostname ثم احفظ.
4. اضغط `Scan` على asset.
5. افتح `Findings` وتأكد أن finding جديد ظهر.
6. غير status من `open` إلى `in_progress` أو `remediated`.
7. اربط finding مع control من القائمة.
8. افتح `Compliance`.
9. أضف Framework أو Control.
10. غير حالة Control إلى `compliant`.
11. ارفع Evidence بصيغة PDF أو PNG أو JPG أو XLSX أو DOCX.
12. افتح `Reports` واضغط Generate على PDF وExcel.
13. افتح `AI Assistant` واكتب سؤال ثم اضغط `Remediation Plan`.
14. افتح `Settings` وجرب تغيير الاسم أو إنشاء API Key.

## 4. تسجيل مستخدمين جدد

من شاشة الدخول اضغط:

```text
Create a new organization
```

النظام ينشئ:

- مستخدم جديد.
- Organization جديدة.
- Membership بدور `org_admin`.
- JWT token للمستخدم.

مهم: حاليًا التسجيل ينشئ شركة جديدة لكل مستخدم. إذا تريد دعوة مستخدمين لنفس الشركة، أضف لاحقًا ميزة `Invite User` أو endpoint لإضافة membership داخل organization موجودة.

## 5. كيف تخليه ليس localhost

محليًا أنت تستخدم:

```text
Frontend: http://127.0.0.1:5173
Backend:  http://127.0.0.1:8000
```

للإنتاج تحتاج:

- سيرفر backend عام مثل VPS أو Render أو Railway أو Fly.io.
- قاعدة بيانات PostgreSQL بدل SQLite.
- استضافة frontend مثل Vercel أو Netlify أو نفس VPS خلف Nginx.
- Domain مثل `app.yourdomain.com`.
- HTTPS.

### متغيرات backend للإنتاج

أنشئ `.env` داخل `backend`:

```env
APP_NAME=SentinelGRC
DATABASE_URL=postgresql+psycopg2://USER:PASSWORD@HOST:5432/DB_NAME
JWT_SECRET=replace-with-long-random-secret
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=720
OPENAI_API_KEY=your-openai-key
UPLOAD_DIR=uploads
```

### متغيرات frontend للإنتاج

أنشئ ملف:

```text
frontend/.env.production
```

واكتب:

```env
VITE_API_URL=https://api.yourdomain.com/api
```

ثم:

```powershell
cd frontend
npm.cmd run build
```

ارفع محتوى:

```text
frontend/dist
```

إلى الاستضافة.

## 6. هل هو جاهز Launch؟

هو الآن يعمل كـ MVP قوي وقابل للتجربة، لكن قبل إطلاقه لمستخدمين حقيقيين تحتاج هذه التحسينات:

- PostgreSQL بدل SQLite.
- Migrations حقيقية عبر Alembic.
- Invite users داخل نفس organization.
- Reset password وemail verification.
- Rate limiting.
- HTTPS وsecure cookies أو refresh tokens.
- Background jobs للفحص بدل تشغيله داخل request.
- Queue مثل Celery/RQ.
- تخزين evidence في S3 أو Azure Blob بدل disk محلي.
- Logging ومراقبة production.
- اختبارات unit/integration منظمة.
- صلاحيات أدق لكل endpoint.
- إعداد CORS للدومين الحقيقي فقط.

## 7. الملفات المهمة

- Backend: `backend/app`
- Frontend: `frontend/src`
- قاعدة البيانات المحلية: `backend/sentinel_grc.db`
- التقارير generated: `backend/reports`
- build الإنتاج للواجهة: `frontend/dist`
