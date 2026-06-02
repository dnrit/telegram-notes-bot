# Telegram Notes Bot

Bot Telegram simple untuk menyimpan catatan pribadi.

## Fitur

- `/add isi catatan` untuk menambah catatan
- `/list` untuk melihat semua catatan
- `/search kata kunci` untuk mencari catatan
- `/done nomor` untuk menandai selesai / belum selesai
- `/delete nomor` untuk menghapus catatan
- `/clear` untuk menghapus semua catatan

Data disimpan lokal di file `notes.json`.

## Setup Bot Telegram

1. Buka Telegram.
2. Cari bot resmi `@BotFather`.
3. Kirim `/newbot`.
4. Isi nama bot.
5. Isi username bot, biasanya harus berakhiran `bot`, contoh: `catatanjualan_bot`.
6. Copy token yang diberikan BotFather.

## Jalankan Project

Install Node.js dulu, lalu jalankan:

```bash
npm install
```

Copy file environment:

```bash
cp .env.example .env
```

Isi `.env`:

```env
BOT_TOKEN=token_dari_botfather
```

Jalankan bot:

```bash
npm start
```

## Deploy

Versi ini memakai polling, cocok untuk:

- Laptop pribadi
- VPS
- Railway
- Render background worker
- DigitalOcean

Untuk Vercel atau Cloudflare Pages, lebih cocok dibuat versi webhook/serverless.
