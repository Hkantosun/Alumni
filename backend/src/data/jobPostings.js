/**
 * Job and internship postings shown on the portal, three per department of the faculty.
 * They are demo data: the companies are made up (no real company names or logos), and applications are
 * made on the portal, so no posting links to a company site.
 * deptCode matches departments.code; days is how long the posting stays open.
 */
const jobPostings = [
  // Yönetim Bilişim Sistemleri
  {
    deptCode: 'YBS', title: 'Veri Analisti Stajyeri', company: 'Kumbara Dijital Ticaret', location: 'İstanbul, Şişli (hibrit)', job_type: 'Internship', days: 30,
    description: 'Satış ve müşteri verisini SQL ile sorgulayıp haftalık raporları hazırlayan ekibe katılacak stajyer arıyoruz.\n\nAradığımız: 3. veya 4. sınıf öğrencisi olmak, SQL ve Excel bilmek, Python ya da Power BI ile çalışmış olmak artı.\n\nStaj süresi 3 ay, haftada en az 3 gün.'
  },
  {
    deptCode: 'YBS', title: 'ERP Danışmanı (Yeni Mezun)', company: 'Ekin Ev Aletleri', location: 'İstanbul, Ümraniye', job_type: 'Full-time', days: 45,
    description: 'SAP S/4HANA projelerinde iş birimlerinin ihtiyaçlarını toplayıp sisteme uyarlayan danışman ekibine yeni mezun arkadaş katılacak.\n\nAradığımız: Yönetim Bilişim Sistemleri veya benzeri bölümden mezun olmak, iş süreçlerine ilgi duymak, iyi derecede İngilizce.\n\nİlk 6 ay boyunca eğitim programına katılırsınız.'
  },
  {
    deptCode: 'YBS', title: 'İş Analisti', company: 'Dalga İletişim', location: 'İstanbul (hibrit)', job_type: 'Full-time', days: 40,
    description: 'Dijital kanallarda yeni özellikleri ürün ve yazılım ekipleriyle birlikte tasarlayacak iş analisti arıyoruz. İhtiyaçları yazar, süreç akışlarını çizer, test senaryolarını hazırlarsınız.\n\nAradığımız: 0-2 yıl deneyim, BPMN veya UML ile süreç modelleme, Jira ve Confluence ile çalışmış olmak artı.'
  },

  // İktisat
  {
    deptCode: 'IKT', title: 'Ekonomist Yardımcısı', company: 'Pusula Portföy Yönetimi', location: 'İstanbul, Levent', job_type: 'Full-time', days: 40,
    description: 'Türkiye ve küresel ekonomiye dair aylık bültenleri hazırlayan araştırma ekibine ekonomist yardımcısı arıyoruz. Enflasyon, faiz ve büyüme verilerini izler, kısa notlar yazarsınız.\n\nAradığımız: İktisat mezunu olmak, makroekonomiye güçlü ilgi, Excel ve EViews ya da R bilgisi, iyi derecede İngilizce.'
  },
  {
    deptCode: 'IKT', title: 'Makroekonomik Araştırma Stajyeri', company: 'Anadolu Ekonomi Araştırmaları Merkezi', location: 'Ankara', job_type: 'Internship', days: 30,
    description: 'Dış ticaret ve istihdam üzerine süren iki araştırma projesinde veri derleme ve literatür taramasına destek olacak stajyer arıyoruz.\n\nAradığımız: İktisat bölümünde 3. veya 4. sınıf öğrencisi olmak, TÜİK ve TCMB veri tabanlarını kullanabilmek.\n\nStaj süresi 2 ay, tam zamanlı.'
  },
  {
    deptCode: 'IKT', title: 'Fiyatlandırma Analisti', company: 'Sepetçi Online', location: 'İstanbul, Kağıthane', job_type: 'Full-time', days: 35,
    description: 'Kategori ekipleriyle birlikte fiyat esnekliğini ölçen ve kampanya kararlarını veriyle destekleyen analist arıyoruz.\n\nAradığımız: İktisat veya benzeri bölümden mezun olmak, mikroekonomi ve talep analizine hâkim olmak, SQL bilmek.'
  },

  // Ekonometri
  {
    deptCode: 'EKO', title: 'Talep Tahmini Uzmanı', company: 'Çarşı Hızlı Teslimat', location: 'İstanbul (hibrit)', job_type: 'Full-time', days: 40,
    description: 'Depolarımızın günlük sipariş tahminlerini üreten modelleri geliştirecek uzman arıyoruz. Zaman serisi modelleri kurar, tahmin hatalarını izler, sonuçları operasyon ekibine anlatırsınız.\n\nAradığımız: Ekonometri veya istatistik mezunu olmak, ARIMA ve regresyon modellerinde deneyim, Python ya da R.'
  },
  {
    deptCode: 'EKO', title: 'Risk Modelleme Stajyeri', company: 'Mavera Bank', location: 'İstanbul, Levent', job_type: 'Internship', days: 30,
    description: 'Kredi riski modelleri ekibinde skor kartlarının doğrulanmasına destek olacak stajyer arıyoruz.\n\nAradığımız: Ekonometri bölümünde 3. veya 4. sınıf öğrencisi olmak, lojistik regresyon bilmek, SAS, R veya Python ile çalışmış olmak.\n\nStaj süresi 3 ay.'
  },
  {
    deptCode: 'EKO', title: 'Veri ve İstatistik Uzmanı', company: 'Ulusal Veri Bilimi Enstitüsü', location: 'Kocaeli', job_type: 'Full-time', days: 45,
    description: 'Kamu kurumları için yürütülen veri analizi projelerinde anket tasarımı, örneklem ve istatistiksel çıkarım işlerini üstlenecek uzman arıyoruz.\n\nAradığımız: Ekonometri veya istatistik mezunu olmak, örnekleme yöntemleri ve hipotez testlerine hâkim olmak.'
  },

  // Maliye
  {
    deptCode: 'MLY', title: 'Vergi Danışmanlığı Asistanı', company: 'Denge Denetim ve Danışmanlık', location: 'İstanbul, Şişli', job_type: 'Full-time', days: 40,
    description: 'Kurumlar vergisi ve KDV beyannamelerinin hazırlanması ile vergi incelemelerine destek olacak asistan arıyoruz.\n\nAradığımız: Maliye mezunu olmak, vergi mevzuatına ilgi duymak, ileride YMM olmayı hedeflemek artı.\n\nSMMM stajı için uygun bir pozisyondur.'
  },
  {
    deptCode: 'MLY', title: 'Bütçe ve Raporlama Stajyeri', company: 'Atlas Savunma Teknolojileri', location: 'Ankara', job_type: 'Internship', days: 30,
    description: 'Mali işler biriminde yıllık bütçe hazırlığı ve aylık sapma raporlarına destek olacak stajyer arıyoruz.\n\nAradığımız: Maliye veya işletme bölümünde 3. veya 4. sınıf öğrencisi olmak, Excel ile rahat çalışmak.\n\nStaj süresi 2 ay.'
  },
  {
    deptCode: 'MLY', title: 'Kamu Maliyesi Araştırma Asistanı', company: 'Anadolu Ekonomi Araştırmaları Merkezi', location: 'Ankara', job_type: 'Part-time', days: 35,
    description: 'Belediye bütçeleri ve vergi harcamaları üzerine bir araştırmada veri derleme ve tablo hazırlığı yapacak yarı zamanlı asistan arıyoruz.\n\nAradığımız: Maliye bölümünde lisans veya yüksek lisans öğrencisi olmak, kamu bütçesi kavramlarına hâkim olmak.'
  },

  // İşletme
  {
    deptCode: 'ISL', title: 'Pazarlama Stajyeri', company: 'Kuzgun Oyun Stüdyosu', location: 'İstanbul, Levent', job_type: 'Internship', days: 30,
    description: 'Oyunlarımızın kullanıcı edinme kampanyalarında rakip analizi, kreatif testleri ve kampanya raporlarına destek olacak stajyer arıyoruz.\n\nAradığımız: İşletme bölümünde öğrenci olmak, veriyle karar vermeye ilgi duymak, iyi derecede İngilizce.\n\nStaj süresi 3 ay.'
  },
  {
    deptCode: 'ISL', title: 'Finansal Planlama Uzman Yardımcısı', company: 'Yeşilyol Elektrikli Araçlar', location: 'Bursa', job_type: 'Full-time', days: 45,
    description: 'Üretim maliyetleri ve yatırım bütçesi için finansal modeller hazırlayan ekibe uzman yardımcısı arıyoruz.\n\nAradığımız: İşletme mezunu olmak, finansal tablo analizi ve maliyet muhasebesi bilmek, ileri düzey Excel.'
  },
  {
    deptCode: 'ISL', title: 'İnsan Kaynakları Uzman Yardımcısı', company: 'Köprü Yazılım', location: 'Uzaktan', job_type: 'Remote', days: 35,
    description: 'İşe alım süreçlerini yürüten ve çalışan deneyimi projelerini destekleyen insan kaynakları ekibine katılacak arkadaş arıyoruz. Aday görüşmelerini planlar, ilanları yönetir, oryantasyon programını yürütürsünüz.\n\nAradığımız: İşletme mezunu olmak, iletişimi güçlü olmak, iyi derecede İngilizce.'
  }
];

