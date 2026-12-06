# TIMO --- Time Management Organizer

TIMO (*Time Management Organizer*) adalah aplikasi berbasis web yang
dikembangkan untuk membantu mahasiswa mengelola tugas, pengingat, dan
jadwal kegiatan akademik secara lebih terstruktur. Aplikasi ini
menyediakan informasi tugas dalam satu tempat sehingga pengguna dapat
memantau deadline, prioritas, status pengerjaan, serta waktu pengerjaan
tugas.

Project TIMO dikembangkan oleh **Kelompok 2** sebagai bagian dari tugas
Praktikum **Pengembangan dan Operasi Perangkat Lunak (POPL)**.

## Fitur Utama

### 1. Dashboard

Menampilkan ringkasan aktivitas akademik, seperti jumlah tugas, status
penyelesaian, deadline terdekat, dan informasi pendukung untuk memantau
progres tugas.

### 2. Reminder

Menyediakan fitur pengelolaan tugas, meliputi: - Menambahkan, mengedit,
dan menghapus tugas. - Menyimpan informasi nama tugas, mata kuliah,
deadline, prioritas, dan status pengerjaan. - Mengatur jam mulai dan jam
selesai pengerjaan secara opsional. - Mencari dan memfilter tugas agar
lebih mudah ditemukan.

### 3. Schedule

Menampilkan jadwal pengerjaan tugas dalam bentuk kalender, meliputi: -
Kalender mingguan dengan pembagian hari dan waktu. - Penempatan tugas
berdasarkan tanggal serta jam mulai dan jam selesai yang diatur melalui
Reminder. - Kalender mini untuk memilih tanggal. - Daftar kegiatan
mendatang (*Upcoming Events*).

Data tugas dari Reminder dapat ditampilkan pada Schedule sehingga
pengguna lebih mudah merencanakan waktu pengerjaan.

### 4. Autentikasi Pengguna

Menyediakan proses registrasi dan login. Autentikasi menggunakan JWT
(*JSON Web Token*) yang disimpan melalui HttpOnly Cookie untuk mengelola
sesi pengguna.

## Teknologi yang Digunakan

  Bagian                     Teknologi
  -------------------------- ---------------------------------
  Frontend                   React.js, Vite, JavaScript, CSS
  UI Icon                    Lucide React
  Backend                    Node.js, Express.js
  Database                   SQLite
  Autentikasi                JWT dan HttpOnly Cookie
  Version Control            Git dan GitHub
  Container dan Web Server   Docker dan Nginx

## Struktur dan Pola Perancangan

Pada sisi frontend, TIMO menggunakan pendekatan **Component-Based
Design**, yaitu membagi antarmuka menjadi halaman dan komponen
berdasarkan tanggung jawabnya. Pendekatan ini membantu menjaga struktur
kode agar lebih terorganisir serta memudahkan pengembangan secara
kolaboratif.

Pada halaman Schedule, diterapkan pendekatan **Container--Presenter
Pattern** untuk memisahkan pengelolaan data dan logika dari penyajian
antarmuka:

-   `ScheduleContainer.jsx` bertanggung jawab mengelola state, mengambil
    data Reminder dari API, memetakan data tugas menjadi kegiatan
    kalender, serta mengatur navigasi tanggal.
-   `ScheduleView.jsx` bertanggung jawab menampilkan antarmuka kalender,
    daftar kegiatan, dan komponen visual Schedule.

Pemisahan tersebut membuat logika pengelolaan data dan tampilan lebih
mudah dikembangkan serta dipelihara.

## Persyaratan

Pastikan perangkat telah memiliki: - Node.js dan npm. - Git. - Browser
web modern.

## Cara Menjalankan Aplikasi

TIMO memiliki frontend dan backend yang dijalankan secara terpisah.

### 1. Clone Repository

``` bash
git clone https://github.com/dedeksaleha/TIMO_KLP2.git
cd TIMO_KLP2
```

### 2. Menjalankan Backend

Buka terminal pada folder backend:

``` bash
cd server
npm install
```

Buat file `.env` di dalam folder `server` dan isi konfigurasi sesuai
kebutuhan project:

``` env
PORT=3000
JWT_SECRET=isi_dengan_secret_key_milikmu
```

Jalankan backend:

``` bash
node index.js
```

Backend berjalan pada alamat:

``` text
http://localhost:3000
```

### 3. Menjalankan Frontend

Buka terminal baru pada folder utama repository:

``` bash
npm install
npm run dev
```

Buka alamat yang ditampilkan oleh Vite, biasanya:

``` text
http://localhost:5173
```

**Catatan:** Jalankan backend dan frontend secara bersamaan. Jangan
membagikan file `.env` atau nilai `JWT_SECRET` ke repository publik.
Pastikan `.env` sudah tercantum dalam `.gitignore`.

## Docker

Jika konfigurasi Dockerfile dan Nginx pada repository digunakan untuk
menjalankan versi frontend, image dapat dibuat dan dijalankan dengan
perintah berikut:

``` bash
docker build -t timo-klp2 .
docker run -d --name timo-klp2 -p 8080:80 timo-klp2
```

Kemudian buka:

``` text
http://localhost:8080
```

Perintah tersebut mengikuti konfigurasi Dockerfile yang tersedia di
repository. Untuk menjalankan aplikasi dengan backend dan database,
pastikan layanan backend serta konfigurasi koneksi API juga disiapkan.

## Anggota Kelompok

  -----------------------------------------------------------------------
  Anggota                             Kontribusi
  ----------------------------------- -----------------------------------
  Dedek Saleha                        Pengembangan halaman Dashboard

  Dara Ramadhani                      Pengembangan halaman Reminder dan
                                      standar desain UI global

  Hani Huriyah Ahmad                  Pengembangan halaman Schedule dan
                                      pengujian Docker
  -----------------------------------------------------------------------

## Repository dan Deployment

-   **GitHub:** https://github.com/dedeksaleha/TIMO_KLP2
-   **Docker Hub:** https://hub.docker.com/r/hanihuriyah/timo-klp2

## Status Pengembangan

TIMO dikembangkan secara bertahap dari project UTS Praktikum POPL menuju
pengembangan UAS. Pengembangan mencakup penyempurnaan antarmuka
pengguna, pengembangan backend dan database SQLite, autentikasi
pengguna, serta integrasi data tugas dengan tampilan Schedule.
