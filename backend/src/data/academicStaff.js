/**
 * Key academic staff of the Faculty of Economics departments listed on the portal:
 * department heads, their deputies and, where needed, chairs of the divisions (anabilim dalı).
 * Source: https://iktisat.istanbul.edu.tr/tr/akademikkadro (read on 2 December 2026);
 * photos come from each person's official profile page (read on 3 December 2026).
 * These people are directory entries, not portal accounts.
 * Person row: [title, name, duty, division, slug of the official profile page, photo id]
 * An empty photo id means the profile page has no photo; initials are shown instead.
 */
const PROFILE_BASE = 'https://profil.istanbul.edu.tr/tr/p/';
const PHOTO_BASE = 'https://cdn.istanbul.edu.tr/image/A0FB851BD9/';

const departments = [
  {
    name: 'Yönetim Bilişim Sistemleri',
    people: [
      ['Prof. Dr.', 'Rasim Özcan', 'Bölüm Başkanı', 'Yönetim Bilişim Sistemleri Anabilim Dalı', 'rasim.ozcan', 'CCDE0A6E80034385A3310C814FDB2FB9'],
      ['Doç. Dr.', 'Emre Akadal', 'Bölüm Başkan Yardımcısı', 'Yönetim Bilişim Sistemleri Anabilim Dalı', 'emre.akadal', '44A42F3D754A3A38E053F30014ACE3C6'],
      ['Prof.', 'Gökhan Övenç', '', 'Yönetim Bilişim Sistemleri Anabilim Dalı', 'gokhanovenc', '666FCCF8A8824CE9A426B009F74B56AA'],
      ['Doç. Dr.', 'Elif Kartal', '', 'Yönetim Bilişim Sistemleri Anabilim Dalı', 'elifk', '6DC4B858011C4163A04394BCC12EBE6C']
    ]
  },
  {
    name: 'Ekonometri',
    people: [
      ['Prof. Dr.', 'Kutluk Kağan Sümer', 'Bölüm Başkanı', 'Yöneylem Anabilim Dalı', 'kutluk', '2BB70B7B226546D9837141B67A87656A'],
      ['Prof. Dr.', 'Sema Ulutürk Akman', 'Bölüm Başkan Yardımcısı, Anabilim Dalı Başkanı', 'İstatistik Anabilim Dalı', 'akmans', 'AAE582339B5E41AABE5048B624BDEE74'],
      ['Prof. Dr.', 'Mustafa Tekin', 'Bölüm Başkan Yardımcısı, Anabilim Dalı Başkanı', 'Yöneylem Anabilim Dalı', 'mustafatek', '83AB7DDBC419477391926273066EE47A'],
      ['Prof. Dr.', 'Handan Yolsal', '', 'İstatistik Anabilim Dalı', 'yolsalh', '118569000B1A466AB32ACA05B955DF53']
    ]
  },
  {
    name: 'İktisat',
    people: [
      ['Prof. Dr.', 'Selman Yılmaz', 'Bölüm Başkanı, Anabilim Dalı Başkanı', 'İktisat Politikası Anabilim Dalı', 'selmany', '84EF870E6C5741CD80B660916E73D72B'],
      ['Prof. Dr.', 'Çiğdem Börke Tunalı Çakır', 'Bölüm Başkan Yardımcısı, Anabilim Dalı Başkanı', 'Teknoloji ve Sanayi İktisadı Anabilim Dalı', 'cbtunali', '0E28E76E0B5C456FBBCED1486223205F'],
      ['Dr. Öğr. Üyesi', 'Yeşim Erönal', 'Bölüm Başkan Yardımcısı', 'İktisat Politikası Anabilim Dalı', 'yesimeronal', '558B85099DE4484E9E99ED52D3FA643D'],
      ['Prof. Dr.', 'Dündar Murat Demiröz', 'Anabilim Dalı Başkanı', 'İktisadi Gelişme ve Uluslararası İktisat Anabilim Dalı', 'dundar.demiroz', '61C7D5C69B6845A3B93E9958F5E85471']
    ]
  },
  {
    name: 'İşletme',
    people: [
      ['Prof. Dr.', 'Mahmut Hızıroğlu', 'Bölüm Başkanı, Anabilim Dalı Başkanı', 'Sayısal Yöntemler Anabilim Dalı', 'mhiziroglu', 'FB2262DCB82247AC820C1C27C8430162'],
      ['Doç. Dr.', 'Arif Saldanlı', 'Bölüm Başkan Yardımcısı', 'Finans Anabilim Dalı', 'saldanli', '7989E45D0C514E749CB00B445DDDFA56'],
      ['Doç. Dr.', 'Elçin Şişmanoğlu', 'Bölüm Başkan Yardımcısı', 'Muhasebe Anabilim Dalı', 'elcins', '3ABFF4D08B004256B7B86A1E6D5A6744'],
      ['Prof. Dr.', 'Erdinç Altay', 'Anabilim Dalı Başkanı', 'Finans Anabilim Dalı', 'eraltay', 'A0362A0C14A44A81B72AA09D909D4668']
    ]
  },
  {
    name: 'Maliye',
    people: [
      ['Prof. Dr.', 'Naci Tolga Saruç', 'Bölüm Başkanı, Anabilim Dalı Başkanı', 'Mali İktisat Anabilim Dalı', 'naci.saruc', '60EB638503D0455E95E49200F962F375'],
      ['Dr. Öğr. Üyesi', 'Zinnur Tunç', 'Bölüm Başkan Yardımcısı', 'Mali Hukuk Anabilim Dalı', 'zinnur.bobek', ''],
      ['Dr. Öğr. Üyesi', 'Cihan Kızıl', 'Bölüm Başkan Yardımcısı', 'Mali İktisat Anabilim Dalı', 'kizilc', '7BDDE9D295E94B88B4CBD30992453E6D'],
      ['Prof. Dr.', 'Ufuk Bakkal', 'Anabilim Dalı Başkanı', 'Bütçe ve Mali Planlama Anabilim Dalı', 'ubakkal', '91D93FD87C15467B8B79C9F37D1A885E']
    ]
  }
];

module.exports = { PROFILE_BASE, PHOTO_BASE, departments };
