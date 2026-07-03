# KiraPass OS — Architecture Freeze v1 Final

**Durum:** Resmi | Dondurulmuş | Production Hazır  
**Versiyon:** v1 Final  
**İlk Yayın:** 2026-07-02 (v1.0)  
**Final:** 2026-07-02 (v1 Final)  
**Yazar:** Permanent CTO (Claude Web)  
**Onay:** Founder İmzası Bekleniyor  
**Kaynak:** Gerçek kod analizi (kirapass-os + kirapass-web) + AIOS P1–P10 + Founder Manifesto  

**Versiyon Geçmişi:** v1.0 (ilk taslak) → v1.1 (Trust Infrastructure + Partner + Future Vision) → v1 Final (Data Ownership + AI Sınırı + Acceptance Statement)

---

> Bu belge KiraPass OS'un mevcut durumunu dondurur.  
> Yeni özellik tasarlamaz. Yeni teknoloji önermez. Vizyon değiştirmez.  
> Bundan sonraki tüm sprintler bu belgeye bağlıdır.

---

## BÖLÜM 1 — Executive Summary

**Neden var?**  
KiraPass OS, bugüne kadar yapılan tüm mühendislik yatırımını, mimari kararları ve ürün sınırlarını tek bir değişmez belgede resmileştirmek için bu dokümanı yayımlamaktadır.

**Neden önemlidir?**  
Belge olmaksızın her yeni geliştirici, AI agent veya sprint, önceki kararları yeniden sorgulamak zorunda kalır. Bu hem zaman hem token israfıdır. Freeze belgesi bu soruyu kalıcı olarak yanıtlar: "Bu nasıl çalışıyor ve neden böyle çalışıyor?"

**Gelecekte hangi kararları sınırlar?**  
Bu belge onaylandıktan sonra mimari layer'ı değiştiren her karar Founder onayı gerektirir. Extension ve addition serbesttir; replacement yasaktır.

**Mevcut Durum (Koddan Doğrulanmış):**

```
Backend:    NestJS 10 · Prisma 5.22 · PostgreSQL (Railway)
Frontend:   Next.js 16 · React 19 · TailwindCSS v4 (Vercel)
Migrations: 14 (add_refresh_tokens → add_messaging)
Durum:      V1 canlı, çift repo, kanıtlanmış izolasyon
```

---

## BÖLÜM 2 — Product Definition

**Resmi Tanım:**

> KiraPass, Türkiye'deki kira ilişkilerinin güven, itibar ve operasyon katmanını oluşturan  
> **Rental Trust Infrastructure (RTI)**'dır.  
> Yazılım modülleri bu altyapının görünen parçalarıdır.

KiraPass bir emlak yönetim yazılımı değildir.  
KiraPass bir kira takip uygulaması değildir.  
KiraPass bir CRM değildir.  
KiraPass bir ilan platformu değildir.  
KiraPass bir ödeme uygulaması değildir.  
KiraPass bir mesajlaşma servisi değildir.

KiraPass, kiralama ilişkisindeki her paydaşın diğerine güvenebilmesi için gereken veri katmanını, itibar geçmişini ve işlem izini üreten, saklayan ve taşıyan dijital altyapıdır. Fiziksel altyapı (elektrik, su) nasıl bağımsız hizmetlerin üzerine inşa edildiği zemini oluşturuyorsa, KiraPass da kiralama ekosistemindeki güvenin üzerine inşa edildiği zemini oluşturur.

KiraPass güveni *satan* değil, güveni *mümkün kılan* platformdur.

**Neden önemlidir?**  
Bu tanım özellik kararlarının kalıcı filtresidir. Bir öneri RTI tanımına uymuyorsa mimari kapsamın dışındadır.

**Gelecekte hangi kararları sınırlar?**  
KiraPass asla salt bir ilan platformuna, salt bir ödeme sistemine veya salt bir CRM'e dönüşemez. Tüm ticari ortaklıklar (sigorta, banka, hukuk) bu altyapı üzerine konumlanır; altyapıyı onu kullananların yerine geçemez.

---

**Platform Evrim Modeli (Mental Model):**

```
Bu katmanlar ürün roadmap'i değildir.
Bunlar platformun evrim sırasıdır.
Hiçbir katman öncekinin yerine geçmez.
Her katman önceki katmanın üzerine inşa edilir.

Katman 1 — Property Layer
  Fiziksel varlıkların platforma kaydı.
  Mülk, birim, mal sahibi.

Katman 2 — Lease Layer
  Sözleşme ve kiracı ilişkisinin yönetimi.
  Kira takvimi, ödeme takibi, iş akışı.

Katman 3 — Communication Layer
  İlişki geçmişi, kanıt ve davranış verisi üretimi.
  Mesajlaşma, belge, bildirim.

Katman 4 — Trust Layer
  Davranış tutarlılığının ölçülmesi.
  Trust Score, ScoreEvent, badge sistemi.

Katman 5 — Reputation Layer
  Taşınabilir itibarın inşası.
  Tenant Public Profile, LeaseReview,
  çapraz-ajans geçmiş.

Katman 6 — Marketplace Layer
  Güven temelli eşleşme.
  Kiracı ↔ Ev Sahibi, doğrudan bağlantı.

Katman 7 — Partner Ecosystem
  Altyapı üzerine inşa edilen ürünler.
  Sigorta, finans, hukuk, hizmet.

Katman 8 — National Rental Infrastructure
  Türkiye genelinde kiralama ilişkilerinin
  referans güven katmanı.
```

---

**Paydaş Mimarisi:**

| Katman | Paydaş | Rolü | V1 Durumu |
|---|---|---|---|
| Operatör | Agency (Emlak Ofisi) | Kiralama sürecini yönetir | ✅ Tam portal |
| Hizmet Alan | Tenant (Kiracı) | Kiralama ilişkisinde yaşar | ✅ Mesajlaşma + davet |
| Mülk Sahibi | Owner (Mal Sahibi) | Varlığı platforma katar | ⚠️ Kayıt var, portal yok |
| Altyapı | Platform (KiraPass) | Güven katmanını işletir | ✅ İşlemsel |
| Ekosistem | Partner (Sigorta, Banka vb.) | Altyapı üzerine değer inşa eder | ⏳ V2 — altyapı hazır değil |

Platform hiçbir zaman yalnızca tek paydaş grubuna göre optimize edilmez. Uzun vadeli başarı dört temel paydaş arasındaki güven dengesine bağlıdır. Platform gelir elde ederken bu dört paydaştan hiçbirini sistematik olarak zayıflatamaz.

**Partner Konumlandırma Prensibi:**  
Partnerler dört temel paydaşın yerine geçemez; yalnızca altyapı üzerine hizmet ekleyebilir. KiraPass, partner için bir satış kanalı değil, partner için güven verisi sağlayan bir altyapıdır. Bu ayrım her ticari müzakerede korunur.

---

## BÖLÜM 3 — Problem Statement

**Neden var?**  
Türkiye kiralama pazarında sistematik bir güven problemi vardır. Bu sorunu tanımlamadan çözüm üretilemez.

**Neden önemlidir?**  
Her mimari karar bu probleme hizmet etmelidir. Problem değişirse mimari değişir.

**Gelecekte hangi kararları sınırlar?**  
KiraPass'ın çözmediği problemler için altyapı oluşturulamaz.

**Mevcut Problem Katmanları:**

```
Katman 1 — Kimlik Sorunu
  Kiracı kim? Geçmişi nedir? Doğrulama mekanizması yok.

Katman 2 — İtibar Sorunu
  Kiracının ödeme geçmişi çapraz ajanslar arasında taşınmıyor.
  Her sözleşmede sıfırdan başlıyor.

Katman 3 — Şeffaflık Sorunu
  Kira ödemeleri, iletişimler ve anlaşmazlıklar
  kayıt altında değil. Söz söze karşı.

Katman 4 — Güven Sorunu
  Kiracı kötü ev sahibinden korunmuyor.
  Ev sahibi kötü kiracıdan korunmuyor.
  Platform bu denklemi dengeleyemiyor.
```

