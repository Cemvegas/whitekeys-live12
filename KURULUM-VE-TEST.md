# WhiteKeys Live 12 — anlık düzenleme geliştirme paketi

**Piano A henüz Live 13’te denenmedi.** [#33 kullanıcı testi](#piano-a) ve [#28 Host karşılaştırması](HOST-SONUC-FORMU.md) için ayrı kabul kararları bekleniyor. [Üretim paylaşımı](docs/production-sharing.md) Host ve Follower davranışını ve otomatik kontrolleri açıklar.

<a id="piano-a"></a>

## Piano A · Live 13 kullanıcı testi [#33](https://github.com/Cemvegas/whitekeys-live12/issues/33)

Ayrı bir Live 13 test Set’inde yalnızca `outputs/live13-test/WhiteKeys Live 13 Piano A.amxd` kullanın. Dosyayı ek betik olmadan bir MIDI kanalına, enstrümandan önce yükleyin. Monitor’u **In** yapın. MIDI girişini ve Post FX çıkışını karşılaştırın.

1. **Play** ile açıldığını ve panelin kırpılmadığını kontrol edin. **Local / D / Minor Pentatonic** seçin. E’ye tıklayın, sonra fiziksel E’ye basın. İkisinde de E (64) → G (67) duyulmalı. Üst Re’yi A (69) → D (74) verir.
2. Bir oktav yukarıda E’ye basın. E (76) → C (84) duyulmalı ve yedi etiket birlikte değişmeli. Tuşu bırakıp ekrandaki E’ye tıklayın. Yine C (84) duyulmalı. Üst kökü gösteren F (77) → D (86) eşlemesini çalarak doğrulayın.
3. Fiziksel E (64) tuşunu basılı tutun. **Play**’de E, **Edit**’te G yanmalı. Edit’te E’ye Option ile tıklayın. E (64) duyulmalı, gam korunmalı. Normal tıklamayla E’yi sessizce ekleyin. Tuşu bırakınca G (67) özgün kanalda kapanmalı. **Play**’e dönün. E (64) → F (65) hem tıklamada hem çalarken duyulmalı.
4. Bir siyah tuşu çalın ve Play’de tıklayın. **Pass** ile kendi sesini vermeli, **Ignore** ile çizili ve sessiz olmalı. Bir beyaz tuşu basılı tutup **Panic**’e basın. Ses, sustain ve vurgular temizlenmeli.
5. **Follow Live** seçip gamı Live’da değiştirin. Etiketler ve sonraki nota değişmeli. Ardından **Local / G / Major** seçip **Host**’u açın. Aynı MIDI girişini alan ikinci kanala da Piano A’yı yükleyip **Follow WhiteKeys** seçin. C’yi (60) basılı tutarken Host’u A Major’a alın. Takipçide G (67) çalmayı sürdürmeli, **Play**’de C, **Edit**’te G yanmalı. Tuşu bırakınca G (67) kapanmalı ve vurgular sönmeli. C’ye (60) ilk yeni basışta iki kanal da A (69) vermeli. Bırakınca ses takılmamalı.
6. Host’u kapatın. Takipçi son gamı koruyup **Waiting for Host** göstermeli. Host’u açınca otomatik bağlanmalı. Edit’te bir nota basılıyken test Set’ini kaydedin. Tuşu bırakıp Set’i kapatın ve yeniden açın. Takip ve gam korunmalı. Klavye Play’de açılmalı, ses veya vurgu kalmamalı.

[#33’e](https://github.com/Cemvegas/whitekeys-live12/issues/33) Live ve Max sürümlerini, cihaz sürümünü, her adımın sonucunu, denenmeyenleri ve kabul kararınızı yazın. Takılma, yanlış nota veya sönmeyen vurgu varsa tekrar adımlarını ekleyin.

## Live 12 kurulumu

1. Tek dosyalık sürüm için `outputs/standalone/WhiteKeys Live 12.amxd` dosyasını kalıcı bir klasöre kopyalayın. Beş betik dosyanın içindedir. Geliştirme ZIP'ini kullanıyorsanız arşivi açın ve içindeki AMXD ile beş `whitekeys-*.js` dosyasını bir arada tutun.
2. Live 12 Suite veya Max for Live lisanslı Live 12 Standard ile ayrı test Set'i açın. Eski müzik Set'inin kopyasını kullanın; cihazı enstrümandan önce yerleştirin, Monitor In veya arm açın.
3. Test ederken MIDI girişini ve Post FX çıkışını kaydedin. MIDI kanalı ve release velocity için ham mesaj kaydı kullanın; piyano rollü tek başına yeterli kanıt değildir.

## Çalma ve düzenleme

**Play** başlangıçta MIDI 60–71 aralığını gösterir. Beyaz tuşta üstte fiziksel giriş, altta çıkış notası yazar. ↑ bir üst kökü gösterir. Tıklamak gamı değiştirmeden çıkışı dinletir. Etiketler son bastığınız fiziksel beyaz tuşun oktavını izler. Tuşu bırakmak, siyah tuşa basmak, ekrandan dinlemek veya görünüm değiştirmek bu oktavı etkilemez.

Gamı düzenlemek için **Edit**’i seçin. Local’da normal tıklama bir notayı sessizce ekler veya çıkarır. Follow Live ve Follow WhiteKeys’te gam kilitlidir. Option ile tıklamak her kaynakta tuşun kendi notasını dinletir. Ignore seçiliyken siyah tuşlarda da çalışır.

Scale Source **Local** olduğunda Root, Scale ve klavye üyeliği hemen çalan gama uygulanır; Apply, Draft veya Mode yoktur. Root çıkarılamaz. Root menüsü aralıkları koruyarak gamı transpoze eder. Gam tanıma mevcut Root'u korur; eşleşme yoksa Custom gösterilir. Scale menüsündeki Also matches seçenekleri mutlak notaları koruyup Root ve Scale'i birlikte değiştirir.

Scale Source **Follow Live** olduğunda Root/Scale/üyelik düzenleme kapalıdır. Live'ın güncel gamı otomatik alınır. Live hazır değilse **Live unavailable** görünür; son geçerli gam çalmaya devam eder. Local'a dönmek son alınan gamı korur. Yerel işlemler Live/klip değerlerine yazmaz. Live Scale Mode off bildirimi eşlemeyi kapatmaz.

Continuous Degrees 1–12 notalı gamların tüm derecelerini beyaz tuşlara sırayla eşler. MIDI 60 seçili Root’a gider. Gam bittiğinde ses yüksekliği bir oktav artar. Sekiz notalı gamda C D E F G A B üst-C derece 1–8, üst-D sonraki oktavın Root'udur. Yedi notalı gamların eski MIDI sonucu korunur. Black Keys ayarında Pass siyah tuşun kendi notasını geçirir. Ignore fiziksel siyah tuşu ve Play’deki karşılığını susturur.

Gam, kaynak veya görünüm değişse de basılı notanın note-off mesajı ilk çıkış notasına ve kanalına gider. Aynı çıkışı paylaşan tuşlarda son tuş bırakılınca ses kapanır. Panic bu cihazın aktif notalarını, vurgularını ve sustain'i temizler. MIDI 0–127 dışındaki sonuçlar bastırılır.

## Diğer Live kontrolleri

- UI01: 360×169 panelde A renkleri, 332×62 klavye, Source, Host, Panic, Root, Scale, Black Keys ve Playing kırpılmadan görünür. Host erişilebilir; Mode ve Apply yoktur.
- UI02 · Local’da Root’u D yapın. Edit’te bir notayı ekleyip çıkarın. Sonraki beyaz tuş hemen yeni gamı kullanır. Root çıkarılamaz.
- UI03 · Edit’te C Major’dan E’yi çıkarıp geri ekleyin. Scale önce Custom, sonra Major olur. A Minor alternatifini seçince notalar korunur, Root A olur.
- UI04 · Follow Live seçin. Edit’te yalnızca Option ile dinleme çalışır. Live gamını değiştirince Playing ve MIDI güncellenir. Bağlantı kaybında son gam korunur.
- UI05: Gam/Root değişiminden önce bir nota tut; değişimden sonra bırak. Eski hedef doğru kanalda kapanır. Tekrarlı notalar, farklı kanallar, audition ve Panic'i dene.
- UI06: 1, 5, 7, 8, 12 notalı gamlarda aşağı/yukarı sıra, velocity, Black Keys ve MIDI sınırlarını ham mesajla doğrula.
- UI07: Eski v2/v3 Set kopyasını aç. Uygulanmamış eski taslak yerine Sounding Scale korunmalı. Yeni v4 kaydet/aç; gam ve Black Keys aynı olmalı. V4 eski cihaz sürümlerinde açılma garantisi taşımaz.

Live 13’te Host takibi, devir, yeniden bağlantı, çoğaltma ve kaydet/aç gözlemlerini [#28 karşılaştırmasına](HOST-SONUC-FORMU.md) kaydedin.

## Otomatik kontroller

`python3 check.py` mesaj/MIDI, kayıt geçişi, panel yönlendirmesi ve paket bütünlüğünü kontrol eder. Gerçek Live kabulünü kapatmaz.
