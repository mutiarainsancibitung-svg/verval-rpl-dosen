# Penilaian RPL PPG — FITK UIN Jakarta

Frontend React (Vite + Tailwind CSS v3) + Cloudflare Pages Function Proxy (`/api`) yang terhubung langsung ke Google Apps Script JSON API (`../Code.gs`) dan Google Sheet existing tanpa mengubah struktur kolom maupun nama sheet.

## Struktur Pemetaan Google Sheet (Tidak Diubah)

1. **`Tim Penilai`** (header baris 1, data mulai baris 2)
   - `A`: ID Penilai
   - `B`: Nama Penilai
   - `C`: Akun Penilai
   - `D`: Password

2. **`Nilai RPL`** (header baris 1–2, data mulai baris 3)
   - `B`: Akun Peserta
   - `C`: Nama Peserta (baris kosong diabaikan)
   - `D`–`H`: Tautan dokumen (`pedagogik`, `perangkat`, `profesional`, `administrasi`, `inovasi`) — mendukung URL langsung, rich-text hyperlink, maupun rumus `HYPERLINK(...)`
   - `J`: Plotting Penilai
   - `K`–`M`: Skor Pedagogik (`90` / `80` / `70`)
   - `N`–`P`: Skor Perangkat Pembelajaran
   - `Q`–`S`: Skor Profesional
   - `T`–`V`: Skor Administrasi
   - `W`–`Y`: Skor Inovasi

3. **`Indikator`** (header baris 1, data mulai baris 2; 3 baris terisi pertama dipakai)
   - `A`: Redaksi indikator
   - `B`: Redaksi skor `90`
   - `C`: Redaksi skor `80`
   - `D`: Redaksi skor `70`

---

## Langkah 1: Pasang Backend `Code.gs` di Google Apps Script

1. Buka Google Spreadsheet Anda → **Extensions → Apps Script**.
2. Salin isi file `../Code.gs` ke editor Apps Script.
3. Buka **Project Settings → Script Properties** dan pastikan ketiga properti berikut terisi:
   - `ADMIN_USERNAME`
   - `ADMIN_PASSWORD`
   - `PROXY_SECRET` (gunakan string acak panjang, misalnya hasil generator UUID/token)
4. Simpan, lalu buka ulang Spreadsheet dan jalankan menu **Platform Penilaian RPL → Diagnosa Struktur Sheet** (bersifat *read-only*, tidak mengubah data) untuk memastikan semua sheet dan properti terbaca benar.
5. Klik **Deploy → New deployment** (atau **Manage deployments → Edit → New version**):
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Salin URL `/exec` hasil deployment.

---

## Langkah 2: Pengembangan Lokal

```bash
cd rpl-penilaian
npm install
cp .env.example .env.local
```

Pilih salah satu cara menjalankan API `/api` secara lokal:

### Opsi A — Vite Dev Server (`npm run dev`)
Tambahkan dua baris berikut pada `.env.local` (jangan di-commit):
```env
VITE_DEV_APPS_SCRIPT_URL=https://script.google.com/macros/s/.../exec
VITE_DEV_PROXY_SECRET=isi_sama_dengan_script_property_PROXY_SECRET
```
Lalu jalankan:
```bash
npm run dev
```

### Opsi B — Cloudflare Pages Local (`wrangler pages dev`)
Buat file `.dev.vars` (di-gitignore):
```env
APPS_SCRIPT_URL=https://script.google.com/macros/s/.../exec
PROXY_SECRET=isi_sama_dengan_script_property_PROXY_SECRET
```
Lalu jalankan:
```bash
npm run build
npx wrangler pages dev dist
```

---

## Langkah 3: Deploy ke GitHub & Cloudflare Pages

1. Push folder `rpl-penilaian/` ke repository GitHub.
2. Di **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**:
   - Framework preset: **Vite**
   - Build command: `npm run build`
   - Build output directory: `dist`
3. Di **Settings → Environment variables**, tambahkan dua **Secret** (untuk Production dan Preview):
   - `APPS_SCRIPT_URL` = URL `/exec` Apps Script
   - `PROXY_SECRET` = nilai yang sama persis dengan `PROXY_SECRET` di Script Properties
4. Deploy dan uji:
   - Buka `https://<domain>/api` (`GET`) → harus mengembalikan `{"ok":true,"service":"rpl-penilaian-proxy"}`.
   - Buka `/` untuk portal penilai dan `/admin` untuk portal admin, lalu lakukan refresh browser pada `/admin` untuk memastikan `public/_redirects` bekerja.
