# Host gam değişimini ne zaman iletmeli?

[Karar geçmişi](index.md) · [Yol haritasının ilk aşaması](yol-haritasi.md)

## 2026-12-31 · A seçeneği

Kullanıcı, WhiteKeys EA görüşmesinde “a ile devam edelim” diyerek **gam değişikliğinin bir sonraki vuruşu veya ölçüyü beklemeden Follower’lara mümkün olan en kısa sürede ulaşmasını** seçti. Geçiş sırasında basılı tutulan bir tuş bırakıldığında, ilk çaldığı nota aynı MIDI kanalında kapanmalıydı. Kararda belirli bir gecikme süresi veya kanalların eşzamanlı geçişi garanti edilmedi.

## 2026-10-11 · Önceki kararlar

[ADR 0005](../adr/0005-immediate-scale-editing-and-sharing.md) yerel gamın anında değişmesini ve basılı notaların özgün hedeflerinde kapanmasını belirledi. [ADR 0007](../adr/0007-single-active-host-and-automatic-follow.md) Set başına tek aktif Host ve otomatik takibi tanımladı. [ADR 0008](../adr/0008-automatic-identity-conflict-resolution.md) aynı kimliğe sahip cihazlar arasındaki çakışmanın otomatik çözülmesini benimsedi.

## 2026-12-31 · Zamanlama kanıtı