/**
 * Questions asked on each posting's application form, keyed by posting title.
 * Types: yes_no, number (with an optional unit), select (with options) and text (one line).
 */
const YES_NO = 'yes_no';
const questionsByTitle = {
  'Veri Analisti Stajyeri': [
    { label: 'Kaçıncı sınıftasınız?', type: 'select', options: ['2. sınıf', '3. sınıf', '4. sınıf', 'Yüksek lisans'] },
    { label: 'SQL ile sorgu yazma deneyiminiz var mı?', type: YES_NO },
    { label: 'Haftada en az 3 gün staj yapabilir misiniz?', type: YES_NO },
    { label: 'Kullandığınız raporlama araçları neler?', type: 'text', required: false }
  ],
  'ERP Danışmanı (Yeni Mezun)': [
    { label: 'Mezuniyet tarihiniz (yıl)', type: 'number', unit: 'yıl' },
    { label: 'SAP veya başka bir ERP sistemiyle çalıştınız mı?', type: YES_NO },
    { label: 'İngilizce seviyeniz', type: 'select', options: ['Başlangıç', 'Orta', 'İleri', 'Anadil düzeyinde'] }
  ],
  'İş Analisti': [
    { label: 'İş analizi alanında kaç yıl deneyiminiz var?', type: 'number', unit: 'yıl' },
    { label: 'BPMN veya UML ile süreç modellediniz mi?', type: YES_NO },
    { label: 'Hibrit çalışma için İstanbul ofisine gelebilir misiniz?', type: YES_NO }
  ],
  'Ekonomist Yardımcısı': [
    { label: 'Hangi ekonometri yazılımlarını kullanıyorsunuz?', type: 'select', options: ['EViews', 'R', 'Stata', 'Python', 'Hiçbiri'] },
    { label: 'İngilizce seviyeniz', type: 'select', options: ['Başlangıç', 'Orta', 'İleri', 'Anadil düzeyinde'] },
    { label: 'Daha önce yayımlanmış bir rapor veya yazınız var mı?', type: YES_NO },
    { label: 'Varsa yazınızın bağlantısı', type: 'text', required: false }
  ],
  'Makroekonomik Araştırma Stajyeri': [
    { label: 'Kaçıncı sınıftasınız?', type: 'select', options: ['2. sınıf', '3. sınıf', '4. sınıf', 'Yüksek lisans'] },
    { label: 'TÜİK veya TCMB EVDS veri tabanını kullandınız mı?', type: YES_NO },
    { label: 'Ankara\'da 2 ay tam zamanlı staj yapabilir misiniz?', type: YES_NO }
  ],
  'Fiyatlandırma Analisti': [
    { label: 'Veri analizi alanında kaç yıl deneyiminiz var?', type: 'number', unit: 'yıl' },
    { label: 'SQL seviyeniz', type: 'select', options: ['Hiç kullanmadım', 'Temel', 'Orta', 'İleri'] },
    { label: 'Fiyat esnekliği veya talep analizi üzerine çalıştınız mı?', type: YES_NO }
  ],
  'Talep Tahmini Uzmanı': [
    { label: 'Zaman serisi modelleme alanında kaç yıl deneyiminiz var?', type: 'number', unit: 'yıl' },
    { label: 'Hangi dili kullanıyorsunuz?', type: 'select', options: ['Python', 'R', 'İkisi de'] },
    { label: 'ARIMA veya Prophet ile tahmin modeli kurdunuz mu?', type: YES_NO }
  ],
  'Risk Modelleme Stajyeri': [
    { label: 'Kaçıncı sınıftasınız?', type: 'select', options: ['2. sınıf', '3. sınıf', '4. sınıf', 'Yüksek lisans'] },
    { label: 'Lojistik regresyon modeli kurdunuz mu?', type: YES_NO },
    { label: 'Not ortalamanız (4 üzerinden)', type: 'number', unit: '/ 4' }
  ],
  'Veri ve İstatistik Uzmanı': [
    { label: 'Anket veya örneklem tasarımı yaptınız mı?', type: YES_NO },
    { label: 'Kullandığınız istatistik yazılımı', type: 'select', options: ['SPSS', 'R', 'Stata', 'Python', 'SAS'] },
    { label: 'Gebze\'deki ofiste tam zamanlı çalışabilir misiniz?', type: YES_NO }
  ],
  'Vergi Danışmanlığı Asistanı': [
    { label: 'SMMM stajına başladınız mı?', type: YES_NO },
    { label: 'İngilizce seviyeniz', type: 'select', options: ['Başlangıç', 'Orta', 'İleri', 'Anadil düzeyinde'] },
    { label: 'Vergi mevzuatında en çok ilgilendiğiniz alan', type: 'text', required: false }
  ],
  'Bütçe ve Raporlama Stajyeri': [
    { label: 'Kaçıncı sınıftasınız?', type: 'select', options: ['2. sınıf', '3. sınıf', '4. sınıf', 'Yüksek lisans'] },
    { label: 'Excel seviyeniz', type: 'select', options: ['Temel', 'Orta', 'İleri (pivot, makro)'] },
    { label: 'Ankara\'da 2 ay staj yapabilir misiniz?', type: YES_NO }
  ],
  'Kamu Maliyesi Araştırma Asistanı': [
    { label: 'Öğrenim düzeyiniz', type: 'select', options: ['Lisans', 'Yüksek lisans', 'Doktora'] },
    { label: 'Haftada kaç saat çalışabilirsiniz?', type: 'number', unit: 'saat' },
    { label: 'Belediye veya merkezi yönetim bütçesiyle ilgili çalışmanız oldu mu?', type: YES_NO }
  ],
  'Pazarlama Stajyeri': [
    { label: 'Kaçıncı sınıftasınız?', type: 'select', options: ['2. sınıf', '3. sınıf', '4. sınıf', 'Yüksek lisans'] },
    { label: 'Mobil oyun oynuyor musunuz?', type: YES_NO },
    { label: 'En son incelediğiniz reklam kampanyası hangisiydi?', type: 'text', required: false }
  ],
  'Finansal Planlama Uzman Yardımcısı': [
    { label: 'Finans alanında kaç yıl deneyiminiz var?', type: 'number', unit: 'yıl' },
    { label: 'Excel seviyeniz', type: 'select', options: ['Temel', 'Orta', 'İleri (pivot, makro)'] },
    { label: 'Bursa\'ya taşınmaya veya Gemlik\'te çalışmaya uygun musunuz?', type: YES_NO }
  ],
  'İnsan Kaynakları Uzman Yardımcısı': [
    { label: 'İşe alım veya İK alanında deneyiminiz var mı?', type: YES_NO },
    { label: 'İngilizce seviyeniz', type: 'select', options: ['Başlangıç', 'Orta', 'İleri', 'Anadil düzeyinde'] },
    { label: 'Uzaktan çalışmak için uygun bir ortamınız var mı?', type: YES_NO }
  ]
};

// Each question gets a stable id within its posting; questions are required unless marked otherwise
jobPostings.forEach(job => {
  job.questions = (questionsByTitle[job.title] || []).map((q, i) => ({ id: `q${i + 1}`, required: true, ...q }));
});

module.exports = jobPostings;
