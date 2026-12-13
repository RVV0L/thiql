# ثقل · Thiql

تطبيق ويب عربي (PWA) لخطط التمارين وتسجيل الأوزان، موجّه للمبتدئين من الرجال والنساء في السعودية.

An Arabic-first, RTL gym planning & weight-logging web app prototype for beginners.

## المزايا · Features
- **خطط جاهزة:** Full Body، Upper/Lower، Push/Pull/Legs.
- **صفحة لكل تمرين:** العضلة المستهدفة، طريقة الأداء، الخطأ الشائع، والبديل.
- **رسوم حركة متحركة مرسومة بالكود (SVG)** بدون أي صور أو فيديوهات خارجية.
- **تسجيل الجلسة** مع مؤقّت راحة.
- **استوديو الحركات (`pose-studio.html`):** يحوّل فيديو تمرين إلى شخصية متحركة باستخدام MediaPipe Pose، وكل المعالجة على جهاز المستخدم، ويصدّر JSON خفيف أو فيديو WebM.
- واجهة داكنة، RTL كاملة، وقابلة للتثبيت كتطبيق (Web App Manifest).

## التقنيات · Tech
HTML · CSS · Vanilla JavaScript · SVG · Canvas API · MediaPipe Pose · MediaRecorder API

## التشغيل · Run locally
```bash
python -m http.server 8123
```
ثم افتح <http://localhost:8123>.

## هيكل المشروع · Structure
| الملف | الوصف |
|---|---|
| `thiql-prototype.html` | النموذج الأولي للتطبيق (5 شاشات) |
| `pose-studio.html` | أداة استخراج الحركة من الفيديو |
| `pose-player.js` | مشغّل الحركة على Canvas |
| `manifest.webmanifest`, `icon.svg` | إعدادات PWA |

## خارطة الطريق · Roadmap
- [ ] تسجيل الدخول (بريد + Google) عبر Supabase مع RLS
- [ ] الاشتراكات (Moyasar)
- [ ] Service Worker للعمل بدون إنترنت
- [ ] مزامنة السجلّ بين الأجهزة

## الترخيص · License
MIT
