# WhiteKeys Host ve Follower paylaşımı

[Spec #24](https://github.com/Cemvegas/whitekeys-live12/issues/24) gam geçişini ve keşif maliyetini tanımlar. Tek Host ve otomatik takip için [Spec #23](https://github.com/Cemvegas/whitekeys-live12/issues/23) ve [ADR 0007](adr/0007-single-active-host-and-automatic-follow.md), kimlik çözümü için [ADR 0008](adr/0008-automatic-identity-conflict-resolution.md) geçerlidir.

**Live 13 kullanıcı kabulü [#28](https://github.com/Cemvegas/whitekeys-live12/issues/28) bekliyor.** [Sonuç formu](../HOST-SONUC-FORMU.md) güncel karşılaştırmayı ve önceki #22 sonuçlarını ayrı tutar.

## Kullanım

[Bağımsız AMXD](../PROJECT-LAYOUT.md#commands) beş betiği içerir. Yalnızca geliştirme sürümünde betikleri AMXD’nin yanında tutun.

1. Local veya Follow Live kullanan cihazda Host’a basın. Yalnızca aktif Host sarı görünür.
2. Başka bir kanalda Follow WhiteKeys’i seçin. Cihaz Set’in tek aktif Host’una otomatik bağlanır. Host kapanırsa son Sounding Scale korunur ve **Waiting for Host** görünür. Host geri geldiğinde takip sürer.
3. Rolü devretmek için başka bir cihazda Host’u açın. Eski Host kaynak türünü ve gamını korur. Follower’lar yeni Host’a geçer. Bir Follower’ı Host yaparsanız son gamı koruyarak Local’a geçer.

Farklı kimliklerde birden fazla Host tercihi kayıtlıysa **Host conflict** görünür. İstediğiniz cihazda Host’a basın. Aynı kimliği taşıyan kopyalarda ise [kimlik otomatik çözülür](specs/automatic-identity-resolution.md). Oturumdaki mevcut sahip, bilinen sahip yoksa Set dolaşımındaki ilk cihaz, kimliğini ve Host tercihini korur. Kopyalar yeni kimlik alır ve Host kapalı olarak başlar.

Kimlik ataması sırasında ilgili cihazlarda **Host** ve **Scale Source** geçici olarak kilitlenir. Son gamla çalmaya devam edebilirsiniz. Tüm cihazlar atamayı onaylayınca kontroller yeniden açılır. Atamaya katılmayan bir cihaz bu sırada Host olabilir.

## Gam geçişi

[Host](../whitekeys-state.js) önce kendi MIDI eşlemesini günceller. [Paylaşım adaptörü](../whitekeys-sharing.js) değişen Root, nota üyeliği ve gam adını tek kayıt halinde Max `Global` tablosuna yazar. Ardından `whitekeys_scale_v1` üzerinden Set kapsamını ve yayın oturumunu bildirir. Bağlı Follower geçerli Host’u doğrulayıp yeni kaydı okur. Bu yol vuruşu, ölçüyü, zamanlayıcıyı veya tam Set taramasını beklemez. [Basılı notalar](../whitekeys-midi.js) bırakılana kadar sürer ve özgün perde ile MIDI kanalında kapanır.

Follower’ın o kaynak için kabul ettiği sürüm tekrar gönderilmez. İlk bağlantıda, Local’dan dönüşte ve Host yeniden açıldığında Follower güncel gamı alır. Set, Host kimliği, yayın oturumu ve sürüm denetimleri eski bildirimlerin güncel gamı değiştirmesini önler.

## Kayıt ve keşif

Follower, Host’tan yeni bir gam kabul ettiğinde yalnızca Root, nota üyeliği veya gam adı değişmişse son Sounding Scale’i kaydetmek için `notifyclients()` çağırır. Set yeniden açıldığında Host henüz yoksa Follower **Waiting for Host** gösterir ve kayıtlı gamı çalar. Host geri gelince güncel gamı otomatik alır.

Adaptör `live.object` ile saklanan Master volume referansını yeniden bağlamadan önce okur. Kalıcı Set kimliği ile Live oturumunun kapsamını ayrı tutar. Normal, return ve master kanallarında ve iç içe Rack zincirlerinde `WhiteKeys sharing enrollment` veya `WK enrollment` işaretini arar. Bütün cihazların kaydı görülene kadar yayın bekler. Başka Set’ten gelen cihazlar sayıma dahil edilir, paylaşım grubuna alınmaz.

100 ms aralıklı görev keşfi ve bağlantıları denetler. Aynı Set’teki cihazlar tarama sonucunu paylaşır. Her cihaz gerektiğinde taramayı kendisi yenileyebilir. Başlatma, açık Host talebi ve kimlik ataması ayrıca Set’i denetler. Yarım kalan tarama sonrasında yeni bir tarama gerekir. LiveAPI nesneleri ve sabit parametre adları yeniden kullanılır. Önceki sürümün ölçümleri [tanı raporundadır](performance-diagnosis/README.md).

V4 kayıtları normalde 12 atomdur. Çözülmemiş kimlik çakışmasında 13. atom `1` olur. İlgili paylaşım tüm atamalar tamamlanana kadar durur. Aday grubu değişirse atamalar geri alınır ve çözüm yeniden denenir. Kaynaksız Follow WhiteKeys için boş kaynak çifti geçerlidir. Yarım veya kendine işaret eden çift reddedilir. Geçersiz kayıt kaynak olamaz.

## Otomatik kontroller

- `node test-sharing-adapter.cjs` ilk yeni notayı, basılı notanın kapanışını, devir ve bağlantı değişimlerini sınar.
- `node test-sharing-performance.cjs` tekrarlanan gam mesajlarını, tam Set taramalarını ve LiveAPI okumalarını ayrı sayar.
- `node test-sharing.cjs` model ve MIDI davranışını, `node test-auto-identity.cjs` kimlik çözümünü sınar.
- `python3 check.py` paket denetimleri dahil tüm kontrolleri çalıştırır. Simülasyon Live 13’te gecikme veya takılma ölçmez.

## Önceki sürümün Live denemesi · #20 · HC01–HC03

Kullanıcı #19’u kabul etti ve #22 için belirlediği kapsamı tamamladı. Aşağıdaki kayıt 2026-10-11 tarihli `f43ed90` geliştirme paketine aittir.

AMXD ve beş JS dosyasını aynı klasörde tutun. A, B ve C ayrı kimlikli cihazlar olsun; C için A’yı çoğaltmayın. A/B keşfi çalışmadan sonraki adıma geçmeyin.

1. A’da Local / D Major seçip Host’a basın: çarpı yok, bütün düğme sarı. B’de Follow WhiteKeys seçin: ayrıca seçim olmadan A görünür; A’yı G yapınca B’nin Playing ve sesi G olur.
2. C’de Local / A Major ve Host açın: A kapanır, yalnız C sarıdır; B otomatik A Major çalar. A’yı değiştirmek B’yi etkilemez. Devir boyunca basılı nota eski hedefinde kapanır. A’nın kaynak türü ve gamı korunur.
3. C’de Host’u kapatın: B son gamı korur ve Waiting for Host gösterir. C’de tekrar açın: B elle seçim olmadan yeniden bağlanır.

| Kriter | Sonuç |
|---|---|
| HC01 Host açma ve otomatik takip (kısa kullanıcı adımı) | Passed — kullanıcı, 2026-10-11; f43ed90 |
| HC02 Host devri ve basılı notanın kapanması (kısa kullanıcı adımı) | Passed — kullanıcı, 2026-10-11; f43ed90 |
| HC03 kapat/yeniden bağlan (kısa kullanıcı adımı) | Passed — kullanıcı, 2026-10-11; f43ed90 |

Yukarıdaki Passed sonuçlar kullanıcıya verilen kısa adımları kapsar; bu belgedeki geniş demo tarifinin her alt gözleminin yapıldığı iddia edilmez. Live/Max sürümü, fixture ve gözlenen sonuç gerçek denemede kaydedilir. Otomatik adapter testi native Live kanıtı değildir. HC04–HC05 ana kayıt/çoğaltma adımları kullanıcı tarafından geçti bildirildi. Son kullanıcı 1–3 ek koşullarını geçti bildirdi; eski çakışmalı Set kurtarma, ham MIDI ve işlem sırasında aday silme native kontrolleri açıkça kapsamdan çıkarıldı. Bunlar Passed değildir; [kabul formunda](../HOST-SONUC-FORMU.md) istisna olarak izlenir.
