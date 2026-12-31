# WhiteKeys ile sahnede ve stüdyoda gam değiştirmek

31 Aralık 2026 · [İncelenen sürüm cd56cb5](https://github.com/Cemvegas/whitekeys-live12/commit/cd56cb5) · Ürün önerileri ve yerel simülasyon sonuçları

**İlk hedef, piyanoda ve basta aynı tuşa basıldığında iki kanalın da yeni gama birlikte geçmesi.** Ardından Host üzerinde iki gam saklayıp kıta ile nakarat arasında tek hareketle geçiş yapmayı öneriyorum. Daha küçük ve bağımsız bir geliştirme olarak, bir üst kökün fiziksel klavyede hangi tuşa denk geldiği gösterilebilir.

| Öncelik | Müzisyen ne kazanır? | İlk deneme | Göreli efor |
| --- | --- | --- | --- |
| 1 | Kalabalık Set’te daha az arka plan işi, güvenilir takip | Değişmeyen gamın tekrar gönderimini azalt, cihaz keşfini ayrı ölç | Orta–yüksek |
| 2 | Kıta ve nakarat için iki gam arasında tek hareketle geçiş | Local kullanan Host’ta A/B, Set ile kaydetme ve tek otomasyon parametresi | Orta |
| 3 | Beş veya sekiz sesli gamda klavyede yön bulma | Durum satırında basılan tuş, çıkan nota ve bir sonraki kök | Düşük |
| 4 | Bir MIDI klibindeki seslerle hemen doğaçlama | Seçili notaları tek seferde oku, klibi değiştirmeden Local gam oluştur | Orta |

Efor tahminleri göreli. Sıralamada kullanıcının Live 13’te bildirdiği takılma ve Host özelliğini koruma isteği belirleyici oldu. Bunlar henüz onaylanmış ürün kararları değil.

## Host performansı ve geçiş güvenliği

[Paylaşım kodu](../../whitekeys-sharing.js) normalde 100 ms aralıklarla çalışıyor. Boşta her cihaz 20 turda bir Set’i tarıyor. Yeni cihaz, başlatma ve Host devri ek tarama gerektirebiliyor. [Mevcut performans testi](../../test-sharing-performance.cjs) tek cihazla başlıyor. Çok cihazlı yükü ayrıca ölçtüm.

| WhiteKeys sayısı | Tam tarama | LiveAPI `get` çağrısı | Modele iletilen gam mesajı |
| ---: | ---: | ---: | ---: |
| 1 | 1 | 297 | 20 |
| 2 | 2 | 598 | 40 |
| 4 | 4 | 1.212 | 80 |
| 8 | 8 | 2.488 | 160 |

**Ölçüm yöntemi.** [Test ortamında](../../sharing-test-fixture.cjs) 32 normal kanalın her birine parametresiz ve Rack içermeyen dört ek cihaz yerleştirdim. WhiteKeys cihazlarını ayrı kanallara ekledim. İlkini Host, kalanları Follower yaptım. 40 hazırlık turundan sonra gamı değiştirmeden her cihazı 20 kez `pollOnce()` ile çalıştırdım. `tracks` okumalarını, tüm `get` çağrılarını ve her modelin aldığı `sharingsnapshot` çağrılarını saydım. Son sütun Host’un kendisine ulaşan mesajları da içeriyor. [Model](../../whitekeys-state.js) eski veya aynı revizyonu reddediyor. Bu sayılar işlem yükünün kaynaklarını gösterir. CPU yüzdesi, ses gecikmesi veya gerçek Live süresi ölçülmedi.

**İlk deney.** Değişmeyen gamı her tur yeniden göndermek yerine ilk bağlantıda, gam değişiminde ve yeniden bağlanmada gönder. Aynı gama dönen yeni bir takipçiyi, Host devrini ve bağlantı kaybını ayrıca sına. Sonra kanal ve cihaz listeleri değiştiğinde tarama yapmayı, kaçan değişiklikler için seyrek doğrulamayı dene. Cycling ’74, [LiveAPI](https://docs.cycling74.com/apiref/js/liveapi/) ile [Set kanallarını](https://docs.cycling74.com/apiref/lom/song/), [kanal cihazlarını](https://docs.cycling74.com/apiref/lom/track/), [Rack zincirlerini](https://docs.cycling74.com/apiref/lom/rackdevice/) ve [zincir cihazlarını](https://docs.cycling74.com/apiref/lom/chain/) izlemeyi belgeliyor. İzleyici kurmanın kendi maliyetini de ölçmek gerekir. [Açılış ve kopyalama kuralları](../adr/0008-automatic-identity-conflict-resolution.md) korunmalı.

**Geçiş sırası.** İki cihazda MIDI 60 girişiyle Sol majörden La majöre geçtim. Host değiştikten sonra önce Follower’ın, sonra Host’un zamanlayıcısını çalıştırdım. Host 69, Follower 67 verdi. Follower bir sonraki turda 69’a geçti. Bu deney işlem sırasını gösteriyor. 100 ms zamanlayıcı aralığı kanallar arası gecikme garantisi vermiyor.

**Sürüm karışıklığı.** Yerel `outputs/live13-test/WhiteKeys Live 13 Host.amxd` güncel kaynaklardan aynı adla üretilen dosyayla bayt düzeyinde eşleşti. `outputs/standalone/WhiteKeys Live 12.amxd` içindeki paylaşım betiği farklı. Lite test cihazında keşif işareti var, paylaşım kaydı boş. Simülasyonda [işareti olan ancak kayıt göndermeyen](../production-sharing.md) üçüncü cihaz eklenince takipçi son gamı korudu ve beklemeye geçti. Cihaz kaldırılınca takip düzeldi. Lite ve Host’u birlikte yükleyerek gerçek Live’da doğrulama yapılmadı. Karşılaştırmayı ayrı Set kopyalarında yap, yayın paketinde test cihazlarını ayır.

## Kıta ve nakarat için A/B

Örneğin A’da Re minör, B’de Re majör olsun. Orta Do’dan başlayarak üçüncü beyaz tuş olan Mi, A’da Fa, B’de Fa diyez verir. Bu tuşu basılı tutarken geçiş yapıldığında eski ses bırakılana kadar aynı kalmalı. Tekrar basıldığında hem piyano hem bas yeni sesi üretmeli. Bu davranış [mevcut nota kaydını](../../whitekeys-midi.js) ve [tek Host kararını](../adr/0007-single-active-host-and-automatic-follow.md) korur.

İki hafızada yalnızca kök ve gam üyeliğini sakla. Host kimliğini, kaynağı ve siyah tuş tercihini değiştirme. Takipçi yalnızca çalınacak gamı alsın. Mevcut Set’lerde ilk açılışta iki hafıza da eski gamı korusun. İlk sürümde geçişi elle ve tek bir otomasyon parametresiyle dene. [Max for Live parametreleri](https://docs.cycling74.com/userguide/m4l/live_parameters/) buna imkân veriyor. [Live 13 beta notlarında](https://www.ableton.com/en/release-notes/live-13-beta/) doğaçlama sırasında yapılan otomasyon hareketlerini sonradan yakalama özelliği de var. A/B hareketinin kaydedilip aynı sırayla çalındığını ayrıca doğrula.

**Kabul deneyi.** Aynı MIDI girişini iki kanala ver. Geçişin hemen öncesinde ve sonrasında iki kanalın [Post FX MIDI çıkışlarını](https://www.ableton.com/en/live-manual/12/routing-and-i-o/) ayrı, WhiteKeys içermeyen kanallara kaydet. İlk yeni notanın ikisinde de aynı gama ait olmasını ve basılı notanın doğru kapanmasını kontrol et. Sonra Host devri, kopyalama ve Set’i yeniden açmayı [kabul formuyla](../../HOST-SONUC-FORMU.md) yinele. Bu test geçmeden vuruşa kilitli geçiş sözü verme.

## Seçili MIDI notalarından özel gam

Örneğin bir klipte Re, Fa, Sol, La ve Do seçiliyken Local kökü Re ise, tek komut bu beş sesi beyaz tuşlara dağıtabilir. Kökü müzisyen seçer. Sadece seçili sesler ve zorunlu kök kullanılır, oktav tekrarları tek sese iner. Seçim boşsa mevcut gam korunur. Bu işlem [Follow Live](../../GLOSSARY.md) davranışından ayrı tutulmalı. Follow Live, seçili notaların içeriği yerine Live’ın gösterdiği gamı izliyor.

[Song.View.detail_clip](https://docs.cycling74.com/apiref/lom/song_view/) ve [Clip.get_selected_notes_extended](https://docs.cycling74.com/apiref/lom/clip/) ile normal MIDI klibinin yalnızca seçili nota numaralarını okumayı dene. Önce Device View’a geçildiğinde seçim bilgisinin erişilebilir kaldığını doğrula. [Live 13.0b27 notları](https://www.ableton.com/en/release-notes/live-13-beta/) Step Sequencer kliplerinde bu erişimin desteklenmediğini belirtiyor. İlk denemede bu klipleri dışarıda tut. Klipteki MIDI verisine yazma.

## Çalarken hangi tuş hangi sesi verir?

WhiteKeys’te **Continuous Degrees** her beyaz tuşu gamın bir sonraki derecesine bağlar. Gamın uzunluğu değişince bir üst oktavın başladığı tuş da değişir. Orta Do’dan (MIDI 60) başlayıp Root olarak Do’yu seçtiğimizde [MIDI eşleme kodu](../../whitekeys-midi.js) şu sonuçları veriyor. [Otomatik testlerde](../../test-midi.cjs) beş ve sekiz sesli örnekler de yer alıyor.

| Gam | Bir üst Do’yu (MIDI 72) çalan fiziksel tuş |
| --- | --- |
| Do majör pentatonik · 5 ses | La (MIDI 69) |
| Do majör · 7 ses | Do (MIDI 72) |
| Do köklü özel gam · 8 ses | Re (MIDI 74) |

[Scale Keyboard](../../whitekeys-keyboard.js) gamdaki notaları, kökü ve çalan çıkış notalarını zaten vurguluyor. Açık kalan soru, müzisyenin **bir sonraki kök sesi hangi tuşta bulacağını çalmadan önce** nasıl görebileceği. Böyle bir gösterge [tek eşleme kararını](../adr/0004-continuous-degrees-only.md) korur.

## Üç farklı çalma deneyimi

| Ürün | Belgelenen davranış | WhiteKeys açısından çıkarım |
| --- | --- | --- |
| [Ableton Live 12 · Scale, §31.7](https://www.ableton.com/en/live-manual/12/live-midi-effect-reference/#scale) | Matriste sütunlar giriş, satırlar çıkış notalarını gösterir. Kullanıcı eşlemeyi düzenleyebilir veya Use Current Scale ile klibin gamını kullanabilir. | Basılan tuş, derece ve duyulan notayı birlikte göstermek eşlemeyi açıklayabilir. [Follow Live](../../README.md#choose-a-scale-source) zaten Live’ın seçicilerindeki Current Scale’i okur. Bu seçim [seçili klibe göre değişebilir](https://help.ableton.com/hc/en-us/articles/11425083250972-Keys-and-Scales-in-Live-12-FAQ). |
| [Ableton Push 3 · §7.1 ve §7.4.1](https://www.ableton.com/en/push/manual/#playing-in-other-keys) | Sequential düzeninde sağa doğru gam dereceleri sıralanır. In Key yalnızca gamdaki sesleri sunar. 32 Notes görünümünde kök ve o anda çalan ses farklı renklerle belirtilir. | Kökün yerini çalma yüzeyinde görmek yön bulmayı kolaylaştırabilir. WhiteKeys’te bunun karşılığı, yukarıdaki La, Do veya Re tuşunu cihaz ekranında işaretlemek olabilir. |
| [killihu · inScale](https://www.killihu.com/inscale/) | Beyaz tuşlarla çalarken siyah tuşlarla 20 gam veya akor kaydı arasında geçiş yapılabilir. Kayıt seçimi ve kök değişimi otomasyonla da yönetilebilir. | WhiteKeys [mevcut gamı Set ile saklıyor](../../whitekeys-state.js). Local kullanan bir Host üzerinde kıta ve nakarat için iki ayrı gamı çağırmak, [Follower’lara da yansıyan](../production-sharing.md) bir geçiş sağlayabilir. Her cihazın [Pass ve Ignore tercihleri](../../README.md#other-controls) korunabilir. |

**Zamanlama sınırı.** [Paylaşım kodu](../../whitekeys-sharing.js) Host güncellemelerini 100 ms aralıklarla denetliyor. Gerçek gecikmeyi ve farklı kanalların aynı vuruşta yeni gama geçip geçmediğini belirlemek için Live’da ölçüm gerekiyor.
