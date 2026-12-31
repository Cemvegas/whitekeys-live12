# Piano A · Kod incelemesi

[Karar geçmişi](index.md) · [Klavye kararları](akilli-klavye.md#ikinci-asama) · [Gereksinimler #29](https://github.com/Cemvegas/whitekeys-live12/issues/29) · [Kabul #33](https://github.com/Cemvegas/whitekeys-live12/issues/33)

31 Aralık 2026’da iki bağımsız inceleme, `Cemvegas/whitekeys-live12@4ca57f6` (Host 3) ile `Cemvegas/whitekeys-live12@a94b1b1` (Piano A) arasındaki [19 dosyayı](https://github.com/Cemvegas/whitekeys-live12/compare/4ca57f6...a94b1b1) değerlendirdi.

## Standards

İncelemede yazılı proje kurallarıyla veya mimari kararlarla çelişki bulunmadı. Beş bakım önerisi kayda geçti.

| İlk incelemedeki bulgu | Düzeltme |
| --- | --- |
| [Tuş önizlemesinde](../../whitekeys-keyboard.js) Play ve Edit kimlikleri tıklama ve bırakma sırasında ayrı ayrı hesaplanıyordu. | Play ve Edit için ayrı sayaçlar kullanıldı. Bir dinlemenin bitmesi diğerinin vurgusunu söndürmedi. |
| [MIDI](../../test-midi.cjs), [durum](../../test-state.cjs) ve [paylaşım](../../sharing-test-fixture.cjs) testlerinde Max mesajları ve zamanlayıcılar farklı davranıyordu. Durum testi Play tıklamasının ikinci argümanını atıyordu. | [Ortak test kodu](../../max-test-fixture.cjs) tüm argümanları iletti. Test, Mi (64) önizlemesi bitince girişin 64 ve çıkışın 67 olduğunu doğruladı. |
| [MIDI klavye eşlemesi](../../whitekeys-midi.js) hiçbir çağrının kullanmadığı ikinci bir oktav seçimine izin veriyordu. | Etiketler için yalnızca son fiziksel beyaz tuş esas alındı. |
| [Tuş çizimi](../../whitekeys-keyboard.js) aynı tuşun konum ve boyutlarını ayrı ayrı taşıyordu. | Çizim işlevlerine doğrudan tuş kaydı verildi. |
| [Paket testleri](../../test-packaging.py) geçici kopya hazırlığını ve hatalı bağlantı denetimini tekrarlıyordu. | Hatalı yamaları ayrı kopyada oluşturup sınayan adımlar ortaklaştırıldı. |

31 Aralık 2026 tarihli `Cemvegas/whitekeys-live12` değişiklikleri [test düzeneğini](https://github.com/Cemvegas/whitekeys-live12/commit/d5f04b6e922f4f3d0daa3217bc7b02110d7bc1d2), [dinleme ve oktav takibini](https://github.com/Cemvegas/whitekeys-live12/commit/d387f7cfc328f9dec5a66f579b8702e7c5f071a7), [tuş çizimini](https://github.com/Cemvegas/whitekeys-live12/commit/f109f52767509406cbe33526a9f1b0b221b13245) ve [paket denetimini](https://github.com/Cemvegas/whitekeys-live12/commit/5274786f4397cbd84ba8bb50eaed96997b243262) kapsadı.

## Spec

1. [Üst kök oku](https://github.com/Cemvegas/whitekeys-live12/issues/32) yalnızca sıradaki kökü göstermeliydi. Re minör pentatonikte Mi (76) çalındığında bilgi satırında Do’nun yanında da ok vardı. Fa’ya tıklanınca tuşta `D↑`, bilgi satırında `D↑2` görünüyordu. `Cemvegas/whitekeys-live12@bab827a` ile bilgi satırı ve tuş çizimi aynı kök işaretini kullandı. [Regresyon testinde](../../test-midi.cjs) Mi (76) → Do (84) yanında ok kalktı. Fa (77) tıklanınca `D↑` görüldü. Alt oktavda Do (48) çalındıktan sonra Mi (52) tıklanınca da `D↑` görüldü.
2. [Live 13 testinde](../../KURULUM-VE-TEST.md#piano-a) basılı nota yerel düzenleme sırasında kontrol ediliyordu. Host gamı değiştirirken Follower’da basılı notayı sınayan bir adım eksikti. `Cemvegas/whitekeys-live12@0823915` beşinci adıma Sol majörden La majöre geçişi ekledi. Beklenti, eski Sol’un (67) bırakılınca kapanması ve ilk yeni Do’nun (60) her iki kanalda da La (69) vermesiydi.

İncelemede MIDI eşlemesi, kayıt şeması, kimlik veya Host protokolü kapsamında plan dışı değişiklik bulunmadı. `Cemvegas/whitekeys-live12@5274786` için [üretim kontrolleri](../../check.py) ve [sekiz cihazlı simülasyon](../../test-sharing-performance.cjs) geçti. MIDI testinde 5.471, durum testinde 553 doğrulama yapıldı. Dokuz gezinme ve beş paketleme testi geçti. Gerçek Live 13 kullanıcı kabulü o tarihte [#33’te](https://github.com/Cemvegas/whitekeys-live12/issues/33) bekliyordu.

**Özet** · Standards tarafında 5 bakım önerisinin en önemlisi testte kaybolan fiziksel tuş bilgisiydi. Spec tarafında 2 bulgunun en önemlisi yanlış yerdeki üst kök işaretiydi. Yedi madde de ele alındı.