---

## BÖLÜM 4 — Mission

**Neden var?**  
Misyon, her karar için kuzey yıldızıdır.

**Neden önemlidir?**  
Founder Manifesto'dan (P9) alınan orijinal ifade değişmeden korunur.

**Gelecekte hangi kararları sınırlar?**  
Misyona aykırı hiçbir özellik kabul edilemez. Geliri artıran ama misyona aykırı öneriler reddedilir.

> Kiralama başlamadan önce güven oluşturmak.  
> Kiralama boyunca güveni korumak.  
> Kiralama bittikten sonra güveni muhafaza etmek.  
> Güven geçici değil, kalıcı olmalıdır.

---

## BÖLÜM 5 — Vision

**Neden var?**  
Vizyon, 10 yıllık yol haritasını sabitleyen referanstır.

**Neden önemlidir?**  
Kısa vadeli baskılar vizyon sapmasına yol açar. Yazılı vizyon buna karşı koruma sağlar.

**Gelecekte hangi kararları sınırlar?**  
Türkiye'deki kiralama pazarı dışına çıkan her öneri vizyon kontrolünden geçmelidir.

> İnsanlar Türkiye'de bir mülk kiralamayı düşündüklerinde,  
> "Hangi ilan sitesini kullanayım?" yerine  
> "Bu kiralama KiraPass ile korunuyor mu?" diye sormalıdır.

---

## BÖLÜM 6 — Immutable Principles

**Neden var?**  
Bazı kararlar bir kez alınır ve asla yeniden tartışılmaz.

**Neden önemlidir?**  
Freeze olmayan prensipler her sprint'te yeniden sorgulanır. Bu mühendislik israfıdır.

**Gelecekte hangi kararları sınırlar?**  
Bu prensipler Founder onayı olmaksızın değiştirilemez.

```
İLKE-001: TRUST FIRST
  Geliri artıran ama güveni zedeleyen hiçbir özellik
  kabul edilemez.

İLKE-002: AGENCY-SCOPE ISOLATION
  Her tenant sorgusu agencyId ile scope edilir.
  agencyId asla URL parameter veya body'den alınamaz.
  Kaynak: her zaman JWT payload.
  Araç: TenantPrismaService middleware.
  Bu mekanizma değiştirilemez, genişletilebilir.

İLKE-003: JWT TYPE SEPARATION
  Agency JWT payload'ı type:'agency' içerir (implicit, role var).
  Tenant JWT payload'ı type:'tenant' içerir (explicit).
  TenantJwtStrategy, type!=='tenant' olan tokenleri reddeder.
  JwtStrategy, role olmayan tokenleri PermissionsGuard ile reddeder.
  Bu iki strateji asla birleştirilemez.

İLKE-004: APPEND-ONLY AUDIT
  AuditLog kayıtları güncellenmez, silinmez.
  Bu kural Score sistemi için de geçerlidir (ScoreEvent).
  Geçmişin değişmezliği güven altyapısının temelidir.

İLKE-005: EXISTENCE-HIDING
  Başka bir tenant'ın verisi varsa bile 403 değil 404 döner.
  "Kayıt bulunamadı" — "Erişim reddedildi" değil.
  Varlık bilgisi sızdırılamaz.
  Kaynak: TenantMessagingService ownership kontrolü.

İLKE-006: PRODUCTION FAIL-FAST
  NODE_ENV=production ve JWT_SECRET zayıf/eksik → process.exit(1).
  Güvensiz konfigürasyonla production ayağa kalkamaz.

İLKE-007: FIRE-AND-FORGET ALERTING
  Discord/3rd party servislere yapılan çağrılar
  ana request akışını bloklamaz.
  Await edilmez. Hata yutulur, loglama yapılır.

İLKE-008: FOUR-STAKEHOLDER BALANCE
  Hiçbir stakeholder diğerinin aleyhine sürekli değer kaybetmez.
  Tek taraflı optimizasyon reddedilir.

İLKE-009: EXTEND OVER REPLACE
  Çalışan sisteme dokunulmaz.
  Yeni iş ilave edilir.
  Yeniden yazma Founder onayı gerektirir.

İLKE-010: TENANT IDENTITY FROM JWT ONLY
  Tenant portalında tenantId asla URL/body'den alınamaz.
  Kaynak: req.user.tenantId (JWT validate() çıktısı).

İLKE-011: PRODUCT PHILOSOPHY — FEATURE FILTER
  KiraPass özellik geliştirmez; güven altyapısı inşa eder.
  Her yeni öneri aşağıdaki dört soruyu geçmek zorundadır:
    1. Bu güveni artırıyor mu?
    2. Bu belirsizliği azaltıyor mu?
    3. Bu dört paydaşa da değer üretiyor mu?
    4. Bu uzun vadede RTI vizyonunu güçlendiriyor mu?
  Bu sorulardan herhangi birine "hayır" yanıtı veriliyorsa
  öneri doğrudan uygulanamaz; Freeze → ADR → Sprint → Implementation
  zinciri işletilir.

İLKE-012: TRUST PHILOSOPHY — BEHAVIOR NOT CHARACTER
  KiraPass insanların iyi veya kötü olduğunu değerlendirmez.
  Platform yalnızca kira ilişkisi boyunca oluşan davranışların
  tutarlılığını ölçer.
  Trust Score bir kişilik puanı değildir.
  Kira ilişkisi boyunca sergilenen davranış güvenilirliğinin göstergesidir.
  Bu ayrım tüm iletişim, ürün ve hukuki materyallerde korunur.

İLKE-013: COMMUNICATION LAYER AS CORE DATA
  Mesajlaşma sistemi bir sohbet özelliği değildir.
  Communication Layer; ilişki geçmişi, hukuki kayıt, iş akışı,
  kanıt üretimi, AI analizi, davranış verisi ve güven hesaplaması
  üreten platformun temel veri katmanıdır.
  Bu nedenle Communication Domain platformun çekirdek alanlarından
  biri olarak sınıflandırılır ve hiçbir sprint'te ikincil öneme
  indirgenemez.

İLKE-014: PORTFOLIO AS TRUST GATEWAY
  Portföy yalnızca mülk listesi değildir.
  Portföy; sözleşmeleri, kiracıları, iletişim geçmişini,
  ödemeleri, bakım süreçlerini ve güven geçmişini başlatan
  ana giriş noktasıdır.
  Platformun ilk büyüme motoru profesyonel emlak danışmanlarıdır.
  Bu nedenle Agency deneyimi her versiyonda öncelikli tutulur.

İLKE-015: DECISION FILTER — DOĞRU FİKRİ REDDEDEBİLMEK
  Yeni fikir üretmek başarı değildir.
  Doğru fikirleri reddedebilmek uzun vadeli başarının temelidir.
  Her yeni öneri şu değişmez zinciri takip eder:
    Architecture Freeze → Founder Onayı → ADR → Sprint → Implementation
  Bu sıralama hiçbir koşulda değiştirilemez veya atlanamaz.

İLKE-016: FOUNDER PRINCIPLE — VİZYON KORUYUCUSU
  Founder'ın temel görevi özellik geliştirmek değildir.
  Founder'ın görevi Rental Trust Infrastructure vizyonunu korumaktır.
  Platform büyüdükçe yeni özellik sayısı artacaktır.
  Ancak hiçbir özellik RTI vizyonundan daha öncelikli olamaz.
  Vizyona aykırı her karar, ne kadar teknik açıdan doğru olursa olsun,
  bu ilke gereğince reddedilir.
```

---

## BÖLÜM 7 — Business Scope

