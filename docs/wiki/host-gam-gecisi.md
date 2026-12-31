# Host gam değişimini ne zaman iletmeli?

[Karar geçmişi](index.md) · [Yol haritasının ilk aşaması](yol-haritasi.md)

## 2026-12-31 · A seçeneği

Kullanıcı, WhiteKeys EA görüşmesinde “a ile devam edelim” diyerek **gam değişikliğinin bir sonraki vuruşu veya ölçüyü beklemeden Follower’lara mümkün olan en kısa sürede ulaşmasını** seçti. Geçiş sırasında basılı tutulan bir tuş bırakıldığında, ilk çaldığı nota aynı MIDI kanalında kapanmalıydı. Kararda belirli bir gecikme süresi veya kanalların eşzamanlı geçişi garanti edilmedi.

## 2026-10-11 · Önceki kararlar

[ADR 0005](../adr/0005-immediate-scale-editing-and-sharing.md) yerel gamın anında değişmesini ve basılı notaların özgün hedeflerinde kapanmasını belirledi. [ADR 0007](../adr/0007-single-active-host-and-automatic-follow.md) Set başına tek aktif Host ve otomatik takibi tanımladı. [ADR 0008](../adr/0008-automatic-identity-conflict-resolution.md) aynı kimliğe sahip cihazlar arasındaki çakışmanın otomatik çözülmesini benimsedi.

## 2026-12-31 · Zamanlama kanıtı

[`Cemvegas/whitekeys-live12@cd56cb5`](https://github.com/Cemvegas/whitekeys-live12/commit/cd56cb5) sürümünde [paylaşım zamanlayıcısı](https://github.com/Cemvegas/whitekeys-live12/blob/cd56cb5/whitekeys-sharing.js#L60-L69) 100 ms aralıkla çalışacak şekilde ayarlanmıştı. [MIDI kodu](https://github.com/Cemvegas/whitekeys-live12/blob/cd56cb5/whitekeys-midi.js#L35-L55) tuşa basıldığında çıkan notayı kanal ve giriş notasıyla birlikte kaydediyordu.

2026-12-31 tarihli [geliştirme raporundaki](../research/whitekeys-gelistirme.md) simülasyonda Follower, Host’tan önce çalıştırıldığında yeni gamı bir sonraki turda aldı. Deney gerçek Live gecikmesini ölçmedi.
