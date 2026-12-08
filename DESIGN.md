# Tasarım Sistemi

Görsel kuralların tek kaynağı [`brand.md`](./brand.md) dosyasıdır. Bu dosya kuralların kodda nerede uygulandığını gösterir.

| Alan | Dosya |
|---|---|
| Renk, yazı tipi, köşe değişkenleri ve ortak bileşenler | `backend/src/views/mintlifyTheme.js` |
| Satır içi stillerin yerine geçen yardımcı sınıflar | `backend/src/views/utilityStyles.js` |
| Ana sayfa ve Hakkında | `backend/src/views/homeView.js` |
| Diğer Express sayfaları | `backend/src/views/*View.js`, `*Views.js` |
| React panel renkleri | `frontend/src/index.css` |

- Sabit renk yazmak yerine `:root` değişkeni kullanın.
- Yeni satır içi `style` eklemeyin; önce ortak bileşene veya yardımcı sınıfa bakın.
- `mintlifyTheme.js` adı eskiden kalmadır; içeriği `brand.md` kurallarını uygular.