**Neden var?**  
KiraPass'ın ne yaptığını değil, ne YAPMADIĞINI da tanımlamak gerekir.

**Neden önemlidir?**  
Scope belirsizliği feature creep'e, kaynak israfına ve odak kaybına yol açar.

**Gelecekte hangi kararları sınırlar?**  
Scope dışı talepler V2+ backlog'una gider, V1 sprint'lerine girmez.

**V1 İş Kapsamı:**

```
KAPSAM İÇİ:
  ✅ Emlak ofisi operasyonu (property, unit, tenant, owner, lease)
  ✅ Kira takvimi ve tahsilat takibi
  ✅ Agency↔Tenant mesajlaşması
  ✅ Kiracı portalı (mesajlaşma)
  ✅ Temel dashboard KPI
  ✅ Agency kaydı ve kullanıcı girişi

KAPSAM DIŞI (V1):
  ❌ Kiracı ilan/listeleme
  ❌ Kiracı-Ev Sahibi doğrudan eşleşme
  ❌ Ödeme gateway entegrasyonu
  ❌ Sigorta entegrasyonu
  ❌ Banka/kredi skoru API
  ❌ E-posta/SMS bildirim sistemi
  ❌ Kimlik doğrulama (TCKN/nüfus kontrolü)
  ❌ PDF/belge üretimi
  ❌ Çok dilli destek
```

**Partner Ecosystem Konumlandırması:**

```
PARTNER NEDİR:
  Sigorta şirketleri, bankalar, hukuk büroları,
  taşıma şirketleri, fatura/abonelik sağlayıcıları.

PARTNER MİMARİSİ (V2 için — şimdi değil):
  KiraPass → Trust verisi üretir
  Partner  → Bu veriye dayalı ürün/hizmet sunar
  Kullanıcı → Her iki taraftan değer alır

AYRIŞMA KURALI (değişmez):
  Partner, KiraPass verisiyle ürün sunar.
  KiraPass, partner adına pazarlama aracı olmaz.
  Partner entegrasyonu altyapı üzerine inşa edilir.
  Partner, dört temel paydaşın herhangi birinin
  yerini alamaz.

V1'DE PARTNER YOK — NEDEN:
  Veri birikmeden veri satılamaz.
  Trust Score olmadan sigorta fiyatlaması yapılamaz.
  İtibar geçmişi olmadan banka skoru üretilemez.
  Önce altyapı, sonra ekosistem.
```

**Veri Sahipliği ve Partner Erişim Sınırları (değişmez):**

```
KULLANICI VERİSİ:
  Kullanıcının sağladığı ham veri kullanıcıya aittir.
  (ad, iletişim, kira tutarı, sözleşme tarihi vb.)
  Kullanıcı kendi verisini talep edebilir, sildirtebilir.

PLATFORM TARAFINDAN ÜRETİLEN STRATEJİK VARLIKLAR:
  Aşağıdaki varlıkların tamamı KiraPass'ın fikrî sermayesidir.
  Lisanslanamaz, devredilemez, kopyalanamaz.

  Trust Modeli
    → Davranış puanlamasının hesaplama mantığı ve ağırlıkları.

  Reputation Graph
    → Paydaşlar arasındaki güven ilişkilerinin ağ yapısı.

  Trust Algorithm
    → Score üretim süreci, kural seti ve eşik değerleri.

  Behavior Intelligence
    → Ödeme zamanlaması, iletişim hızı ve platform etkileşiminden
      türetilen davranışsal örüntüler.

  Anonimleştirilmiş Trust Dataset
    → Bireysel kimlik çıkarılmış toplu itibar verisi.
      Bu dataset KiraPass'ın uzun vadeli stratejik pazarlık gücüdür.
      Banka, sigorta ve devlet kurumlarıyla yalnızca Founder onaylı
      sözleşme çerçevesinde ve tanımlanmış kapsam dahilinde paylaşılabilir.

PARTNER ERİŞİM KURALI (kesin sınır):
  Partnerler Trust Data'nın sahibi değildir.
  Partnerler yalnızca Founder tarafından imzalanmış
  API sözleşmeleri üzerinden, tanımlanmış kapsama göre
  ve denetlenebilir biçimde veriye erişebilir.
  Trust algoritması, Reputation modeli, Behavior Intelligence ve
  Score hesaplama mantığı hiçbir entegrasyona açılamaz.
  Hiçbir partner bu algoritmaları kopyalayamaz,
  tersine mühendislik yapamaz veya bağımsız olarak
  yeniden üretemez.

SONUÇ:
  KiraPass, partnerlere veri satan değil,
  veri üzerinden güven kapısı açan altyapıdır.
  Bu ayrım her ticari müzakerede korunur.
```

---

## BÖLÜM 8 — Technical Scope

**Neden var?**  
Teknoloji kararları rastgele alınamaz. Seçilen her teknoloji uzun vadeli bakım yükü getirir.

**Neden önemlidir?**  
Yeni teknoloji ekleme kararı bu kapsamın dışına çıkmayı gerektirir. Bu Founder onayı demektir.

**Gelecekte hangi kararları sınırlar?**  
Teknoloji yığını bu belgede sabittir. Ekleme veya değiştirme Founder onayı gerektirir.

**Onaylı Teknoloji Yığını:**

```
BACKEND:
  Runtime:     Node.js (node:22-slim Docker image)
  Framework:   NestJS 10
  ORM:         Prisma 5.22
  Database:    PostgreSQL (Railway managed)
  Auth:        @nestjs/passport + passport-jwt
  Validation:  class-validator + class-transformer
  Config:      @nestjs/config
  Container:   Docker multi-stage (builder + runtime)
  Deploy:      Railway (startup.sh → migrate deploy + exec)

FRONTEND:
  Framework:   Next.js 16 (App Router)
  UI:          React 19
  Styling:     TailwindCSS v4 (token-based design system)
  Build:       webpack (--webpack flag, Turbopack devre dışı)
  Forms:       react-hook-form + zod
  Tables:      @tanstack/react-table
  Motion:      framer-motion
  Icons:       lucide-react
  HTTP:        native fetch (apiFetch wrapper)
  Deploy:      Vercel

ORTAK:
  Monorepo:    npm workspaces (apps/*, packages/*)
  Schema:      packages/database/prisma/schema.prisma
  CI:          GitHub Actions
  Monitoring:  Discord webhook (5xx alerting)
  Logging:     Structured stdout (JSON, correlationId)
```

---

## BÖLÜM 9 — V1 Boundaries

**Neden var?**  
"Neden bu özellik yok?" sorusunu yanıtlamak için. Her eksiklik bir hata değil, bilinçli bir karardır.

**Neden önemlidir?**  
Belgelenmemiş bilinçli sınır, her sprint'te yeniden tartışılan bir boşluk gibi görünür.

**Gelecekte hangi kararları sınırlar?**  
Bu listede yer alan konular V1 sprint'lerine girmez.

