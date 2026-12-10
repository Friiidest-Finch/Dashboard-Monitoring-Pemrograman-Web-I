# Sentinel Monitoring Dashboard

Dashboard monitoring infrastruktur untuk project akademik, dibuat dengan HTML, CSS, Bootstrap 5, JavaScript, dan Node.js. Tidak menggunakan database.

## Fitur
- Ringkasan jumlah perangkat, CPU, memori, throughput jaringan, dan health score.
- Grafik performa CPU, memory, dan network yang dapat diperbarui.
- Tabel 15 perangkat contoh dengan status, resource, pagination, dan detail perangkat.
- Alert center untuk perangkat berstatus warning/critical.
- Export laporan perangkat ke CSV.
- Layout responsive untuk desktop dan mobile.
- API Node.js: `/api/health` dan `/api/metrics`.
- Konfigurasi Vercel sudah tersedia.

## Catatan data
Semua nama perangkat, alamat IP, alert, status, dan metrik pada dashboard merupakan data simulasi. Website ini belum terhubung ke perangkat monitoring sungguhan. Data metrik pada endpoint API juga bersifat demo dan tidak disimpan ke database.

## Menjalankan secara lokal
Butuh Node.js 18+.
```bash
npm start
```
Buka http://localhost:3000.

## Deploy ke Vercel
1. Ekstrak ZIP.
2. Upload isi folder project ke repository GitHub baru.
3. Buka https://vercel.com/new dan import repository.
4. Pilih Framework Preset `Other`.
5. Gunakan konfigurasi `vercel.json` yang sudah disertakan, lalu klik Deploy.
6. Buka URL `.vercel.app` yang diberikan.
7. Uji backend pada `/api/health` dan `/api/metrics`.

Alternatif: install Vercel CLI lalu jalankan `npx vercel` dari root project.

## Stack
- Frontend: HTML5, CSS3, Bootstrap 5.3, vanilla JavaScript.
- Backend: Node.js Serverless Functions.
- Local development: server HTTP Node.js (`server.js`).
- Hosting: Vercel.
- Database: tidak ada.
