# Kendaraanku REST API

REST API berbasis Node.js (Express) + Sequelize ORM + PostgreSQL (Supabase) untuk aplikasi mobile Android **Kendaraanku**.

## Cara Menjalankan

1. Salin `.env.example` menjadi `.env`, lalu isi `DATABASE_URL` dari Supabase (Session Pooler port 5432) serta `JWT_ACCESS_SECRET` dan `JWT_REFRESH_SECRET`.
2. Pasang dependensi:
   ```bash
   npm install
   ```
3. Jalankan server (tabel database akan otomatis disinkronkan oleh Sequelize melalui `sequelize.sync()`):
   ```bash
   npm start
   ```
   Endpoint kesehatan: `GET http://localhost:3000/health`
