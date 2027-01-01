const express = require('express');
const path = require('path');
const app = express();
app.use(express.json());

app.get('/health', (req, res) => res.json({ ok: true }));

// وب‌هوک تلگرام: اول سریع 200 می‌دهیم، بعد پردازش می‌کنیم
app.post('/telegram', async (req, res) => {
    const secret = req.header('x-telegram-bot-api-secret-token');
    if (process.env.TELEGRAM_WEBHOOK_SECRET && secret !== process.env.TELEGRAM_WEBHOOK_SECRET) {
        return res.status(401).send('unauthorized');
    }
    res.sendStatus(200);
    try {
        const msg = req.body?.message;
        if (!msg?.text) return;
        const reply = msg.text.startsWith('/start')
            ? 'سلام! ربات وصل شد ✅'
            : 'پیامتو گرفتم: ' + msg.text;
        await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: msg.chat.id, text: reply })
        });
    } catch (e) { console.error(e); }
});

// سایت استاتیک: مسیر را با hosting.public در firebase.json یکی کن
// اگر فایل‌های سایت در پوشه public/ یا dist/ هستند، همان را اینجا بگذار
app.use(express.static(path.join(__dirname, 'public')));

const port = process.env.PORT || 10000;
app.listen(port, '0.0.0.0', () => console.log('listening on', port));