```
BİLİNÇLİ OLARAK V1'DE OLMAYAN VE NEDEN:

Gerçek Zaman Ödeme Gateway
  Neden yok: PCI uyumluluk, banka entegrasyonu karmaşıklığı
  Ne var: PATCH /payments/:id/pay (manual mark-as-paid)

E-posta / SMS Bildirim
  Neden yok: Üçüncü taraf bağımlılığı, maliyet, beta aşaması
  Ne var: Discord alerting (ops için), push notification sonraki faz

Owner / Landlord Portalı
  Neden yok: Çapraz ajanslık karmaşıklığı, önce Agency-Tenant ekseni
  Ne var: Owner kayıt, property assignment, ajans görünümü

PDF Sözleşme Üretimi
  Neden yok: Template karmaşıklığı, imza entegrasyonu
  Ne var: Lease verisi DB'de, UI'da görüntülenebilir

Kullanıcı Yönetimi (Agency Staff CRUD)
  Neden yok: V1 tek kullanıcı (owner) yeterli, beta fazı
  Ne var: GET /users (listeleme)

Kimlik Doğrulama (TCKN)
  Neden yok: Devlet API bağımlılığı, yasal yük
  Ne var: Email + password authentication

Rent Schedule Otomatik Oluşturma
  Neden yok: Zaman kısıtı, V1 manuel yeterli
  Durum: Sprint backlog'unda, yüksek öncelik

Sigorta / Banka Entegrasyonu
  Neden yok: Veri birikimi önce, entegrasyon sonra
  Durum: V2+ stratejik hedef

Trust Score / Review Sistemi
  Neden yok: Zaman kısıtı, altyapı henüz hazır
  Durum: V1.1'in birinci önceliği

Çok Dilli Destek
  Neden yok: Türkiye pazarı odağı, tek dil yeterli
  Durum: Belirsiz, Founder kararı gerekli
```

---

## BÖLÜM 10 — Future Vision (V2+)

**Neden var?**  
Uzun vadeli vizyonu V1 sınırlarından ayırmak gerekir. Aksi halde V1 sprint'leri vizyon baskısıyla şişer.

**Neden önemlidir?**  
V2+ konuları duyulmuş, anlaşılmış ve yazılı olarak bekleyen kararlardır — unutulmuş değil.

**Gelecekte hangi kararları sınırlar?**  
Bu liste Founder onayı olmaksızın V1 sprint'lerine taşınamaz.

```
V1.1 (Yakın Vadeli — Trust Foundation):
  Trust Score Motor (TenantScoreCycle, ScoreEvent)
  Review / Rating Sistemi (LeaseReview)
  Tenant Public Profile (opt-in, paylaşılabilir link)
  Rent Schedule otomatik oluşturma
  Audit Log UI (backend veri hazır)
  Dashboard trend göstergeleri

V1.2 (Orta Vadeli — Engagement):
  Owner / Landlord Portalı
  Agency kullanıcı yönetimi (Settings sayfası)
  PDF sözleşme üretimi
  Push/Email bildirim altyapısı

V2 (Stratejik — Platform Economics):
  Sigorta API entegrasyonu (kira güvencesi)
  Banka Trust Score API (veri satışı değil, lisans)
  Marketplace (Tenant ↔ Owner doğrudan eşleşme)
  Verified Broker sıralama sistemi
  Partner API katmanı (taşınma, fatura, hukuk)

V3 (Vizyon — AI Governance):
  AI destekli risk değerlendirme
  Otomatik kira tahmin
  Fraud anomali tespiti (ML)
  Sözleşme analizi (AI hukuk)

V4 (Uzun Vadeli — Platform Olgunluğu):

  Reputation Graph:
    KiraPass'taki tüm kiracı, ev sahibi ve ajans
    ilişkilerini düğüm-kenar yapısında temsil eden
    bir itibar ağı. Bir kiracının on yıllık geçmişi
    farklı ajanslar ve şehirler arasında taşınabilir,
    sorgulanabilir ve doğrulanabilir hale gelir.
    Bu, platform genelinde çapraz-ajans itibarın
    teknik temelidir. Trust Score bu ağın bir özetidir.

  AI Memory Layer:
    Platformun tüm mimari kararlarını, sprint geçmişini,
    ADR'ları ve governance değişikliklerini yapılandırılmış
    biçimde saklayan ve her AI agent oturumuna otomatik
    olarak yüklenebilen bir bağlam katmanı.
    Amacı: Her yeni AI oturumu sıfırdan başlamaz.
    Platform geçmişi, kararlar ve anayasa her session'da
    hazır ve tutarlı olur. Token maliyetini düşürür,
    mimari tutarlılığı artırır.

  Partner OS:
    KiraPass altyapısı üzerine inşa edilen partnerler
    için standart bir API, webhook ve credential katmanı.
    Partner, KiraPass verisine güvenli ve denetlenebilir
    şekilde erişir. KiraPass, hangi verinin kim tarafından
    ne amaçla kullanıldığını loglar. Partner OS,
    KiraPass'ın bir üçüncü taraf hizmet olarak değil,
    bir altyapı operatörü olarak konumlanmasını sağlar.
```

---

## BÖLÜM 11 — Non Goals

**Neden var?**  
"KiraPass bunu yapar mı?" sorusunu kalıcı olarak yanıtlamak için.

**Neden önemlidir?**  
Non-goal listesi olmayan ürünler her talebi değerlendirmek zorunda kalır. Bu karar yorgunluğuna yol açar.

**Gelecekte hangi kararları sınırlar?**  
Aşağıdaki amaçlar için hiçbir sprint planı yapılamaz.

```
ASLA OLMAYACAKLAR:
  İlan platformu (Sahibinden/Emlakjet rakibi)
  Kısa dönem kiralama platformu (Airbnb rakibi)
  Genel emlak CRM (Salesforce rakibi)
  Sosyal medya veya içerik platformu
  Banka veya fintech (ödeme processing değil)
  Sigorta şirketi (aracı rol, operatör değil)
  Hukuk firması (yönlendirme, hizmet değil)
  Kira fiyat belirleme (manipülasyon riski)
  Kiracı/Ev sahibi arasında hakem (tarafsızlık kaybı)
  Engagement için çatışma üretme (P9 — asla)
```

---

## BÖLÜM 12 — Current Architecture Snapshot

**Neden var?**  
Mevcut sistemin fotoğrafını çekmek için. Bu fotoğraf değiştiğinde yeni freeze belgesi gerekir.

**Neden önemlidir?**  
Fotoğraf olmadan "dün neredeydiniz?" sorusu yanıtsız kalır.

**Gelecekte hangi kararları sınırlar?**  
Snaphot dışına çıkan her değişiklik ADR ile belgelenmek zorundadır.

### Monorepo Yapısı (Doğrulanmış)

```
kirapass-os/                          ← Backend monorepo
├── apps/api/src/
│   ├── common/
│   │   ├── alerting/                 Discord webhook (5xx)
│   │   ├── audit/                    AuditInterceptor, AuditService
│   │   ├── config/                   env-validation (fail-fast)
│   │   ├── errors/                   GlobalExceptionFilter
│   │   ├── incident/                 Gemini AI analiz (DiagnosticsGuard)
│   │   ├── metrics/                  MetricsService
│   │   ├── observability/            correlationId, request timing
│   │   ├── prisma/                   TenantPrismaService (scope middleware)
│   │   ├── rate-limit/               RateLimitGuard
│   │   ├── request-context.ts        AsyncLocalStorage (JWT → context)
│   │   ├── security/                 DiagnosticsGuard, security headers
│   │   └── tenant-context.middleware JWT payload → request context
│   └── modules/
│       ├── auth/                     Agency auth (JWT + refresh rotation)
│       ├── dashboard/                4 KPI summary
│       ├── health/                   /health + /health/ready
│       ├── lease/                    DRAFT→ACTIVE→EXPIRED→TERMINATED
│       ├── messaging/                Agency↔Tenant threads
│       ├── owner/                    Mal sahibi CRUD
│       ├── payment/                  Tahsilat + markAsPaid
│       ├── property/                 Mülk CRUD
│       ├── rent-schedule/            Kira takvimi
│       ├── tenant/                   Kiracı CRUD + invite
│       ├── tenant-auth/              Tenant JWT (ayrı strateji)
│       ├── unit/                     Daire/ofis CRUD
│       └── users/                    GET only (V1 kısıtı)
└── packages/database/prisma/
    ├── schema.prisma                 14 model, 16 enum
    └── migrations/                   14 migrasyon

kirapass-web/                         ← Frontend monorepo
└── apps/web/app/
    ├── (dashboard)/                  Agency portal (9 aktif sayfa)
    │   ├── dashboard/                4 KPI + AI insight
    │   ├── properties/               CRUD
    │   ├── units/                    CRUD
    │   ├── tenants/                  CRUD + davet
    │   ├── owners/                   CRUD
    │   ├── leases/                   CRUD + workflow
    │   ├── payments/                 Ödendi işaretle
    │   ├── rent-schedule/            Takvim görünümü
    │   └── messages/                 İki panel inbox
    ├── tenant-portal/                Kiracı portal
    │   ├── login/                    Ayrı giriş
    │   ├── accept-invite/            Token → şifre belirleme
    │   └── messages/                 Chat UI + 4 şablon
    ├── page.tsx                      Agency login
    └── register/                     Ajans kaydı
```

