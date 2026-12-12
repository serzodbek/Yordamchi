# Yordamchi — backend fayllari

## Fayllar
- `bot.py` — asosiy Telegram bot va aiohttp API.
- `userbot.py` — ixtiyoriy Avto xabar moduli (Telethon).
- `premium.py` — premium emoji yordamchi moduli.
- `owner.js` — faqat bot egasi uchun boshqaruv paneli skripti.
- `requirements.txt` va `Procfile` — Railway sozlamalari.

## Muhim
Siz yuborgan materiallar ichida `index.html` bo'lmagani sababli bu paketda frontend sahifasi yo'q. `bot.py` bosh sahifani `index.html` dan ochadi; shu faylni qayta yubormaguningizcha Web App interfeysi to'liq ishga tushmaydi. `owner.js` PDF ichidan tiklandi va sintaksis tekshiruvidan o'tdi.

`premium.py` esa asl nusxa ko'rinmagani uchun botdagi chaqiruvlarga mos yordamchi modul sifatida qayta yozildi.

## Railway Variables
- `BOT_TOKEN` — majburiy.
- `WEBAPP_URL` — Railway domeni (`https://...`).
- `API_ID`, `API_HASH` — Avto xabar uchun ixtiyoriy.
- `SECRET_KEY` — Avto xabar sessiyalarini shifrlash uchun. Uni doimiy saqlang; o'zgartirish eski sessiyalarni ocholmaslikka olib kelishi mumkin.
- `DATA_DIR=/data` — Railway Volume ulangan bo'lsa.

## Ishga tushirish
`pip install -r requirements.txt` va `python bot.py`.

Python fayllari `py_compile` bilan, `owner.js` esa Node.js sintaksis tekshiruvi bilan tekshirildi. Telegram tokeni va Railway muhiti bo'lmagani sababli jonli Telegram ishga tushirish sinovi bajarilmadi.
