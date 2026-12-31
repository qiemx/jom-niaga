# Jom Niaga! Pasar Malam Simulator

Game 3D berniaga di pasar malam Malaysia, dari pandangan peniaga di belakang gerai.

**Main di sini: https://qiemx.github.io/jom-niaga/**

- Lapan jualan: apam balik, keropok lekor, nasi berlauk, kuih-muih, air balang, satay, ayam gunting dan char kuey teow
- Masak, serah pesanan, kira baki, tetapkan harga, upah pekerja dan naik taraf gerai
- Rekod dan simpanan berasingan bagi setiap jualan
- Boleh dimainkan tanpa internet selepas dibuka sekali

## Install

- **Android dan komputer (Chrome, Edge):** buka link, tekan **Install app** di penjuru atas.
- **iPhone dan iPad:** buka link dalam Safari, tekan Kongsi, kemudian **Add to Home Screen**.

## Untuk pembangun

Dibina dengan Three.js r128, tanpa langkah build. Jalankan `python3 -m http.server` dalam folder ini dan buka `http://localhost:8000`.

| Fail | Isi |
|---|---|
| `aset.js` | Semua model 3D |
| `gerai.js` | Cara masak dan harga setiap jualan |
| `gerai2.js` | Empat jualan undian pemain: takoyaki, dessert cup, rojak buah dan roti John |
| `atm.js` | Mesin ATM RGB Bank (bank rekaan) dan langkah-langkahnya |
| `impian.js` | Beli rumah dan majlis kahwin, model 3D dan bayaran berperingkat |
| `rumah.js` | Masuk dan hias dalam rumah, serta ruang tamu rumah kampung |
| `bilik.js` | Bilik dan perabot untuk rumah teres dan banglo |
| `kongsi.js` | Kad gambar gerai atau rumah untuk dikongsi |
| `game.js` | Pelanggan, ekonomi, kamera dan paparan |
| `bunyi.js` | Bunyi dan muzik |
| `sw.js` | Sokongan luar talian. Naikkan `VERSI` bila menukar bunyi, fon, ikon atau Three.js |

Lesen bahan luar (Three.js, fon, bunyi) ada dalam `LESEN.txt`.