### Veritabanı Modelleri (14 — Doğrulanmış)

```
Agency, User, RefreshToken, Property, Unit, Lease,
RentSchedule, Payment, AuditLog, Tenant,
TenantRefreshToken, MessageThread, Message, Owner
```

### Migration Geçmişi (14 — Doğrulanmış, Sıralı)

```
20260623212742  add_refresh_tokens
20260623223437  agency_tier_status_roles
20260624102855  add_property
20260624104643  add_unit
20260624110141  add_lease
20260624110929  add_tenant
20260624125614  add_rent_schedule
20260624181841  add_payment
20260625205821  add_audit_log
20260625215231  add_refresh_token_rotation
20260627194839  add_lease_workflow_statuses
20260629150352  add_owner
20260630120000  add_tenant_auth
20260630130000  add_messaging
```

---

## BÖLÜM 13 — Domain Boundaries

**Neden var?**  
Her domain'in sorumluluğunu ve sınırını netleştirmek için.

**Neden önemlidir?**  
Sınır belirsizliği spaghetti koda yol açar. Her domain kendi sorumluluğunu bilmeli.

**Gelecekte hangi kararları sınırlar?**  
Domain'ler arası doğrudan veri transferi bu haritaya uygun olmalıdır.

```
DOMAIN HARİTASI:

Identity Domain
  Modeller:  User, Agency, RefreshToken, TenantRefreshToken
  Modül:     auth, tenant-auth, users
  Kural:     Kimlik doğrulama burada başlar ve biter.

Property Domain
  Modeller:  Property, Unit, Owner
  Modül:     property, unit, owner
  Kural:     Fiziksel varlıklar. Lease olmadan da var olabilir.

Lease Domain
  Modeller:  Lease, Tenant
  Modül:     lease, tenant
  Kural:     Sözleşme ve kiracı ilişkisi. Property → Unit → Lease.

Financial Domain
  Modeller:  RentSchedule, Payment
  Modül:     rent-schedule, payment
  Kural:     Para akışı. Lease olmadan oluşturulamaz.

Communication Domain
  Modeller:  MessageThread, Message
  Modül:     messaging
  Statü:     CORE DOMAIN — platformun temel veri katmanı
  Kural:     Agency↔Tenant. Sadece bu eksen. Owner dahil değil (V1).
  Stratejik Değer:
    Mesajlaşma bir sohbet özelliği değildir.
    Her mesaj; ilişki geçmişi, hukuki kanıt, davranış verisi
    ve Trust Score girdisi üretir.
    Bu domain'den gelen veri Trust Layer'ın temel beslenme
    kaynaklarından biridir. İkincil öneme indirgenemez.

Audit Domain
  Modeller:  AuditLog
  Modül:     common/audit
  Kural:     Salt okunur. Hiçbir domain siler veya günceller.

Operations Domain
  Modeller:  Yok (stateless)
  Modül:     health, dashboard, observability, metrics
  Kural:     İzleme ve raporlama. Veri yazmaz.
```

---

## BÖLÜM 14 — Multi Tenant Boundaries

**Neden var?**  
Çok kiracılı sistem en kritik güvenlik katmanıdır.

**Neden önemlidir?**  
Bir Agency'nin verisi başka bir Agency tarafından görülürse platform güvenini kaybeder ve hukuki risk oluşur.

**Gelecekte hangi kararları sınırlar?**  
Yeni her model TENANT_MODELS listesine dahil edilip edilmeyeceğine karar verilmek zorundadır.

```
MEKANİZMA:
  TenantPrismaService (apps/api/src/common/prisma/)
  Prisma $use middleware — her query'ye önce çalışır.

SCOPE EDİLEN MODELLER (doğrulanmış):
  User, Property, Unit, Lease, Tenant,
  RentSchedule, Payment, Owner, MessageThread

SCOPE EDİLEN AKSIYONLAR:
  findMany, findFirst, count, aggregate,
  updateMany, deleteMany

SCOPE DIŞI AKSIYONLAR:
  create, update, delete, upsert
  (Bu aksiyonlar doğrudan agencyId içerir veya
   ownership ID ile guard edilir)

BYPASS KURALLARI:
  SYSTEM_ADMIN → tüm verileri görür
  Auth modülleri → cross-agency sorgu yapar (standalone PrismaClient)
  Health/Public → context yok, inject edilmez

KİRACI (TENANT) PORTAL EKLENTI KURALI:
  TenantPrismaService, agency-scope yapar.
  Ama tenant, kendi agency'sinin tüm verilerini göremez.
  TenantMessagingService her sorguda explicit tenantId filtresi ekler.
  Bu iki katman birbirini tamamlar:
    Katman 1: agencyId scope (middleware)
    Katman 2: tenantId scope (service explicit filter)
```

---

## BÖLÜM 15 — Security Boundaries

**Neden var?**  
Güvenlik kararları reaktif değil, proaktif olmalıdır.

**Neden önemlidir?**  
Her katman bağımsız bir güvenlik duvarıdır. Bir katmanın kırılması diğerlerini etkilemez.

**Gelecekte hangi kararları sınırlar?**  
Güvenlik katmanlarını devre dışı bırakan hiçbir özellik kabul edilmez.

```
KATMAN 1 — ENV VALIDATION (Startup)
  Koşul:  NODE_ENV=production + JWT_SECRET zayıf/eksik
  Eylem:  process.exit(1)
  Araç:   apps/api/src/common/config/env-validation.ts

KATMAN 2 — CORS ALLOWLIST
  İzin verilenler:
    http://localhost:3001
    https://kirapass-web.vercel.app
    /\.vercel\.app$/ (regex)
  Diğerleri: reddedilir (no wildcard)
  Araç:   main.ts → app.enableCors()

KATMAN 3 — RATE LIMITING
  /auth/login:    5 istek / 60s
  /auth/register: 3 istek / 60s
  Genel:          60 istek / 60s
  Keying:         authenticated → agencyId+userId+route
                  anonim → ip+route
  Araç:   RateLimitGuard (APP_GUARD)

KATMAN 4 — JWT AUTHENTICATION
  Agency: JwtAuthGuard ('jwt' strategy)
  Tenant: TenantJwtAuthGuard ('tenant-jwt' strategy)
  Çapraz kullanım: imkânsız (type kontrolü)
  TTL: yapılandırılabilir (default 15m access, 7d refresh)

KATMAN 5 — AUTHORIZATION (RBAC)
  PermissionsGuard → role → permissions map
  Tenant portalı: role yok → PermissionsGuard 403 döner
  Bu, agency endpoint'lerini tenant tokenlarından korur.

KATMAN 6 — TENANT DATA ISOLATION
  TenantPrismaService middleware (bölüm 14)
  TenantMessagingService explicit filter
  Existence-hiding (404, not 403)

KATMAN 7 — INPUT VALIDATION
  ValidationPipe (whitelist: true, transform: true)
  class-validator DTO'ları tüm input'ta
  Bilinmeyen alanlar silenir

KATMAN 8 — SECURITY HEADERS
  security-headers.middleware.ts
  X-Content-Type-Options, X-Frame-Options vb.

KATMAN 9 — AUDIT TRAIL
  AuditInterceptor → her mutation + auth olayı
  AuditLog DB tablosu → immutable
  correlationId ile izlenebilir

KATMAN 10 — OBSERVABILITY
  [ERROR_TRACE] → her exception loglanır
  [SLOW_REQUEST] → >1000ms işaretlenir
  correlationId → her isteği uçtan uca takip eder
  Discord alerting → 5xx → 5dk cooldown → fire-and-forget
```

