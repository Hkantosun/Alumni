/**
 * Legal pages: GET /gizlilik (privacy notice, KVKK aydınlatma metni).
 * The text describes what this application actually stores; update it when that changes.
 * PRIVACY_CONTACT_EMAIL (optional) adds a contact address for data requests.
 */

const MintlifyTheme = require('./mintlifyTheme');

const UPDATED_AT = '9 Aralık 2026';

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const SECTIONS = [
  {
    id: 'sorumlu',
    title: 'Veri sorumlusu',
    body: `
      <p>Bu portal, İstanbul Üniversitesi İktisat Fakültesi Yönetim Bilişim Sistemleri Bölümü mezunları, öğrencileri ve akademik personeli için hazırlanmış bir öğrenci projesidir. Kişisel verileriniz 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında, aşağıda açıklanan amaçlarla ve sınırlarla işlenir.</p>
    `
  },
  {
    id: 'veriler',
    title: 'Hangi verileri topluyoruz',
    body: `
      <ul>
        <li><strong>Hesap bilgileri:</strong> ad, soyad, e-posta adresi, şifrenizin geri çevrilemez özeti (şifrenin kendisi saklanmaz), telefon (isteğe bağlı) ve rolünüz (mezun, öğrenci, akademik personel).</li>
        <li><strong>Profil bilgileri:</strong> bölüm, mezuniyet veya giriş yılı, öğrenci numarası, iş unvanı, şirket, şehir, ilgi ve araştırma alanları, mentorluk tercihi gibi sizin girdiğiniz bilgiler.</li>
        <li><strong>Yüklediğiniz dosyalar:</strong> profil fotoğrafı ve özgeçmiş (CV) dosyası.</li>
        <li><strong>Portal içi etkinlik:</strong> iş ilanlarına başvurularınız, bağlantı istekleriniz, diğer kullanıcılarla mesajlarınız ve okundu bilgisi, mentorluk istekleri.</li>
        <li><strong>Google veya GitHub ile giriş:</strong> bu yolla giriş yaparsanız sağlayıcının bize ilettiği ad, e-posta adresi ve hesap kimliği. Şifrenize veya başka hesap verilerinize erişmeyiz.</li>
        <li><strong>Teknik kayıtlar:</strong> güvenlik ve hata takibi için istek zamanı, istenen adres ve yanıt durumu. Kötüye kullanımı sınırlamak için IP adresiniz kısa süreli (en çok 24 saat) sayaçlarda tutulur.</li>
      </ul>
    `
  },
  {
    id: 'amac',
    title: 'Verileri ne için kullanıyoruz',
    body: `
      <ul>
        <li>Hesabınızı oluşturmak, oturumunuzu açık tutmak ve kimliğinizi doğrulamak.</li>
        <li>Profilinizi portalın diğer kayıtlı kullanıcılarına göstermek; mezun, öğrenci ve akademisyenlerin birbirine ulaşmasını sağlamak.</li>
        <li>İş ve staj başvurularınızı ilan sahibine iletmek, başvuru durumunu size göstermek.</li>
        <li>Bağlantı kurduğunuz kişilerle mesajlaşmanızı sağlamak.</li>
        <li>Hesap doğrulama ve şifre sıfırlama e-postaları göndermek.</li>
        <li>Portalın güvenliğini sağlamak ve hataları gidermek.</li>
      </ul>
      <p>Verileriniz reklam, pazarlama veya profil çıkarma amacıyla kullanılmaz ve satılmaz.</p>
    `
  },
  {
    id: 'gorunurluk',
    title: 'Bilgilerinizi kimler görür',
    body: `
      <ul>
        <li><strong>Profiliniz</strong> yalnızca portala giriş yapmış kullanıcılara görünür.</li>
        <li><strong>Başvurularınız</strong> ilgili ilanı yayımlayan kişi ve portal yöneticileri tarafından görülür.</li>
        <li><strong>Mesajlarınız</strong> yalnızca konuştuğunuz kişi ile sizin aranızdadır.</li>
        <li><strong>Portal yöneticileri</strong> portalın işletilmesi için hesapları ve içerikleri görüntüleyebilir, düzenleyebilir.</li>
      </ul>
    `
  },
  {
    id: 'hizmetler',
    title: 'Kullandığımız hizmetler',
    body: `
      <p>Portal aşağıdaki hizmetlerle çalışır. Bu hizmetler verileri yalnızca portalın işlemesi için gereken ölçüde işler:</p>
      <ul>
        <li><strong>DigitalOcean:</strong> sunucu ve veritabanı barındırma (Avrupa'daki veri merkezleri).</li>
        <li><strong>Google ve GitHub:</strong> yalnızca bu sağlayıcılarla giriş yapmayı seçerseniz.</li>
        <li><strong>Cloudinary:</strong> etkinse profil fotoğrafı ve CV dosyalarının saklanması.</li>
        <li><strong>Mailtrap:</strong> etkinse doğrulama ve şifre sıfırlama e-postalarının gönderimi.</li>
        <li><strong>Google Fonts ve DiceBear:</strong> sayfa yazı tipleri ve varsayılan profil resimleri. Tarayıcınız bu dosyaları doğrudan bu hizmetlerden indirir.</li>
      </ul>
      <p>Bu hizmetlerin bir kısmı yurt dışında bulunduğundan verileriniz yurt dışına aktarılabilir.</p>
    `
  },
  {
    id: 'cerezler',
    title: 'Çerezler',
    body: `
      <p>Portal yalnızca çalışması için zorunlu çerezleri kullanır. Reklam, analiz veya takip çerezi kullanılmaz.</p>
      <ul>
        <li><code>alumni_session</code>: oturumunuzu açık tutar (1 ila 7 gün).</li>
        <li><code>alumni_return_to</code>: giriş yaptıktan sonra gitmek istediğiniz sayfaya dönmenizi sağlar (1 saat).</li>
        <li><code>alumni_oauth_state</code>: Google veya GitHub ile girişi güvenli hale getirir (10 dakika).</li>
      </ul>
    `
  },
  {
    id: 'saklama',
    title: 'Saklama ve güvenlik',
    body: `
      <p>Verileriniz hesabınız açık olduğu sürece saklanır. Hesabınızın silinmesini istediğinizde profiliniz, başvurularınız, bağlantılarınız ve mesajlarınız silinir. Bağlantılar HTTPS ile şifrelenir, şifreler geri çevrilemez biçimde saklanır, veritabanına internetten doğrudan erişilemez.</p>
    `
  },
  {
    id: 'haklar',
    title: 'Haklarınız',
    body: `
      <p>KVKK'nın 11. maddesi uyarınca verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme, eksik veya yanlış verilerin düzeltilmesini, verilerinizin silinmesini isteme ve işlemeye itiraz etme haklarına sahipsiniz. Profil bilgilerinizin çoğunu profil sayfanızdan kendiniz düzeltebilirsiniz.</p>
    `
  }
];

