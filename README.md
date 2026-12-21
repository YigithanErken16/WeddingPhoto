# Düğün Fotoğraf Paylaşım Uygulaması

[![CI](https://github.com/YigithanErken16/WeddingPhoto/actions/workflows/ci.yml/badge.svg)](https://github.com/YigithanErken16/WeddingPhoto/actions/workflows/ci.yml)

Düğün misafirlerinin çektiği fotoğrafları tek albümde toplayan web uygulaması. Misafir masadaki QR kodu okutur, adını yazar ve fotoğraflarını yükler. Uygulama indirmek ya da üye olmak gerekmez.

Bu projeyi abimin düğünü için geliştirdim ve Temmuz 2026'da düğünde kullandık. Canlı sürüm artık yayında değil. Aşağıdaki görsellerde misafir isimleri ve fotoğraflar örnektir.

*A photo sharing web app for wedding guests, built with Spring Boot and React and used at a real wedding in July 2026.*

![Ana sayfa](docs/ana-sayfa.png)

| Misafir albümü | Tam ekran görünüm |
|---|---|
| ![Misafir albümü](docs/album.png) | ![Tam ekran görünüm](docs/lightbox.png) |

![Mobil görünüm](docs/mobil.png)

## Özellikler

- QR kodla paylaşım
- Tek seferde 20 fotoğrafa kadar yükleme. Fotoğraflar gönderilmeden önce tarayıcıda küçültülür.
- Yükleyen kişiye göre otomatik albümler
- Beğeni ve "En Beğenilenler" albümü
- Klavye ve kaydırma destekli tam ekran görünüm
- Şifreyle fotoğraf silme ve tüm arşivi ZIP olarak indirme

## Teknolojiler

| Katman | Kullanılanlar |
|---|---|
| Backend | Java 21, Spring Boot 4, Spring Data JPA |
| Veritabanı | PostgreSQL |
| Fotoğraf depolama | Cloudinary |
| Frontend | React 19, Vite, Axios |
| Test ve CI | JUnit, Mockito, GitHub Actions |

Fotoğraf dosyaları Cloudinary'de, bilgileri (yükleyen, adres, beğeni sayısı) PostgreSQL'de tutulur.

## Kurulum

Gerekenler: Java 21, Node.js 22, PostgreSQL ve ücretsiz bir [Cloudinary](https://cloudinary.com) hesabı.

**1. Veritabanı**

```sql
CREATE DATABASE wedding_photo;
```

**2. Backend**

`src/main/resources/application.properties.example` dosyasını aynı klasöre `application.properties` adıyla kopyalayın. Veritabanı, Cloudinary ve admin şifresi alanlarını doldurup çalıştırın:

```bash
./mvnw spring-boot:run
```

**3. Frontend**

`wedding-frontend/.env.example` dosyasını `.env` adıyla kopyalayın. Çiftin adını ve tarihi yazıp çalıştırın:

```bash
cd wedding-frontend
npm install
npm run dev
```

Uygulama http://localhost:5173 adresinde açılır.

Telefondan denemek için `npm run dev -- --host` kullanın ve telefonda görünen adresi `app.cors.allowed-origins` ayarına ekleyin.

## API

Tüm adresler `/rest/api/photo` ile başlar.

| Metot | Adres | Açıklama |
|---|---|---|
| `POST` | `/upload` | Fotoğraf yükler (`file`, `uploaderName`) |
| `GET` | `/list` | Tüm fotoğrafları listeler |
| `POST` | `/like/{id}` | Beğenir |
| `POST` | `/unlike/{id}` | Beğeniyi geri alır |
| `DELETE` | `/delete/{id}` | Fotoğrafı siler (şifre gerekir) |
| `GET` | `/download-all` | Arşivi ZIP olarak indirir (şifre gerekir) |

Şifre gereken isteklerde şifre `X-Admin-Password` başlığıyla gönderilir.

## Testler

```bash
./mvnw test
```

## Bilinen sınırlar

- Misafir girişi yoktur, site adresini bilen herkes fotoğrafları görebilir.
- Beğeniler tarayıcıda tutulur, aynı kişi farklı cihazlardan tekrar beğenebilir.

## Geliştiren

[Yiğithan Erken](https://www.linkedin.com/in/yigithan-erken)
