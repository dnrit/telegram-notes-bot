import 'dotenv/config';
import { Telegraf } from 'telegraf';
import fs from 'fs';
import path from 'path';

const BOT_TOKEN = process.env.BOT_TOKEN;
const DB_FILE = path.resolve('notes.json');

if (!BOT_TOKEN) {
  console.error('BOT_TOKEN belum diisi. Copy .env.example menjadi .env lalu isi token dari BotFather.');
  process.exit(1);
}

const bot = new Telegraf(BOT_TOKEN);

function loadDB() {
  if (!fs.existsSync(DB_FILE)) return { users: {} };
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch {
    return { users: {} };
  }
}

function saveDB(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

function getUserNotes(userId) {
  const db = loadDB();
  if (!db.users[userId]) db.users[userId] = [];
  saveDB(db);
  return db.users[userId];
}

function setUserNotes(userId, notes) {
  const db = loadDB();
  db.users[userId] = notes;
  saveDB(db);
}

function formatDate(dateString) {
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta'
  }).format(new Date(dateString));
}

bot.start((ctx) => {
  ctx.reply(
`Halo ${ctx.from.first_name || 'bro'} 👋

Ini Notes Bot simple.

Perintah:
/add isi catatan
/list
/search kata kunci
/done nomor
/delete nomor
/clear
/help

Contoh:
/add Bayar hosting malam ini
/search hosting`
  );
});

bot.help((ctx) => {
  ctx.reply(
`Daftar perintah:

/add isi catatan
Tambah catatan baru.

/list
Lihat semua catatan.

/search kata kunci
Cari catatan tertentu.

/done nomor
Tandai catatan selesai/belum selesai.

/delete nomor
Hapus catatan berdasarkan nomor.

/clear
Hapus semua catatan.`
  );
});

bot.command('add', (ctx) => {
  const userId = String(ctx.from.id);
  const text = ctx.message.text.replace('/add', '').trim();

  if (!text) {
    return ctx.reply('Isi catatannya dulu bro. Contoh: /add Bayar domain malam ini');
  }

  const notes = getUserNotes(userId);
  notes.unshift({
    id: Date.now(),
    text,
    done: false,
    createdAt: new Date().toISOString()
  });

  setUserNotes(userId, notes);
  ctx.reply(`✅ Catatan ditambahkan:\n${text}`);
});

bot.command('list', (ctx) => {
  const userId = String(ctx.from.id);
  const notes = getUserNotes(userId);

  if (notes.length === 0) {
    return ctx.reply('Belum ada catatan. Tambahkan dengan: /add isi catatan');
  }

  const message = notes
    .map((note, index) => {
      const status = note.done ? '✅' : '📝';
      return `${index + 1}. ${status} ${note.text}\n   ${formatDate(note.createdAt)}`;
    })
    .join('\n\n');

  ctx.reply(`Catatan kamu:\n\n${message}`);
});

bot.command('search', (ctx) => {
  const userId = String(ctx.from.id);
  const keyword = ctx.message.text.replace('/search', '').trim().toLowerCase();

  if (!keyword) {
    return ctx.reply('Masukkan kata kunci. Contoh: /search domain');
  }

  const notes = getUserNotes(userId);
  const results = notes.filter(note => note.text.toLowerCase().includes(keyword));

  if (results.length === 0) {
    return ctx.reply(`Tidak ada catatan yang cocok dengan: ${keyword}`);
  }

  const message = results
    .map((note, index) => {
      const status = note.done ? '✅' : '📝';
      return `${index + 1}. ${status} ${note.text}\n   ${formatDate(note.createdAt)}`;
    })
    .join('\n\n');

  ctx.reply(`Hasil pencarian "${keyword}":\n\n${message}`);
});

bot.command('done', (ctx) => {
  const userId = String(ctx.from.id);
  const number = Number(ctx.message.text.replace('/done', '').trim());
  const notes = getUserNotes(userId);

  if (!number || number < 1 || number > notes.length) {
    return ctx.reply('Nomor catatan tidak valid. Cek dulu dengan /list');
  }

  const note = notes[number - 1];
  note.done = !note.done;
  setUserNotes(userId, notes);

  ctx.reply(`${note.done ? '✅ Selesai' : '📝 Belum selesai'}:\n${note.text}`);
});

bot.command('delete', (ctx) => {
  const userId = String(ctx.from.id);
  const number = Number(ctx.message.text.replace('/delete', '').trim());
  const notes = getUserNotes(userId);

  if (!number || number < 1 || number > notes.length) {
    return ctx.reply('Nomor catatan tidak valid. Cek dulu dengan /list');
  }

  const removed = notes.splice(number - 1, 1)[0];
  setUserNotes(userId, notes);

  ctx.reply(`🗑️ Catatan dihapus:\n${removed.text}`);
});

bot.command('clear', (ctx) => {
  const userId = String(ctx.from.id);
  setUserNotes(userId, []);
  ctx.reply('Semua catatan sudah dihapus.');
});

bot.on('text', (ctx) => {
  ctx.reply('Gunakan /add untuk menambah catatan, atau /help untuk lihat perintah.');
});

bot.launch();
console.log('Telegram Notes Bot sedang berjalan...');

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