const LegalViews = {
  renderPrivacyPage() {
    const contactEmail = (process.env.PRIVACY_CONTACT_EMAIL || '').trim();
    const contactLine = contactEmail
      ? `Talepleriniz için <a href="mailto:${escapeHtml(contactEmail)}">${escapeHtml(contactEmail)}</a> adresine yazabilirsiniz.`
      : 'Talepleriniz için portal yöneticilerine veya YBS Bölüm Sekreterliğine başvurabilirsiniz.';

    const toc = SECTIONS.map(s => `<li><a href="#${s.id}">${s.title}</a></li>`).join('');
    const body = SECTIONS.map(s => `
      <section class="lg-section" id="${s.id}">
        <h2>${s.title}</h2>
        ${s.body}
        ${s.id === 'haklar' ? `<p>${contactLine}</p>` : ''}
      </section>
    `).join('');

    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Gizlilik Politikası — İÜ YBS Mezun ve Kariyer Portalı</title>
        <meta name="description" content="İÜ YBS Mezun ve Kariyer Portalı'nın hangi kişisel verileri topladığı, nasıl kullandığı ve haklarınız.">
        <link rel="icon" href="/favicon.png?v=4" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <style>
          ${MintlifyTheme.getBaseStyles()}

          .lg-head { padding-top: clamp(44px, 5vw, 88px); padding-bottom: clamp(28px, 3vw, 48px); border-bottom: 1px solid var(--ink); }
          .lg-title { font-family: var(--font-display); font-weight: 400; font-size: clamp(38px, 5vw, 72px); line-height: 1.04; letter-spacing: -0.035em; color: var(--ink); }
          .lg-lead { margin-top: 18px; max-width: 62ch; font-size: 18px; line-height: 1.6; color: var(--charcoal); }
          .lg-date { margin-top: 14px; font-size: 14px; color: var(--steel); }
          .lg-layout { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 8fr); gap: clamp(28px, 5vw, 80px); padding-top: clamp(32px, 4vw, 56px); padding-bottom: clamp(56px, 6vw, 104px); }
          .lg-toc { position: sticky; top: 96px; align-self: start; }
          .lg-toc ol { list-style: none; padding: 0; margin: 0; border-left: 1px solid var(--hairline); }
          .lg-toc a { display: block; padding: 8px 0 8px 16px; font-size: 15px; color: var(--charcoal); text-decoration: none; }
          .lg-toc a:hover { color: var(--ink); text-decoration: underline; text-underline-offset: 4px; }
          .lg-section { padding-bottom: 36px; margin-bottom: 36px; border-bottom: 1px solid var(--hairline); scroll-margin-top: 96px; }
          .lg-section:last-child { border-bottom: 0; margin-bottom: 0; }
          .lg-section h2 { font-family: var(--font-display); font-weight: 400; font-size: clamp(26px, 2.4vw, 36px); letter-spacing: -0.02em; color: var(--ink); margin-bottom: 14px; }
          .lg-section p, .lg-section li { font-size: 17px; line-height: 1.7; color: var(--charcoal); max-width: 68ch; }
          .lg-section p + p, .lg-section ul + p { margin-top: 12px; }
          .lg-section ul { padding-left: 20px; display: grid; gap: 8px; }
          .lg-section strong { color: var(--ink); font-weight: 600; }
          .lg-section code { font-family: var(--font-mono, monospace); font-size: 14px; padding: 2px 6px; border-radius: 4px; background-color: var(--sand); color: var(--ink); }
          .lg-section a { color: var(--ink); text-underline-offset: 4px; }
          @media (max-width: 900px) {
            .lg-layout { grid-template-columns: minmax(0, 1fr); }
            .lg-toc { position: static; }
          }
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('about')}

        <main class="page-main">
          <div class="container lg-head">
            <h1 class="lg-title">Gizlilik Politikası</h1>
            <p class="lg-lead">Portalın hangi kişisel verileri topladığını, bunları ne için kullandığını ve verileriniz üzerindeki haklarınızı burada bulabilirsiniz.</p>
            <p class="lg-date">Son güncelleme: ${UPDATED_AT}</p>
          </div>

          <div class="container lg-layout">
            <nav class="lg-toc" aria-label="Bölümler"><ol>${toc}</ol></nav>
            <div>${body}</div>
          </div>
        </main>

        ${MintlifyTheme.renderFooter()}
      </body>
      </html>
    `;
  }
};

module.exports = LegalViews;