---

## BÖLÜM 16 — AI Governance Boundaries

**Neden var?**  
KiraPass çoklu AI agent ile çalışmaktadır. Her agent'ın rolü ve sınırı netleşmeden çelişki kaçınılmazdır.

**Neden önemlidir?**  
AIOS P10'dan alınan bu hiyerarşi, AI ajanlarının birbiriyle çelişmesini önler.

**Gelecekte hangi kararları sınırlar?**  
Yeni AI agent eklemek bu hiyerarşiyi değiştirmek anlamına gelir. Founder onayı gerektirir.

```
ONAYLANMIŞ AI ORGANİZASYONU (AIOS P10):

Founder / CEO
  ↓ Vizyon, öncelik, son iş kararı

Permanent CTO (Claude Web)
  ↓ Mimari koruma, governance, PR tanımı, risk değerlendirme
  ↓ Büyük implementation yapmaz — strateji + onay rolü
  ↓ Kaynak: Architecture Freeze + AIOS P1–P10

Principal Engineer (Claude Code)
  ↓ CTO onaylı PR'ları implement eder
  ↓ Kod, test, commit, dokümantasyon
  ↓ Mimari yeniden tasarlayamaz — Kaynak: CLAUDE.md

GitHub → Production

ROL SINIRLARI (değişmez):

  CTO şunları YAPAR:
    Mimari değerlendirme
    Risk analizi
    PR scope tanımı
    Implementation prompt'u hazırlama
    Governance çelişkisi tespiti
    Founder'a eskalasyon

  CTO şunları YAPMAZ:
    Doğrudan commit atmaz (Founder isteği olmaksızın)
    Claude Code'un kararlarını geçersiz kılmaz
    Çalışan sistemi yeniden tasarlamaz

  Claude Code şunları YAPAR:
    CTO onaylı implementation
    Test yazımı ve güncellemesi
    Commit ve push

  Claude Code şunları YAPMAZ:
    Mimari değiştirmez (CTO onayı olmaksızın)
    Yeni domain eklemez (CTO tanımı olmaksızın)
    Security katmanı değiştirmez

HİBRİT MODEL (Kurucu fazı geçici toleransı):
  Tek founder + iki AI rolü = kurucu fazında hybrid model kaçınılmaz.
  10+ aktif kullanıcıdan sonra rol ayrımı kesinleşir.
  Her hybrid-model kararı sprint notuna işlenir.

CONTEXT ROUTING (AI oturumu başında):
  Mimari soru    → Architecture Freeze (bu belge)
  Mühendislik    → CLAUDE.md
  Business/ürün  → AIOS P2
  Trust/market   → AIOS P6
  Token/verimlik → AIOS P4
  Sprint         → Aktif sprint belgesi
  Diğer          → Founder'a sor

INCIDENT MODÜLÜ:
  apps/api/src/common/incident/ → ops teşhis aracı
  DiagnosticsGuard ile korumalı (prod'da DIAGNOSTICS_TOKEN zorunlu)
  Müşteri verisi Gemini'ye GÖNDERİLMEZ — yalnızca sistem hata metadatası
  DIAGNOSTICS_TOKEN eksikse deny-all (fail-closed) — kanıtlanmış
```

---

## BÖLÜM 17 — Documentation Hierarchy

**Neden var?**  
Çelişen iki belge varken hangisine uyulacağını belirlemek için.

**Neden önemlidir?**  
Belge hiyerarşisi olmadan her AI agent veya geliştirici kendi tercihini seçer.

**Gelecekte hangi kararları sınırlar?**  
Yeni belge oluşturmadan önce bu hiyerarşide nereye gireceği belirlenmelidir.

```
KALICI (asla silinmez, Founder onayı ile değişir):
  1. Founder Manifesto (AIOS P9)            <- Şirketin ruhu
  2. Architecture Freeze v1 Final (bu belge) <- Teknik hakikat ve değişmez kısıtlar
  3. ENGINEERING_BRAIN/ (P3, 15 modül)      <- Mühendislik anayasası
  4. AIOS P1-P10                             <- Governance koordinasyon
  5. docs/constitution/ (Layer 1-3)          <- Proje · mühendislik · çalışma
  6. CLAUDE.md (her repo'da)                 <- Execution bootstrap
  7. ADR (Architecture Decision Records)     <- Mimari kararlar

GEÇİCİ (sprint sonunda silinebilir):
  8. Sprint Belgeleri
  9. PR Tanımları
  10. Task ve Bug Raporları
  11. Konuşma Bağlamı

ÖNCELIK KURALI:
  Çelişki olursa üst sıra kazanır.
  CLAUDE.md < ADR < docs/constitution
  Engineering Brain < Architecture Freeze
  AIOS < Founder Manifesto

  Otorite hiyerarşisinin tam tanımı için:
  ENGINEERING_BRAIN/03_SOURCE_OF_TRUTH/SOURCE_OF_TRUTH.md

PRENSIP: Daha az belge, daha net belge.
  Yeni belge yaratmadan önce mevcut belgeye ekle.
  Referans ver, kopyalama.
```

---

## BÖLÜM 18 — Decision Hierarchy

**Neden var?**  
Her karar aynı ağırlıkta değildir. Öncelik belirsizliği yanlış kararlar üretir.

**Neden önemlidir?**  
Karar hiyerarşisi bilinmeden "teknik olarak doğru ama stratejik olarak yanlış" kararlar alınır.

**Gelecekte hangi kararları sınırlar?**  
Daha yüksek önceliği ihlal eden hiçbir karar kabul edilemez.

```
AIOS P5 + Founder Manifesto Birleşik Hiyerarşi:

Seviye 1 — Kullanıcı Güvenliği
  Veri ihlali, kimlik hırsızlığı, finansal zarar riski.
  Bu seviyeyi etkileyen her karar anında durdurulur.

Seviye 2 — Hukuki Uyum
  KVKK, sözleşme hukuku, fintech düzenlemeleri.
  Hukuki risk Founder + hukuk danışmanı gerektir.

Seviye 3 — Güven Koruması
  Kullanıcının platforma olan inancını zedeler mi?
  Evet ise → reddedilir.

Seviye 4 — İş Sürekliliği
  Platform çalışmaya devam edebilir mi?
  Production kesintisi bu seviyede değerlendirilir.

Seviye 5 — Marketplace Dengesi
  Dört paydaştan biri sürekli değer kaybeder mi?

Seviye 6 — Müşteri Değeri
  Kullanıcının işini kolaylaştırıyor mu?

Seviye 7 — Mühendislik Kalitesi
  Kod kalitesi, test coverage, teknik borç.

Seviye 8 — Operasyonel Sadelik
  Daha az karmaşık çözüm mevcut mu?

Seviye 9 — Developer Experience
  Geliştirici verimliliği.

Seviye 10 — AI Token Verimliliği
  Context boyutu, tekrar, gereksiz okuma.

Seviye 11 — Geliştirme Hızı
  En düşük öncelik. Hız hiçbir zaman 1-10'u ihlal edemez.
```

---

## BÖLÜM 19 — Source of Truth

**Neden var?**  
"Hangisi doğru?" sorusunun tek cevabı olmalıdır.

**Neden önemlidir?**  
Paralel kaynak = çelişen kararlar = güven kaybı.

**Gelecekte hangi kararları sınırlar?**  
Her konu için tek bir kaynak vardır. İkinci kaynak oluşturulamaz.

