# Akıllı klavyede hangi nota görünecek?

[Karar geçmişi](index.md) · [Yol haritasının ikinci aşaması](yol-haritasi.md)

## 2026-12-31 · A seçeneği, piyano görünümü

Kullanıcı, WhiteKeys EA görüşmesinde Piyano, Tuş haritası ve Dereceler taslaklarını karşılaştırdıktan sonra “a ile devam” diyerek **Piyano** görünümünü seçti. Bu karar, [geliştirme raporundaki](../research/whitekeys-gelistirme.md) bir üst kökü çalmadan bulma ihtiyacına karşılık geliyordu.

Seçilen taslakta siyah ve beyaz tuşlar piyano düzenindeydi. Beyaz tuşun üstündeki küçük etiket fiziksel tuşu, alttaki büyük etiket çıkacak notayı gösteriyordu. Kökler yeşil, seçilen tuş turuncuydu. Yukarı ok bir üst kökü işaretliyordu.

Re minör pentatonik örneğinde, orta Do’dan (MIDI 60) başlayan eşleme şöyleydi.

| Fiziksel tuş | C | D | E | F | G | A | B |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Çıkan nota | D | F | G | A | C | D ↑ | F |
| Çıkış MIDI numarası | 62 | 65 | 67 | 69 | 72 | 74 | 77 |

Bu örnek [Continuous Degrees kararını](../adr/0004-continuous-degrees-only.md) ve [`Cemvegas/whitekeys-live12@4ca57f6` sürümündeki MIDI eşlemesini](https://github.com/Cemvegas/whitekeys-live12/blob/4ca57f6/whitekeys-midi.js#L25-L34) izliyordu. Fiziksel La tuşu bir üst Re’yi çalıyordu. Aynı sürümün yerel simülasyonunda orta Do’nun üzerindeki Mi (64) Sol (67), bir oktav yukarıdaki Mi (76) ise Do (84) verdi. Bu yüzden tablodaki etiketler yalnızca gösterilen giriş oktavı için geçerliydi.

## 2026-12-31 · Tıklama davranışı ayrı bir karar

[`Cemvegas/whitekeys-live12@4ca57f6` sürümündeki Scale Keyboard](https://github.com/Cemvegas/whitekeys-live12/blob/4ca57f6/whitekeys-keyboard.js) üzerinde normal tıklama Local kaynağında gamı düzenliyordu. Option ile tıklama, [gamı değiştirmeden tuşun kendi notasını dinletiyordu](https://github.com/Cemvegas/whitekeys-live12/blob/4ca57f6/whitekeys-state.js#L167-L175). Kullanıcı A tasarımını seçtiğinde bu iki işlevin yeni görünümde nasıl sunulacağı henüz kararlaştırılmamıştı.

<a id="play-edit"></a>

## 2026-12-31 · Play ve Edit

Kullanıcı, WhiteKeys EA görüşmesinde ikinci etkileşimli taslağı inceledikten sonra aynı klavyede **Play** ve **Edit** arasında geçişi onayladı.

- **Play** görünümünde tuşa tıklamak, gamı değiştirmeden o tuşun üreteceği notayı kısa süreli dinletir.
- **Edit** görünümünde Local kaynağında bir notaya tıklamak o notayı gama ekler veya gamdan çıkarır. Kök korunur. Option ile tıklamak tuşun kendi notasını gamı değiştirmeden dinletir.

İki görünüm de [aynı MIDI eşlemesini](../adr/0004-continuous-degrees-only.md) kullanır. [Yerel değişiklikler hemen uygulanır](../adr/0005-immediate-scale-editing-and-sharing.md). Örneğin orta Do’nun üzerindeki Mi tuşu, Re minör pentatonikte Sol verir. Edit’te Mi’yi gama ekleyip Play’e dönünce aynı tuş Fa verir.

Karar sessiz bir görsel taslak üzerinden verildi. Live’da ses ve etkileşim doğrulaması bu kararın kapsamına girmedi.

<a id="oktav-takibi"></a>

## 2026-12-31 · Son çalınan beyaz tuşun oktavı

Kullanıcı, WhiteKeys EA görüşmesinde “Çaldığım oktavı takip etsin. Etiketler son bastığım beyaz tuşun oktavına geçsin.” diyerek Play’de gösterilen yedi tuşu belirledi. Tuşu bırakmak, siyah tuşa basmak veya ekrandan nota dinlemek son çalınan fiziksel beyaz tuşu değiştirmez.

Bu karar yalnızca ekrandaki giriş oktavıyla ilgiliydi. [`Cemvegas/whitekeys-live12@4ca57f6` sürümünün MIDI eşlemesi](https://github.com/Cemvegas/whitekeys-live12/blob/4ca57f6/whitekeys-midi.js#L25-L34) kullanılarak Re minör pentatonikte aşağıdaki sonuçlar doğrulandı.

| Fiziksel Mi | Play’de gösterilen giriş aralığı | Çıkan nota | Görünen bir Re’yi çalan tuş |
| --- | --- | --- | --- |
| Mi (52) | 48–59 | Re (50) | Mi (52) → Re (50) |
| Mi (64) | 60–71 | Sol (67) | La (69) → Re (74) |
| Mi (76) | 72–83 | Do (84) | Fa (77) → Re (86) |

<a id="ikinci-asama"></a>

## 2026-12-31 · Onaylanan geliştirme ve test sırası

Kullanıcı WhiteKeys EA görüşmesinde [ikinci aşamanın kapsamını](https://github.com/Cemvegas/whitekeys-live12/issues/29), cihazın Play görünümünde açılmasını, aşağıdaki dört işi ve testleri onayladı. GitHub’da yayımlanmasını ve geliştirmenin başlamasını istedi.

| İş | Kullanıcıya yansıyan sonuç | Ön koşul |
| --- | --- | --- |
| [#30 Play ve Edit](https://github.com/Cemvegas/whitekeys-live12/issues/30) | Görünen notayı dinleme ve gamı ayrı bir görünümde düzenleme | Bağımsız |
| [#31 Basılı tuşlar](https://github.com/Cemvegas/whitekeys-live12/issues/31) | Aynı sesi üreten iki tuşun basılı durumunu ayrı izleme | Bağımsız |
| [#32 Oktav takibi](https://github.com/Cemvegas/whitekeys-live12/issues/32) | Son fiziksel beyaz tuşun oktavını, yeni eşlemeyi ve vurguları birlikte gösterme | #30 ve #31 |
| [#33 Tek AMXD ve Live 13 kabulü](https://github.com/Cemvegas/whitekeys-live12/issues/33) | Sekiz cihazda performans kontrolü, kod incelemesi, paketleme ve kullanıcı testi | #32 |

Kullanıcı, fiziksel tuş ile çıkış notası arasındaki eşlemenin, tuşların bırakılmasının, Panic’in ve Host gam değişikliklerinin otomatik olarak sınanmasını istedi. Gerçek Live 13 kabulünü kendisi yapacaktı. Bu karar [Host aşamasının kabulünden](host-gam-gecisi.md#ilk-asama) ayrı tutuldu.
