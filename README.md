# Ersurer Demo ve Satış Talepleri

Ersurer Yazılım ve Teknoloji için Türkçe demo sayfası, satış paneli ve sesli asistanlardan talep alan HTTP API.

## Yerelde çalıştırma

```bash
npm ci
cp .env.example .env.local
npm run dev
```

`.env.local` dosyasına en az 16 karakterlik güçlü bir `ADMIN_PASSWORD` yazın. Ana sayfa `/`, yönetim paneli `/panel` adresindedir. Yerelde `DATABASE_URL` boşsa kayıtlar `.data/` içinde saklanır.

Panel üzerinden şirket, kişi, e-posta veya telefonla arama yapılabilir. Durum filtresi ve satış aşaması güncellemeleri panelde bulunur. Tablodaki saat dilimi Türkiye'dir.

## Vercel kurulumu

1. Depoyu Vercel'de Next.js projesi olarak içe aktarın.
2. Production ortamına kalıcı PostgreSQL bağlantısını `DATABASE_URL` olarak ekleyin. Vercel Marketplace üzerinden Neon'u varsayılan `STORAGE` önekiyle bağladıysanız uygulama `STORAGE_DATABASE_URL` değişkenini de kullanabilir. İlk bağlantıda tablo otomatik oluşturulur. Bağlantı rolünün tablo oluşturabilmesi gerekir.
3. `ADMIN_PASSWORD` değişkenini ekleyin. Entegrasyon kullanılacaksa ayrıca en az 24 karakterlik rastgele bir `LEAD_API_TOKEN` ekleyin.
4. Ortam değişkenlerini ekledikten sonra yeni bir Production dağıtımı yapın. Canlı form [form.ersurer.com](https://form.ersurer.com) adresinde. Test talebi gönderin, [yönetim paneline](https://form.ersurer.com/panel) yönetici parolasıyla giriş yapın ve kaydı **Satış talepleri** listesinde doğrulayın.

## Retell veya başka bir sesli asistan

Retell'de [Custom Function](https://docs.retellai.com/build/conversation-flow/custom-function) ekleyin. İşlevi, arayan kişi demo veya geri dönüş istediğinde ve iletişim bilgileri doğrulandığında çalıştıracak şekilde yapılandırın.

- Yöntem `POST`
- Adres `https://<proje-adresi>/api/leads`
- Başlık `Authorization: Bearer <LEAD_API_TOKEN>`
- İçerik türü `application/json`
- Parametreler `name` ve `company`, bunlara ek olarak en az biri `email` veya `phone`. `useCase` ve `message` isteğe bağlı metin alanlarıdır.

Örnek parametreler

```json
{
  "name": "Deniz Yılmaz",
  "company": "Örnek AŞ",
  "email": "deniz@example.com",
  "useCase": "Gelen çağrıları karşılama",
  "message": "Demo görüşmesi istiyor."
}
```

API doğrudan JSON parametrelerini ve Retell'in `args` içinde gönderdiği parametreleri kabul eder. Başarılı istekte HTTP 201 ve `{ "id": "...", "success": true }` döner. Talepler panelde **Entegrasyon** kaynağıyla görünür. Telefon görüşmesi Retell tarafında yürütülür.

Retell ayarlarında **Payload: args only** seçeneği kapalıysa çağrı kimliği kullanılarak her görüşme için tek talep oluşturulur. Diğer entegrasyonlar yeniden denemelerde aynı `Idempotency-Key` başlığını göndererek aynı kaydı alabilir.