```
KONU → KAYNAK → OTORİTE

Şirket vizyonu ve misyonu
  → Founder Manifesto (AIOS P9) → Founder

Teknik mimari kararlar
  → Architecture Freeze v1.1 (bu belge) → CTO

AI organization ve rol tanımları
  → AIOS P10 + Architecture Freeze Bölüm 16 → CTO + Founder

Mühendislik kuralları ve standartlar
  → CLAUDE.md (her repoda) → CTO

Business ve ürün zekası
  → AIOS P2 (Business Brain) → Founder

Trust ve marketplace kararları
  → AIOS P6 (Trust Brain) → Founder + CTO

Growth ve network effect kararları
  → AIOS P7 (Growth Engine) → Founder

UX ve ürün deneyimi kararları
  → AIOS P8 (Product Philosophy) → Founder + CTO

AI governance ve token verimliliği
  → AIOS P4 (AI Efficiency Layer) → CTO

Mimari değişiklik geçmişi
  → ADR klasörü [HENÜZ YOK — oluşturulacak] → CTO

Aktif sprint hedefleri
  → Sprint belgesi (geçici) → Founder

Veritabanı şeması gerçeği
  → packages/database/prisma/schema.prisma → CTO

API sözleşmesi
  → Swagger (/api-docs, dev modda) → Principal Engineer

Production durumu
  → Railway dashboard + Vercel dashboard → CTO

Güvenlik olayları
  → AuditLog (DB) + Discord channel + [ERROR_TRACE] log → CTO

Reputation Graph mimarisi [V4]
  → Bu belge Bölüm 10 + ADR (oluştuğunda) → CTO + Founder

AI Memory Layer tasarımı [V4]
  → Bu belge Bölüm 10 + AIOS P4 → CTO + Founder

Partner OS API standartları [V4]
  → Bu belge Bölüm 10 + ayrı Partner API belge (oluştuğunda) → Founder + CTO

ÇATIŞMA KURALI:
  Aynı konuda iki kaynak çatışıyorsa → üst otorite kazanır.
  Kaynak eksikse → CTO Founder'a eskalasyon yapar.
  Kaynak belirsizse → Architecture Freeze'e bakılır.
  Architecture Freeze belirsizse → Founder kararı alınır.
```

---

## BÖLÜM 20 — Founder Approval Statement

**Neden var?**  
Bu belgenin bağlayıcı olması için yazılı Founder onayı şarttır. Onaysız belge yalnızca bir CTO önerisidir, governance değildir.

**Neden önemlidir?**  
KiraPass bir kişi tarafından kurulmuştur. Tüm mimari kararların nihayetinde tek bir sorumluluk merkezi vardır: Founder. Bu bölüm o sorumluluğun yazılı ifadesidir.

**Gelecekte hangi kararları sınırlar?**  
Bu belge onaylandıktan sonra EK TABLO 1'deki freeze kararları ve EK TABLO 3'teki Founder onayı gerektiren kararlar bu imza olmaksızın yürürlüğe giremez.

---

**Onay kapsamı:**

Bu imza aşağıdakileri kapsar:

```
✅ Bölüm 2  — Rental Trust Infrastructure + Veri Sahipliği
✅ Bölüm 6  — 10 adet Immutable Principle
✅ Bölüm 7  — Partner Ecosystem + Data Ownership sınırları
✅ Bölüm 10 — Future Vision (V2 → V4: Reputation Graph, AI Memory, Partner OS)
✅ Bölüm 11 — Non Goals listesi
✅ Bölüm 14 — Multi-tenant izolasyon sınırları
✅ Bölüm 15 — 10 katmanlı güvenlik mimarisi
✅ Bölüm 16 — AI Governance + AI Sınırı (Founder-only değişiklik)
✅ Bölüm 17 — Documentation Hierarchy
✅ Bölüm 18 — Decision Hierarchy (11 seviye)
✅ Bölüm 19 — Source of Truth haritası
✅ EK TABLO 1 — Freeze edilen kararlar
✅ EK TABLO 2 — Bilinçli ertelenen kararlar
✅ EK TABLO 3 — Founder onayı gerektiren kararlar (18 madde)
✅ Acceptance Statement — Değişmez uygulama zinciri
```

**AI Sınırı (değişmez, tartışmaya kapalı):**

```
Architecture Freeze yalnızca Founder tarafından değiştirilebilir.

Claude Web (Permanent CTO):
  Değişiklik önerisi sunabilir.
  Gerekçe ve etki analizi yazabilir.
  Founder'a sunar ve yanıt bekler.
  Onay olmadan belgeye dokunmaz.

Claude Code (Principal Engineer):
  Founder'ın onayladığı değişiklikleri uygulayabilir.
  Onaysız hiçbir freeze kararına dokunamaz.

Diğer AI modelleri:
  Bu belgeyi okuyabilir, referans alabilir.
  Değiştiremez, genişletemez, geçersiz kılamaz.

Kural:
  Hiçbir AI modeli, Founder yazılı onayı olmaksızın
  Architecture Freeze'i tek başına değiştiremez.
  Bu kural tüm gelecek AI modellerine uygulanır.
```

**Değişiklik kontrol süreci:**

```
Bu belgeyi değiştirmek için:

  ADIM 1: CTO değişiklik gerekçesini yazar
          (hangi bölüm, neden, etki analizi)

  ADIM 2: Founder inceler ve onay verir veya reddeder

  ADIM 3: Onaylı değişiklik bu belgeye uygulanır
          (yeni versiyon numarası, tarih, revizyon notu)

  ADIM 4: Güncellenmiş belge GitHub'a commit edilir

  Hiçbir sprint bu süreci atlayarak
  freeze kararı değiştiremez.
```

**Onayın sonuçları:**

```
ONAY VERİLDİĞİNDE:
  Bu belge KiraPass OS'un resmi mimari anayasası olur.
  Tüm sprint kararları bu belgeyle uyumlu olmak zorundadır.
  Claude Code bu belgeyi CLAUDE.md ile birlikte
  bağlamına yükler.
  Çelişen her öneri bu belge referansıyla reddedilir.

ONAY VERİLMEDİĞİNDE:
  Bu belge yalnızca CTO önerisi olarak kalır.
  Bağlayıcılığı yoktur.
  Sprintler bu belgeye bağımlı değildir.
```

---

**Bilgi kaynakları:**

- `kirapass-os` GitHub repo → gerçek kod analizi (tüm modüller okundu)
- `kirapass-web` GitHub repo → gerçek kod analizi (tüm sayfalar okundu)
- AIOS P1–P10 → governance dokümanları (tam okundu)
- Founder Manifesto (P9) → şirket ruhu

**Onay için Founder imzası gerekmektedir.**

```
Versiyon: v1 Final
Tarih:    _______________
İmza:     _______________

Sonraki zorunlu gözden geçirme:
  → İlk 10 aktif kullanıcıdan sonra (v2.0)
  → Owner Portal kararı öncesinde
  → Partner OS tasarımı ve ilk partner anlaşması öncesinde
  → Her büyük mimari değişiklikten önce
```

---

---

## EK TABLO 1 — Freeze Edilen Kararlar

Bu kararlar Founder onayı olmaksızın değiştirilemez.

