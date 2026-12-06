# TIMO (Time Management Organizer)

TIMO merupakan aplikasi berbasis web yang dikembangkan untuk membantu mahasiswa mengelola tugas, pengingat, dan jadwal kegiatan akademik secara lebih terstruktur. Aplikasi ini memudahkan pengguna dalam memantau deadline, prioritas tugas, status pengerjaan, serta jadwal kegiatan akademik.

Project ini dikembangkan oleh **Kelompok 2** untuk memenuhi tugas Praktikum **Pengembangan dan Operasi Perangkat Lunak (POPL)**.

## Fitur Utama

### 1. Dashboard
Menampilkan ringkasan aktivitas akademik pengguna, seperti jumlah tugas, tugas yang telah selesai, tugas yang belum selesai, deadline terdekat, dan progres pengerjaan tugas.

### 2. Reminder
Menyediakan fitur untuk mengelola tugas perkuliahan, meliputi:
- Menambahkan, mengedit, dan menghapus tugas.
- Menampilkan nama tugas, mata kuliah, deadline, prioritas, dan status pengerjaan.
- Mengatur jam mulai dan jam selesai pengerjaan tugas secara opsional.
- Melakukan pencarian dan filter tugas berdasarkan nama, mata kuliah, status, dan prioritas.

### 3. Schedule
Menampilkan jadwal pengerjaan tugas dalam bentuk kalender, meliputi:
- Kalender mingguan dengan pembagian hari dan waktu.
- Menampilkan tugas berdasarkan tanggal dan jam yang diatur melalui Reminder.
- Kalender mini untuk memilih tanggal.
- Daftar kegiatan yang akan datang (*Upcoming Events*).

Data tugas dari Reminder dapat ditampilkan secara otomatis pada Schedule sehingga pengguna lebih mudah merencanakan waktu pengerjaan tugas.

### 4. Autentikasi Pengguna
Menyediakan fitur registrasi dan login untuk mengelola akses pengguna. Sistem autentikasi menggunakan JWT (*JSON Web Token*) dan HttpOnly Cookie untuk mengelola sesi pengguna.

## Teknologi yang Digunakan

### Frontend
- **React.js** – Membangun antarmuka aplikasi berbasis komponen.
- **Vite** – Menjalankan server pengembangan dan proses build aplikasi.
- **JavaScript** – Mengatur logika dan interaksi aplikasi.
- **CSS** – Mengatur tampilan, warna, tata letak, dan responsivitas.
- **Lucide React** – Menyediakan ikon pada antarmuka aplikasi.

### Backend dan Database
- **Node.js** – Menjalankan JavaScript pada sisi server.
- **Express.js** – Mengelola backend dan menyediakan API.
- **SQLite** – Menyimpan dan mengelola data aplikasi.
- **JWT dan HttpOnly Cookie** – Mendukung autentikasi dan pengelolaan sesi pengguna.

### Version Control dan Deployment
- **Git dan GitHub** – Mengelola versi kode dan mendukung kolaborasi antaranggota tim.
- **Docker** – Mengemas aplikasi ke dalam container.
- **Nginx** – Digunakan sebagai web server untuk menjalankan aplikasi frontend dalam container.

## Design Pattern

TIMO menerapkan pendekatan **Component-Based Design**, yaitu membagi antarmuka aplikasi menjadi beberapa halaman dan komponen berdasarkan fungsinya. Pendekatan ini membuat struktur kode lebih terorganisir dan memudahkan pengembangan setiap bagian aplikasi.

Pada halaman Schedule, digunakan pendekatan **Container–Presenter Pattern** untuk memisahkan logika pengelolaan data dengan tampilan antarmuka.

- **ScheduleContainer.jsx:** Bertanggung jawab mengelola state, mengambil data tugas dari API, memproses data menjadi kegiatan kalender, dan mengatur navigasi tanggal.
- **ScheduleView.jsx:** Bertanggung jawab menampilkan antarmuka kalender, daftar kegiatan, dan komponen visual pada halaman Schedule.

## Cara Menjalankan Project

### Persyaratan
Pastikan perangkat telah memiliki:
- Node.js dan npm.
- Git.
- Browser web modern.

### 1. Clone Repository

```bash
git clone https://github.com/dedeksaleha/TIMO_KLP2.git
cd TIMO_KLP2
```

### 2. Menjalankan Backend

Masuk ke folder server:

```bash
cd server
npm install
```

Buat file `.env` di dalam folder `server`, kemudian isi konfigurasi berikut:

```env
PORT=3000
JWT_SECRET=isi_dengan_secret_key_lokal
```

Jalankan backend:

```bash
node index.js
```

Backend berjalan pada alamat:

```text
http://localhost:3000
```

### 3. Menjalankan Frontend

Buka terminal baru pada folder utama project, kemudian jalankan:

```bash
npm install
npm run dev
```

Buka alamat yang ditampilkan oleh Vite, biasanya:

```text
http://localhost:5173
```

**Catatan:** Backend dan frontend harus dijalankan secara bersamaan agar aplikasi dapat berfungsi dengan baik. Jangan mengunggah file `.env` atau nilai `JWT_SECRET` ke repository publik. Pastikan file `.env` sudah tercantum dalam `.gitignore`.

## Menjalankan dengan Docker

Jika konfigurasi Dockerfile dan Nginx tersedia pada repository, buat image dengan perintah:

```bash
docker build -t timo-klp2 .
```

Jalankan container:

```bash
docker run -d --name timo-klp2 -p 8080:80 timo-klp2
```

Aplikasi frontend dapat diakses melalui:

```text
http://localhost:8080
```

**Catatan:** Docker dijalankan sesuai konfigurasi Dockerfile yang tersedia. Backend tetap perlu dijalankan dan dikonfigurasi secara terpisah jika belum termasuk dalam container.

## Anggota Kelompok

| No. | Nama Anggota | Kontribusi |
|---|---|---|
| 1 | Dedek Saleha | Pengembangan halaman Dashboard |
| 2 | Dara Ramadhani | Pengembangan halaman Reminder dan standar desain UI global |
| 3 | Hani Huriyah Ahmad | Pengembangan halaman Schedule dan pengujian Docker |

## Repository

- **GitHub:** https://github.com/dedeksaleha/TIMO_KLP2
- **Docker Hub:** https://hub.docker.com/r/hanihuriyah/timo-klp2

---

**TIMO – Time Management Organizer**

Dikembangkan oleh **Kelompok 2**  
Praktikum Pengembangan dan Operasi Perangkat Lunak (POPL)
