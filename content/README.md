# İçerik ve Soru Ekleme Rehberi

Bu klasördeki JSON dosyalarını doğrudan GitHub web arayüzünden düzenleyerek veya yeni dosya ekleyerek siteye içerik ekleyebilirsin. Hiçbir TypeScript dosyasına dokunman gerekmez.

## Klasör Yapısı

- `categories.json`: Kategoriler (TYT & YKS, KPSS, Ehliyet vb.)
- `questions/*.json`: Tüm sorular. Her dosya **dizi** (`[...]`) veya **tek soru nesnesi** (`{...}`) olabilir. `_` ile başlayan dosyalar (ör. `_ornek.json`) build sırasında yok sayılır.
- `presets.json`: Ana sayfadaki hazır mini test kartları
- `faqs.json`: Ana sayfadaki sık sorulan sorular (`FAQPage` JSON-LD şemasına da otomatik eklenir)

## Yeni Soru Ekleme

İlgili kategori dosyasını (ör. `content/questions/tyt-yks.json`) açıp listenin sonuna yeni bir kayıt ekle veya `content/questions/yeni-soru.json` şeklinde yeni bir dosya oluştur:

```json
{
  "id": "q-19",
  "slug": "tyt-ornek-soru-slug",
  "code": "TYT-TR-105",
  "categorySlug": "tyt-yks",
  "topic": "Yazım Kuralları",
  "difficulty": "Kolay",
  "title": "Soru başlığı (SEO ve Open Graph başlığı)",
  "prompt": "Soru metni burada yer alır.",
  "options": [
    { "key": "A", "text": "Birinci seçenek" },
    { "key": "B", "text": "İkinci seçenek" },
    { "key": "C", "text": "Üçüncü seçenek" },
    { "key": "D", "text": "Dördüncü seçenek" },
    { "key": "E", "text": "Beşinci seçenek" }
  ],
  "correctKey": "B",
  "shortAnswer": "Doğru cevap B: Kısa özet açıklama.",
  "explanation": "Adım adım detaylı çözüm metni.",
  "keyTakeaway": "Akılda kalacak kısa kural veya ipucu.",
  "sourceLabel": "TümSorular",
  "estimatedSeconds": 40,
  "views": 100,
  "solveRate": 75,
  "updatedAt": "2026-12-22",
  "tags": ["tyt", "türkçe", "yazım kuralları"]
}
```

> İsteğe bağlı olarak paragraf/öncül metni için `"passage": "..."` alanı ekleyebilirsin.

## Yerel Doğrulama

Push öncesi JSON hatası, tekrarlanan `slug`/`id` veya eksik alan kontrolü için:

```bash
npm run validate:content
```

## Otomatik Yayınlama (Workers'sız)

Cloudflare Pages projesini bu GitHub reposuna bağladığında (`Build command: npm run build`, `Output directory: out`, Environment variable: `NEXT_PUBLIC_SITE_URL=https://tumsorular.pages.dev`), GitHub'a eklediğin her yeni soru otomatik olarak:

- `/soru/[slug]` statik HTML sayfasını
- `QAPage` ve `BreadcrumbList` JSON-LD şemasını
- `/soru/[slug]/opengraph-image` PNG kartını
- güncel `sitemap.xml` dosyasını

üretip yayına alır.