[`Cemvegas/whitekeys-live12@cd56cb5`](https://github.com/Cemvegas/whitekeys-live12/commit/cd56cb5) sürümünde [paylaşım zamanlayıcısı](https://github.com/Cemvegas/whitekeys-live12/blob/cd56cb5/whitekeys-sharing.js#L60-L69) 100 ms aralıkla çalışacak şekilde ayarlanmıştı. [MIDI kodu](https://github.com/Cemvegas/whitekeys-live12/blob/cd56cb5/whitekeys-midi.js#L35-L55) tuşa basıldığında çıkan notayı kanal ve giriş notasıyla birlikte kaydediyordu.

2026-12-31 tarihli [geliştirme raporundaki](../research/whitekeys-gelistirme.md) simülasyonda Follower, Host’tan önce çalıştırıldığında yeni gamı bir sonraki turda aldı. Deney gerçek Live gecikmesini ölçmedi.

<a id="ilk-asama"></a>

## 2026-12-31 · Onaylanan işler ve simülasyon sonuçları

Kullanıcı, yol haritasının ilk aşaması için [#24 gereksinimlerini](https://github.com/Cemvegas/whitekeys-live12/issues/24) ve dört işi onayladı.

1. [#25](https://github.com/Cemvegas/whitekeys-live12/issues/25) Değişmeyen gam mesajlarını durdur, yeniden bağlantıyı koru.
2. [#26](https://github.com/Cemvegas/whitekeys-live12/issues/26) İlk yeni notada güncel gamı zamanlayıcı beklemeden çal.
3. [#27](https://github.com/Cemvegas/whitekeys-live12/issues/27) Otomatik keşfi koruyarak Set taramalarını ve LiveAPI okumalarını azalt.
4. [#28](https://github.com/Cemvegas/whitekeys-live12/issues/28) Tek bağımsız AMXD’yi doğrula, kod incelemesini ve Live 13 kullanıcı kabulünü tamamla.

`Cemvegas/whitekeys-live12@c564dc6` için [sabit Set simülasyonu](../../test-sharing-performance.cjs) 32 normal kanalın her birinde parametresiz ve Rack içermeyen dört ek cihaz kullandı. Bir Host ve yedi Follower ayrı kanallardaydı. 40 hazırlık turundan sonra cihaz başına 20 tur ölçüldü.

| Sekiz cihazın toplamı | `cd56cb5` | `c564dc6` |
|---|---:|---:|
| Modellere ulaşan değişmemiş `sharingsnapshot` | 160 | 0 |
| Tam Set taraması (`tracks`) | 8 | 1 |
| LiveAPI `get` çağrısı | 2.488 | 339 |

[Geçiş simülasyonunda](../../test-sharing-adapter.cjs) Sol majörden La majöre geçiş sonrası ilk MIDI 60, Host ve Follower’da 69 verdi. Zamanlayıcı çalışmadan, önce Follower çalıştığında ve önce Host çalıştığında sonuç aynıydı. Tutulan 67 özgün MIDI kanalında kapandı.

Bu deneyler gerçek Live gecikmesini veya takılmayı ölçmedi. [Live 13 karşılaştırması ve kullanıcı kararı](../../HOST-SONUC-FORMU.md) bekliyor.

<a id="inceleme"></a>

## 2026-12-31 · #28 kod incelemesi

**Standards** incelemesindeki üç bulgu `Cemvegas/whitekeys-live12@af4a73a` ile düzeltildi. Taramayı yapan cihaz değişince LiveAPI nesneleri yeniden kullanılıyor. Devirden hemen sonra yeni Host kapatılınca eski Host yeniden etkinleşmiyor. Başka Set’ten gelen cihazın taramasında da tüm kayıtlar bekleniyor. [Paylaşım ve performans testleri](../../test-sharing-performance.cjs) geçti.

**Spec** incelemesinin dört bulgusundan biri aynı kayıt sorunuydu. Follower kopyası da artık tüm kimlik onaylarını bekliyor. `Cemvegas/whitekeys-live12@9226477` ile [adaptör testleri](../../test-sharing-adapter.cjs), Follow WhiteKeys’e geçen veya geçersiz kayıt yükleyen Host’un gecikmiş yayınlarının reddedildiğini doğruladı. `Cemvegas/whitekeys-live12@f1da306` sürümünde erken Host veya Scale Source seçimi kimlik atamasını durdurabiliyordu.

`Cemvegas/whitekeys-live12@594be0a` atama sırasında erken seçimleri ve kuyruktaki Host taleplerini engelledi. Üç cihazda atama sürerken bağımsız Host devri testi geçti. Erken Host ve kaynak seçimi senaryoları altı çalışma sırasının tamamında geçti. Dört Spec bulgusu kapandı. `Cemvegas/whitekeys-live12@5a001fc` iki bakım önerisiyle gam karşılaştırmasını ve yayın başlatmayı ortak işlevlere taşıdı. [Kontroller](../../check.py) geçti. Simülasyonda 0 tekrar, 1 tarama ve 339 okuma ölçüldü. İlk MIDI 60 her iki cihazda 69 verdi. Tutulan 67 özgün kanalında kapandı. [Live 13 kabulü](../../HOST-SONUC-FORMU.md) kullanıcıyı bekliyor.

<a id="host-2-ilk-gozlem"></a>

## 2026-12-31 · #28 Host 2 için ilk kullanıcı gözlemi

Kullanıcı, Host 2 ile ilgili soruya “şu an takılma yok” yanıtını verdi. [Sürüm karşılaştırması, MIDI testleri ve kabul kararı](../../HOST-SONUC-FORMU.md) bekliyor.

<a id="host-beklerken"></a>

## 2026-12-31 · #28 Host’u beklerken son gam

[`Cemvegas/whitekeys-live12@5a001fc`](https://github.com/Cemvegas/whitekeys-live12/commit/5a001fc) simülasyonunda Host devrinden sonra son `notifyclients()` kaydıyla açılan bas, Host’u beklerken MIDI 60 için beklenen 62 yerine 69 verdi. Kullanıcı bu kayıt hatasının da düzeltilmesini istedi. [`8faab34` düzeltmesiyle](https://github.com/Cemvegas/whitekeys-live12/commit/8faab34) simülasyonda bas beklerken 62, yeniden bağlanıp Mi majöre geçince 64 verdi. [Live 13 kabulü](../../HOST-SONUC-FORMU.md) bekliyor.
