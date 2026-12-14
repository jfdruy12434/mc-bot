# بوت ماين كرافت 24/7 (للرفع على Render مجاناً)

البوت يدخل سيرفرك على Aternos ويبقى متصلاً، ويعيد الاتصال تلقائياً إذا انقطع.

## الخطوات

### 1) ارفع الملفات على GitHub
1. أنشئ حساباً على https://github.com إن لم يكن عندك.
2. أنشئ مستودعاً جديداً (New repository) باسم مثل `mc-bot`.
3. ارفع الملفات: `bot.js` و `package.json` و `render.yaml` و `.gitignore`
   (من زر Add file ثم Upload files).

### 2) انشئ الخدمة على Render
1. سجّل في https://render.com (يمكن بحساب GitHub).
2. اضغط New ثم **Web Service**، واختر المستودع.
3. تأكد من الإعدادات:
   - Runtime: Node
   - Build Command: `npm install`
   - Start Command: `node bot.js`
   - Instance Type: Free
4. من Environment تأكد من القيم:
   - `MC_HOST` = `smp1-MhBq.aternos.me`
   - `MC_PORT` = `56537`
   - `MC_USERNAME` = اسم البوت
   - `MC_AUTH` = `offline` (أو `microsoft` إذا كان السيرفر أصلياً)
   - `MC_VERSION` = إصدار السيرفر (اختياري)
5. اضغط Create Web Service.

### 3) ثبّت المراقبة حتى لا ينام
الخطة المجانية تنام عند عدم وجود زيارات، والبوت يرسل Ping لنفسه كل 4 دقائق، لكن الأفضل إضافة مراقب خارجي:
1. سجّل في https://uptimerobot.com
2. Add New Monitor ثم نوعه HTTP(s)
3. ضع رابط خدمتك من Render (مثل `https://mc-bot.onrender.com`)
4. الفاصل 5 دقائق.

## مهم
- **شغّل سيرفر Aternos أولاً** من الموقع، البوت لا يستطيع تشغيله.
- أضف اسم البوت للـ whitelist إذا كانت مفعّلة.
- Aternos قد يحظر البوت بحجة AFK، فإذا اختفى ارفع الحظر عنه من لوحة Aternos.
- الخطة المجانية على Render محدودة بساعات شهرياً، وقد تتغير شروطها، فتأكد منها في الموقع.
- إذا ظهرت رسالة أن الحساب غير مصرح به، فالسيرفر أصلي: غيّر `MC_AUTH` إلى `microsoft`.
