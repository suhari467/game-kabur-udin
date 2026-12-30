# game-kabur-udin

**Kabur, Udin!** Game lari 3D tanpa akhir bernuansa Indonesia. Udin ketahuan metik mangga dan dikejar Pak RT lewat kampung, kota, sawah, dan pantai.

## Main di browser

Buka `index.html`. Tidak perlu internet dan tidak ada yang perlu dipasang.

| Berkas | Isi |
|---|---|
| `index.html`, `gaya.css` | Halaman dan tampilan |
| `game.js` | Aturan main, lintasan, kamera, toko, misi |
| `seni.js` | Semua gambar dan model 3D |
| `suara.js` | Musik dan efek suara |
| `pustaka/` | three.js (MIT), huruf Chango dan Baloo 2 (OFL) |
| `android/` | Pembungkus aplikasi Android |

## Aplikasi Android

Folder `android/` membungkus berkas game di atas. Berkasnya disalin otomatis setiap build, jadi cukup ubah game di akar repo.
Butuh JDK 17+ dan Android SDK 36, atau buka folder `android/` di Android Studio.

```
cd android
./gradlew assembleRelease    # APK: app/build/outputs/apk/release/app-release.apk
./gradlew bundleRelease      # AAB untuk Play Store: app/build/outputs/bundle/release/
```

Tanpa kunci rilis, hasilnya ditandatangani kunci debug komputer itu: cukup untuk dicoba, tetapi tidak diterima Play Store.

### Kunci rilis

Buat sekali, simpan cadangannya, dan jangan pernah masukkan ke repo:

```
keytool -genkeypair -v -keystore kabur-udin.jks -alias udin -keyalg RSA -keysize 4096 -validity 10000
```

Lalu buat `android/keystore.properties` (sudah diabaikan git; `storeFile` relatif terhadap folder `android/`):

```
storeFile=kabur-udin.jks
storePassword=...
keyAlias=udin
keyPassword=...
```

Setiap rilis baru, naikkan `versionCode` di `android/app/build.gradle`.
