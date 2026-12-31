# DenkTask Web Arayuzu

## Kurulum ve Calistirma

```bash
npm ci
npm run dev
```

Uygulama http://localhost:5173 adresinde acilir.

## Demo ve sunucu modu

| Komut | Giriş ve hane verisi |
|---|---|
| `npm run dev`, `npm run build` | Demo: veri yalnızca tarayıcıda durur, şifre kontrol edilmez ve kaydedilmez |
| `npm run dev:server`, `npm run build:server` | Gerçek sunucu: `/api` istekleri backend'e gider |

`dev:server`, `/api` isteklerini `http://127.0.0.1:8081` adresindeki backend'e yönlendirir.
Demoda örnek hesap `ada@universite.edu.tr`, örnek davet kodu `DENK26`.
Giriş ve hane dışındaki ekranlar iki modda da örnek veri kullanır.

## Giriş ve hane API sözleşmesi (öneri)

Bu uçlar backend'de henüz yok. Arayüz aşağıdaki biçime göre yazıldı; kesinleşince
`src/services/serverApi.ts` ve `src/types/session.ts` güncellenir.

| İstek | Gövde | Başarılı yanıt | Hata kodları |
|---|---|---|---|
| `POST /api/auth/register` | `{ name, email, password }` | `Session` | 400, 409 e-posta kayıtlı |
| `POST /api/auth/login` | `{ email, password }` | `Session` | 400, 401 |
| `GET /api/auth/me` | yok | `Session` | 401 giriş yok |
| `POST /api/auth/logout` | yok | 204 | 401 |
| `POST /api/households` | `{ name }` | `Household` | 400, 401, 409 zaten üye |
| `POST /api/households/join` | `{ inviteCode }` | `Household` | 400, 401, 404 kod yok, 409 zaten üye |

```ts
Session   = { user: { id, name, email }, household: Household | null }
Household = { id, name, inviteCode, members: [{ userId, name, email, role: 'ADMIN' | 'MEMBER' }] }
```

Oturum `HttpOnly` çerezle taşınır; arayüz token saklamaz. Sunucu `XSRF-TOKEN` çerezi verirse
arayüz değerini `X-XSRF-TOKEN` başlığında geri gönderir.