| # | Karar | Neden Freeze Edildi | Değiştirme Koşulu |
|---|---|---|---|
| F-001 | NestJS 10 backend framework | Olgun, test edilmiş, Prisma uyumlu | Founder onayı + ADR |
| F-002 | Prisma 5 ORM | Type-safe, migration geçmişi korunmalı | Founder onayı + full migration |
| F-003 | PostgreSQL veritabanı | ACID, relational, Railway managed | Founder onayı |
| F-004 | TenantPrismaService middleware | Multi-tenant izolasyonun temeli, kanıtlı | Founder onayı + full test |
| F-005 | JWT type ayrımı (agency vs tenant) | Güvenlik katmanı, 6/6 test geçti | Founder onayı + security audit |
| F-006 | Ayrı JWT strategy'leri | Role isolation mimarisi | Founder onayı |
| F-007 | Existence-hiding (404 not 403) | Trust prensibi, varlık sızdırılmaz | Founder onayı |
| F-008 | Next.js 16 App Router | Frontend mimarisi, routing karar | Founder onayı |
| F-009 | TailwindCSS v4 design token sistemi | Tutarlı UI, white-label hazır | Founder onayı |
| F-010 | Monorepo (npm workspaces) | Shared packages, tek CI | Founder onayı |
| F-011 | AuditLog append-only | Güven ve denetlenebilirlik | Hiçbir zaman değiştirilemez |
| F-012 | agencyId asla input'tan gelmez | Güvenlik anayasası | Hiçbir zaman değiştirilemez |
| F-013 | webpack build (Turbopack devre dışı) | Native binary bozulması önlemi | Native binary fix + test |
| F-014 | CORS allowlist (wildcard yok) | Güvenlik, tarayıcı koruması | Founder onayı + security review |
| F-015 | Production fail-fast (JWT_SECRET) | Güvenli boot zorunluluğu | Hiçbir zaman değiştirilemez |
| F-016 | Fire-and-forget alerting | Ana akış yavaşlamaz | Yeni alerting sistemi için ADR |
| F-017 | 14 migration sırası | Veri tutarlılığı, geri alınamaz | Zaten değiştirilemez |

---

## EK TABLO 2 — Bilinçli Ertelenen Kararlar

Bu kararlar hata değil, bilinçli stratejik gecikmedir.

| # | Konu | Gecikme Sebebi | Hazır Olma Koşulu |
|---|---|---|---|
| D-001 | Trust Score Motor | Altyapı hazır, zaman kısıtı | İlk sprint (yüksek öncelik) |
| D-002 | Review/Rating sistemi | Trust Score önce gerekli | D-001 sonrası |
| D-003 | Tenant Public Profile | Review verisi önce gerekli | D-002 sonrası |
| D-004 | Rent schedule otomatik oluşturma | Manuel yeterli, beta fazı | En yakın sprint |
| D-005 | Owner/Landlord portalı | Önce Agency-Tenant ekseni | V1.2 |
| D-006 | Agency kullanıcı yönetimi (CRUD) | Tek kullanıcı beta yeterli | V1.2 |
| D-007 | Audit Log UI | Backend hazır, zaman kısıtı | Yakın sprint |
| D-008 | Dashboard trend göstergeleri | 4 KPI yeterli, beta fazı | V1.1 |
| D-009 | Dark mode toggle | CSS hazır, öncelik düşük | Hızlı sprint |
| D-010 | E-posta/SMS bildirim | 3rd party bağımlılığı | V1.2 |
| D-011 | PDF sözleşme üretimi | Şablon karmaşıklığı | V1.2 |
| D-012 | Jest lokal fix | CI yeşil, lokal kırık | Kontrollü npm ci |
| D-013 | Discord webhook URL | Kod hazır, env değişkeni eksik | Ev internetinde |
| D-014 | Çok dilli destek | Türkiye odağı yeterli | Founder kararı |
| D-015 | Sigorta API entegrasyonu | Veri birikimi önce şart | V2 |

---

## EK TABLO 3 — Founder Onayı Gerektiren Kararlar

Bu kararlar yazılı Founder onayı olmaksızın başlatılamaz.

| # | Konu | Neden Founder Kararı |
|---|---|---|
| FD-001 | Teknoloji yığını değişimi | Uzun vadeli bakım yükü |
| FD-002 | Mevcut veritabanı şemasının geriye dönük değişimi | Veri kaybı riski |
| FD-003 | Güvenlik katmanı kaldırma/değiştirme | Kullanıcı güveni riski |
| FD-004 | Owner/Landlord portal başlatma | Kaynak ve odak kararı |
| FD-005 | Üçüncü taraf ödeme gateway entegrasyonu | PCI uyum, hukuki sorumluluk |
| FD-006 | Sigorta/Banka API anlaşmaları | Ticari sözleşme |
| FD-007 | Non-goal listesinden konu çıkarma | Vizyon değişikliği |
| FD-008 | Architecture Freeze v1.0 değişikliği | Bu belgenin kendisi |
| FD-009 | Kimlik doğrulama (TCKN) entegrasyonu | Devlet API bağımlılığı, yasal yük |
| FD-010 | Marketplace (Tenant↔Owner doğrudan) | İş modeli değişikliği |
| FD-011 | Çok dilli destek | Strateji ve kaynak kararı |
| FD-012 | AI ajanı ekleme/çıkarma (org hiyerarşisi) | Governance değişikliği |
| FD-013 | AIOS belgesini değiştirme veya genişletme | Governance değişikliği |
| FD-014 | Founder Manifesto güncelleme | Şirketin ruhu |
| FD-015 | Bu belgeyi (Architecture Freeze) güncelleme | Mimari hakikat değişir |
| FD-016 | Reputation Graph inşasına başlama | Veri modeli ve gizlilik kararı |
| FD-017 | AI Memory Layer tasarımı ve deployment | AI bağlam yönetimi, güvenlik |
| FD-018 | Partner OS API standartları ve ilk partner anlaşması | Ticari sözleşme, veri paylaşım sınırı |

---

## ARCHITECTURE FREEZE ACCEPTANCE STATEMENT

Bu belge, KiraPass OS'ta bundan sonra alınacak tüm mimari kararların değişmez referansıdır.

**Bu belgeyle çelişen hiçbir yeni özellik, bileşen veya karar doğrudan uygulanamaz.**

**Değişmez Uygulama Zinciri:**

```
ADIM 1 — Founder Onayı
  Önce Founder'ın yazılı onayı alınır.
  Onay olmadan sonraki adıma geçilemez.
  Claude Web öneri sunabilir.
  Claude Code uygulama yapabilir.
  Hiçbir AI modeli bu zinciri atlayamaz.

ADIM 2 — ADR (gerekiyorsa)
  Mimari değişiklik gerektiren kararlar için
  Architecture Decision Record oluşturulur.
  Küçük değişiklikler ADR gerektirmeyebilir —
  Founder bu kararı verir.

ADIM 3 — Sprint
  Onaylı ve belgelenmiş karar sprint'e alınır.
  Sprint belgesi bu zincirin geçildiğini belirtir.

ADIM 4 — Implementation
  Sprint'e alınan karar implement edilir.
  Claude Code bu aşamada devreye girer.

Bu sıralama değiştirilemez.
Bu sıralamayı atlayan hiçbir implementation
KiraPass OS'un resmi mimarisinin parçası sayılmaz.
```

**Bu belgeyi okuyan her AI modeline:**

```
Sen bu belgeyi değiştiremezsin.
Sen bu belgeyi genişletemezsin.
Sen bu belgeyi geçersiz kılamazsın.
Sen bu belgeyle çelişen bir karar öneremezsin.

Yapabileceğin tek şey:
  Bu belgeye uygun öneriler sunmak.
  Founder'a eskalasyon gerektiren durumları işaretlemek.
  Bu belgeyi referans alarak implementation yapmak.
```

---

*Bu belge KiraPass OS Architecture Freeze v1 Final'dir.*  
*Platform kimliği, evrim modeli ve değişmez stratejik prensipler bu belgede dondurulmuştur.*  
*Founder imzasından sonra bağlayıcı nitelik kazanır ve commit edilir.*  
*Bu belgeyle çelişen hiçbir karar doğrudan uygulanamaz.*  
*Bir sonraki versiyon: v2.0 — ilk 10 aktif kullanıcıdan sonra.*
