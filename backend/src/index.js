require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');

const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const apiUserRoutes = require('./routes/apiUserRoutes');
const userRoutes = require('./routes/userRoutes');
const apiAnnouncementRoutes = require('./routes/apiAnnouncementRoutes');
const announcementRoutes = require('./routes/announcementRoutes');
const apiDepartmentRoutes = require('./routes/apiDepartmentRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const apiJobPostingRoutes = require('./routes/apiJobPostingRoutes');
const jobPostingRoutes = require('./routes/jobPostingRoutes');
const apiApplicationRoutes = require('./routes/apiApplicationRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const profileRoutes = require('./routes/profileRoutes');
const panelApiRoutes = require('./routes/panelApiRoutes');
const messagingRoutes = require('./routes/apiMessagingRoutes');
const messagingPageRoutes = require('./routes/messagingRoutes');
const { PANEL_DIR } = require('./utils/panelPage');
const loggerMiddleware = require('./middlewares/loggerMiddleware');
const notFoundGuardian = require('./middlewares/notFoundGuardian');
const serverErrorGuardian = require('./middlewares/serverErrorGuardian');
const NotFoundView = require('./views/notFoundView');
const LegalViews = require('./views/legalViews');
const { seoTags, robotsTxt, sitemapXml } = require('./utils/seo');
const { adminOnly } = require('./middlewares/accessMiddleware');
const { attachCurrentUser } = require('./utils/sessionAuth');
const RedisService = require('./services/redisService');
const db = require('./db/db');

const app = express();
const PORT = process.env.PORT || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

app.disable('x-powered-by');

// Behind a reverse proxy (Caddy, Nginx, a PaaS load balancer) req.protocol, req.ip and
// rate limiting must use X-Forwarded-* headers. TRUST_PROXY = hop count, or 'false' to turn it off.
const TRUST_PROXY = process.env.TRUST_PROXY ?? (IS_PRODUCTION ? '1' : 'false');
if (TRUST_PROXY !== 'false') {
  app.set('trust proxy', /^\d+$/.test(TRUST_PROXY) ? parseInt(TRUST_PROXY, 10) : TRUST_PROXY);
}

// Swagger OpenAPI Tanımlaması
const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Alumni Tracking System API',
    version: '1.0.0',
    description: 'Alumni Backend REST API & Web Page Dokümantasyonu (Swagger UI)'
  },
  servers: [
    {
      url: '/',
      description: 'Bu sunucu (This server)'
    }
  ],
  paths: {
    '/': {
      get: {
        summary: 'Ana Sayfa - Root Status Check',
        responses: { 200: { description: 'OK' } }
      }
    },
    '/api/health': {
      get: {
        summary: 'Sağlık Kontrolü (Health Check)',
        responses: { 200: { description: 'Sistem durumu ve zaman damgası JSON yanıtı' } }
      }
    },
    '/api/panel/dashboard': {
      get: {
        summary: 'React Panel - Kullanıcı Paneli Verisi (oturum gerekir)',
        tags: ['Panel'],
        responses: {
          200: { description: '{ user, roleProfile, myApplications, myJobPostings, availableMentors, mentorshipRequests, recentAnnouncements }' },
          401: { description: 'Oturum yok' },
          403: { description: 'Hesap pasif' }
        }
      }
    },
    '/api/panel/admin': {
      get: {
        summary: 'React Panel - Yönetici Paneli Verisi (yalnızca admin)',
        tags: ['Panel'],
        responses: {
          200: { description: '{ user, users, departments, announcements, jobPostings, applications }' },
          401: { description: 'Oturum yok' },
          403: { description: 'Yetkisiz' }
        }
      }
    },
    '/api/users': {
      get: {
        summary: 'Tüm Kullanıcıları Sıralanmış Olarak Listele (JSON API)',
        tags: ['API Users'],
        parameters: [
          {
            name: 'sortBy',
            in: 'query',
            schema: { type: 'string', default: 'id' },
            description: 'Sıralanacak alan (ör. id, name, createdAt)'
          },
          {
            name: 'order',
            in: 'query',
            schema: { type: 'string', enum: ['asc', 'desc'], default: 'asc' },
            description: 'Sıralama yönü (asc: artan, desc: azalan)'
          }
        ],
        responses: { 200: { description: 'Sıralı kullanıcı listesi' } }
      },
      post: {
        summary: 'Yeni Kullanıcı Verisi Gönder / Kaydet (JSON API)',
        tags: ['API Users'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                example: { name: 'Ahmet Yılmaz', email: 'ahmet@example.com', role: 'Alumni' }
              }
            }
          }
        },
        responses: {
          201: { description: 'Kullanıcı oluşturuldu' },
          400: { description: 'Boş veya geçersiz veri' }
        }
      }
    },
    '/api/users/{id}': {
      get: {
        summary: 'ID ile Tek Kullanıcı Detayı Getir (JSON API)',
        tags: ['API Users'],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        responses: {
          200: { description: 'Kullanıcı bilgisi' },
          404: { description: 'Kullanıcı bulunamadı' }
        }
      },
      put: {
        summary: 'Kullanıcı Verisini Tamamen Güncelle (PUT JSON API)',
        tags: ['API Users'],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                example: { name: 'Ahmet Güncel', email: 'ahmet.yeni@example.com' }
              }
            }
          }
        },
        responses: {
          200: { description: 'Kullanıcı tamamen güncellendi' },
          404: { description: 'Kullanıcı bulunamadı' }
        }
      },
      patch: {
        summary: 'Kullanıcı Verisini Kısmen Güncelle (PATCH JSON API)',
        tags: ['API Users'],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                example: { city: 'İstanbul' }
              }
            }
          }
        },
        responses: {
          200: { description: 'Kullanıcı kısmen güncellendi' },
          404: { description: 'Kullanıcı bulunamadı' }
        }
      },
      delete: {
        summary: 'Belirli Kullanıcıyı Sil (JSON API)',
        tags: ['API Users'],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        responses: {
          200: { description: 'Kullanıcı silindi' },
          404: { description: 'Kullanıcı bulunamadı' }
        }
      }
    },
    '/users': {
      get: {
        summary: 'HTML Mezun & Kullanıcı Listesi Sayfası (Read All View)',
        tags: ['Web Pages (CRUD)'],
        responses: { 200: { description: 'HTML Görünümü' } }
      },
      post: {
        summary: 'Form Üzerinden Yeni Kullanıcı Oluştur (Create Action)',
        tags: ['Web Pages (CRUD)'],
        requestBody: {
          required: true,
          content: {
            'application/x-www-form-urlencoded': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  email: { type: 'string' },
                  role: { type: 'string' }
                }
              }
            }
          }
        },
        responses: { 200: { description: 'Kullanıcı Oluşturuldu HTML Sayfası' } }
      }
    },
    '/users/{id}': {
      get: {
        summary: 'HTML Kullanıcı Detay Kartı Sayfası (Read One View)',
        tags: ['Web Pages (CRUD)'],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        responses: {
          200: { description: 'HTML Görünümü' },
          404: { description: 'Kullanıcı Bulunamadı HTML Sayfası' }
        }
      }
    },
    '/users/{id}/edit': {
      get: {
        summary: 'HTML Kullanıcı Düzenleme Formu (Update Form View)',
        tags: ['Web Pages (CRUD)'],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        responses: { 200: { description: 'Düzenleme Formu HTML Görünümü' } }
      }
    },
    '/users/{id}/update': {
      post: {
        summary: 'Form Üzerinden Kullanıcı Güncelle (Update Action)',
        tags: ['Web Pages (CRUD)'],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        responses: { 200: { description: 'Güncellendi HTML Sayfası' } }
      }
    },
    '/users/{id}/delete': {
      post: {
        summary: 'Form Üzerinden Kullanıcı Sil (Delete Action)',
        tags: ['Web Pages (CRUD)'],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        responses: { 200: { description: 'Silindi HTML Sayfası' } }
      }
    },
    '/home': {
      get: {
        summary: 'Ana Sayfa (Web Page)',
        tags: ['Web Pages'],
        responses: { 200: { description: 'HTML Ana Sayfa Görünümü' } }
      }
    },
    '/about': {
      get: {
        summary: 'Hakkımızda Sayfası (Web Page)',
        tags: ['Web Pages'],
        responses: { 200: { description: 'HTML Hakkımızda Görünümü' } }
      }
    },
    '/Hello': {
      get: {
        summary: 'Hello World Yanıtı',
        tags: ['Utilities'],
        responses: { 200: { description: 'OK' } }
      }
    },
    '/api/announcements': {
      get: {
        summary: 'Tüm Duyuruları Listele (JSON API)',
        tags: ['API Announcements'],
        parameters: [
          { name: 'category', in: 'query', schema: { type: 'string' }, description: 'Kategoriye göre filtrele' },
          { name: 'sortBy', in: 'query', schema: { type: 'string', default: 'id' } },
          { name: 'order', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'], default: 'asc' } }
        ],
        responses: { 200: { description: 'Sıralı ve filtreli duyuru listesi' } }
      },
      post: {
        summary: 'Yeni Duyuru Oluştur (JSON API)',
        tags: ['API Announcements'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                example: { title: 'Mezunlar Günü 2026', content: 'Etkinlik 15 Mayısta.', category: 'Etkinlik', author: 'Mezunlar Derneği' }
              }
            }
          }
        },
        responses: { 201: { description: 'Duyuru oluşturuldu' } }
      }
    },
    '/api/announcements/{id}': {
      get: {
        summary: 'ID ile Tek Duyuru Detayı Getir (JSON API)',
        tags: ['API Announcements'],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
        ],
        responses: { 200: { description: 'Duyuru detay bilgisi' }, 404: { description: 'Duyuru bulunamadı' } }
      },
      put: {
        summary: 'Duyuru Verisini Tamamen Güncelle (PUT JSON API)',
        tags: ['API Announcements'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Duyuru güncellendi' } }
      },
      patch: {
        summary: 'Duyuru Verisini Kısmen Güncelle (PATCH JSON API)',
        tags: ['API Announcements'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Duyuru kısmen güncellendi' } }
      },
      delete: {
        summary: 'Duyuruyu Sil (DELETE JSON API)',
        tags: ['API Announcements'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Duyuru silindi' } }
      }
    },
    '/Hello/{name}': {
      get: {
        summary: 'İsme Özel Karşılama',
        tags: ['Utilities'],
        parameters: [
          { name: 'name', in: 'path', required: true, schema: { type: 'string' } }
        ],
        responses: { 200: { description: 'OK' } }
      }
    },
    '/sum/{number1}/{number2}': {
      get: {
        summary: 'İki Sayının Toplamı',
        tags: ['Utilities'],
        parameters: [
          { name: 'number1', in: 'path', required: true, schema: { type: 'number' } },
          { name: 'number2', in: 'path', required: true, schema: { type: 'number' } }
        ],
        responses: { 200: { description: 'Toplama sonucu' } }
      }
    },
    '/api/departments': {
      get: {
        summary: 'Tüm Bölümleri Listele (Direct API Route)',
        tags: ['API Departments'],
        responses: { 200: { description: 'Bölümler listesi ve ilişkili ilan sayıları' } }
      },
      post: {
        summary: 'Yeni Bölüm Ekle (Direct API Route)',
        tags: ['API Departments'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                example: { code: 'SE', name: 'Yazılım Mühendisliği', faculty: 'Mühendislik Fakültesi' }
              }
            }
          }
        },
        responses: { 201: { description: 'Bölüm oluşturuldu' } }
      }
    },
    '/api/departments/{id}': {
      get: {
        summary: 'Bölüm Detayı Getir (Direct API Route)',
        tags: ['API Departments'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Bölüm detayı' }, 404: { description: 'Bulunamadı' } }
      }
    },
    '/api/departments/{departmentId}/job-postings': {
      get: {
        summary: 'Bölüme Ait İlanları Listele (Nested API Route: Department -> Jobs)',
        tags: ['Nested Routes'],
        parameters: [{ name: 'departmentId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Bölüme hedeflenmiş ilanlar' } }
      },
      post: {
        summary: 'Bölüm Altında Yeni İlan Yayınla (Nested API Route)',
        tags: ['Nested Routes'],
        parameters: [{ name: 'departmentId', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                example: { title: 'Yazılım Stajyeri', company: 'Google', job_type: 'Internship', description: 'Stajyer ilanı' }
              }
            }
          }
        },
        responses: { 201: { description: 'İlan oluşturuldu' } }
      }
    },
    '/api/users/{userId}/job-postings': {
      get: {
        summary: 'Kullanıcının Yayınladığı İlanları Listele (Nested API Route: User -> Jobs)',
        tags: ['Nested Routes'],
        parameters: [{ name: 'userId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Kullanıcıya ait iş ilanları' } }
      },
      post: {
        summary: 'Kullanıcı Adına Yeni İlan Yayınla (Nested API Route)',
        tags: ['Nested Routes'],
        parameters: [{ name: 'userId', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                example: { title: 'Backend Geliştirici', company: 'Amazon', job_type: 'Full-time', description: 'Açıklama' }
              }
            }
          }
        },
        responses: { 201: { description: 'İlan oluşturuldu' } }
      }
    },
    '/api/job-postings': {
      get: {
        summary: 'Tüm İlanları Listele (Direct API Route)',
        tags: ['API Job Postings'],
        parameters: [
          { name: 'sortBy', in: 'query', schema: { type: 'string' } },
          { name: 'order', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'] } },
          { name: 'jobType', in: 'query', schema: { type: 'string' } }
        ],
        responses: { 200: { description: 'İlanlar listesi' } }
      },
      post: {
        summary: 'Yeni İlan Oluştur (Direct API Route)',
        tags: ['API Job Postings'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                example: { department_id: 1, title: 'Full Stack Dev', company: 'Acme', job_type: 'Full-time', description: 'İlan metni' }
              }
            }
          }
        },
        responses: { 201: { description: 'İlan oluşturuldu' } }
      }
    },
    '/api/job-postings/{id}': {
      get: {
        summary: 'ID ile Tek İlan Getir (Direct API Route)',
        tags: ['API Job Postings'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'İlan detayı' }, 404: { description: 'Bulunamadı' } }
      },
      put: {
        summary: 'İlanı Tamamen Güncelle (Direct API Route)',
        tags: ['API Job Postings'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'İlan güncellendi' } }
      },
      delete: {
        summary: 'İlanı Sil (Direct API Route)',
        tags: ['API Job Postings'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'İlan silindi' } }
      }
    },
    '/api/applications': {
      get: {
        summary: 'Tüm Başvuruları Listele (Direct API Route)',
        tags: ['API Applications'],
        parameters: [
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['pending', 'under_review', 'accepted', 'rejected', 'withdrawn'] } }
        ],
        responses: { 200: { description: 'Başvurular listesi' } }
      },
      post: {
        summary: 'Yeni Başvuru Gönder (Direct API Route)',
        tags: ['API Applications'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                example: { job_posting_id: 1, resume_url: 'https://cv.link', cover_letter: 'Niyet mektubu' }
              }
            }
          }
        },
        responses: { 201: { description: 'Başvuru kaydedildi' } }
      }
    },
    '/api/applications/{id}': {
      get: {
        summary: 'ID ile Tekil Başvuru Detayı (Direct API Route)',
        tags: ['API Applications'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Başvuru detayı' }, 404: { description: 'Bulunamadı' } }
      },
      put: {
        summary: 'Başvuru Durumu ve Detayını Güncelle (Direct API Route)',
        tags: ['API Applications'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Başvuru güncellendi' } }
      },
      delete: {
        summary: 'Başvuruyu Sil (Direct API Route)',
        tags: ['API Applications'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Başvuru silindi' } }
      }
    },
    '/api/job-postings/{jobPostingId}/applications': {
      get: {
        summary: 'Belirli İlana Yapılan Başvuruları Listele (Nested API Route: JobPosting -> Applications)',
        tags: ['Nested Routes'],
        parameters: [{ name: 'jobPostingId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'İlana ait başvurular' } }
      },
      post: {
        summary: 'Belirli İlan İçin Yeni Başvuru Gönder (Nested API Route)',
        tags: ['Nested Routes'],
        parameters: [{ name: 'jobPostingId', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                example: { resume_url: 'https://cv.link', cover_letter: 'Ön yazı' }
              }
            }
          }
        },
        responses: { 201: { description: 'Başvuru kaydedildi' } }
      }
    },
    '/api/users/{userId}/applications': {
      get: {
        summary: 'Kullanıcının Yaptığı Başvuruları Listele (Nested API Route: User -> Applications)',
        tags: ['Nested Routes'],
        parameters: [{ name: 'userId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Kullanıcıya ait başvurular' } }
      },
      post: {
        summary: 'Kullanıcı Adına Yeni Başvuru Yap (Nested API Route)',
        tags: ['Nested Routes'],
        parameters: [{ name: 'userId', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                example: { job_posting_id: 1, resume_url: 'https://cv.link', cover_letter: 'Ön yazı' }
              }
            }
          }
        },
        responses: { 201: { description: 'Başvuru kaydedildi' } }
      }
    }
  }
};

const swaggerSpec = swaggerJsdoc({ swaggerDefinition, apis: [] });
// The course exercise routes exist only in development, so the live documentation leaves them out
if (IS_PRODUCTION && swaggerSpec.paths) {
  ['/Hello', '/Hello/{name}', '/sum/{number1}/{number2}'].forEach(p => delete swaggerSpec.paths[p]);
}

// Middleware
app.use(loggerMiddleware);

// Security headers (no CSP: the server-rendered pages use inline scripts and styles)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (IS_PRODUCTION && req.secure) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(attachCurrentUser);
app.use(seoTags);
app.use(express.static(path.join(__dirname, 'public'), { maxAge: IS_PRODUCTION ? '1d' : 0 }));
// Vite emits content-hashed file names, so panel assets can be cached for a year
app.use('/panel-assets', express.static(PANEL_DIR, { maxAge: IS_PRODUCTION ? '365d' : 0, immutable: IS_PRODUCTION }));

// Swagger UI rotası (/api/swagger)
// In production the API map (including admin endpoints) is shown to admins only
app.use('/api/swagger', ...(IS_PRODUCTION ? adminOnly : []), swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// GET / — Ana sayfa, sistem durumu
app.get('/', (req, res) => {
  // Browsers send "Accept: text/html, ..., */*", which also matches json; pick the preferred type
  if (req.accepts(['html', 'json']) === 'html') {
    return res.redirect('/home');
  }
  res.send('ok');
});

// GET /api/health - Health check JSON response
app.get('/api/health', async (req, res) => {
  const [dbUp, redisUp] = await Promise.all([
    db.query('SELECT 1').then(() => true, () => false),
    RedisService.ping()
  ]);
  // Postgres is required; Redis degrades gracefully, so it does not fail the check
  res.status(dbUp ? 200 : 503).json({
    status: dbUp ? 'ok' : 'error',
    message: dbUp ? 'Backend is healthy' : 'Database unavailable',
    services: {
      postgres: dbUp ? 'connected' : 'unavailable',
      redis: redisUp ? 'connected' : 'unavailable'
    },
    timestamp: new Date().toISOString()
  });
});

// GET /gizlilik - Privacy notice (KVKK); also the privacy policy URL given to Google and GitHub
app.get('/gizlilik', (req, res) => {
  res.send(LegalViews.renderPrivacyPage());
});
app.get('/privacy', (req, res) => res.redirect(301, '/gizlilik'));
app.get('/robots.txt', robotsTxt);
app.get('/sitemap.xml', sitemapXml);

// GET /404 - Generic 404 Error Page
app.get('/404', (req, res) => {
  const requestedUrl = req.query.requestedUrl || req.originalUrl;
  const reason = req.query.reason || 'Talep edilen sayfa veya kaynak sunucuda bulunamadı.';
  const method = req.query.method || req.method;

  if (req.accepts('json') && !req.accepts('html')) {
    return res.status(404).json({
      status: 404,
      error: 'Not Found',
      reason,
      path: requestedUrl,
      timestamp: new Date().toISOString(),
      documentation: '/api/swagger'
    });
  }

  res.status(404).send(NotFoundView.renderNotFoundPage({ requestedUrl, reason, method }));
});

// Course exercise routes (/Hello, /sum): local development only, not on the live site
if (!IS_PRODUCTION) {
  app.get('/Hello', (req, res) => {
    res.send('Hello , World!');
  });

  app.get('/Hello/:name', (req, res) => {
    const name = req.params.name;
    res.send(`Hello , ${name}`);
  });

  app.get('/sum/:number1/:number2', (req, res) => {
    const num1 = parseFloat(req.params.number1);
    const num2 = parseFloat(req.params.number2);

    if (isNaN(num1) || isNaN(num2)) {
      return res.status(400).send('Lütfen geçerli sayılar girin.');
    }

    res.send(`${num1 + num2}`);
  });
}

// Router Mounting
// 1. Direct REST API Routes
app.use('/api/users', apiUserRoutes);
app.use('/api/announcements', apiAnnouncementRoutes);
app.use('/api/departments', apiDepartmentRoutes);
app.use('/api/job-postings', apiJobPostingRoutes);
app.use('/api/applications', apiApplicationRoutes);
app.use('/api/panel', panelApiRoutes);
app.use('/api/connections', messagingRoutes.connections);
app.use('/api/messages', messagingRoutes.messages);

// 2. Nested REST API Routes (Child Resources with mergeParams)
app.use('/api/departments/:departmentId/job-postings', apiJobPostingRoutes);
app.use('/api/users/:userId/job-postings', apiJobPostingRoutes);
app.use('/api/job-postings/:jobPostingId/applications', apiApplicationRoutes);
app.use('/api/users/:userId/applications', apiApplicationRoutes);

// 3. Web Views & HTML Actions (Direct & Nested)
app.use('/job-postings', jobPostingRoutes);
app.use('/departments/:departmentId/job-postings', jobPostingRoutes);
app.use('/users/:userId/job-postings', jobPostingRoutes);
app.use('/applications', applicationRoutes);
app.use('/job-postings/:jobPostingId/applications', applicationRoutes);
app.use('/users/:userId/applications', applicationRoutes);
app.use('/admin', adminRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/profile', profileRoutes);
app.use('/', messagingPageRoutes);
app.use('/', userRoutes);
app.use('/', authRoutes);
app.use('/', announcementRoutes);
app.use('/', departmentRoutes);

// 4. Test Route for 5xx Guardian Verification
// Routes that raise an error on purpose to show the 5xx Guardian: local development only
if (!IS_PRODUCTION) {
  app.get('/api/test-500', (req, res, next) => {
    const err = new Error('Simulated database or server failure');
    err.status = 500;
    err.reason = 'Simulated internal server exception to verify 5xx Guardian Middleware response.';
    next(err);
  });

  app.get('/test-500', (req, res, next) => {
    const err = new Error('Simulated web application crash');
    err.status = 500;
    err.reason = 'Simulated web page failure to verify 5xx Guardian HTML presentation.';
    next(err);
  });
}

// 404 Guardian Middleware (Catch-all for unmatched routes with explicit reason)
app.use(notFoundGuardian);

// 5xx Guardian Middleware (Global Error Handler for server exceptions with explicit reason)
app.use(serverErrorGuardian);

// Sunucuyu başlat
const server = app.listen(PORT, () => {
  console.log(`Alumni backend listening on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
});

// Graceful shutdown: docker stop / platform redeploys send SIGTERM
function shutdown(signal) {
  console.log(`${signal} received, closing server...`);
  server.close(() => {
    db.pool.end().finally(() => process.exit(0));
  });
  // Open SSE streams keep connections alive; do not wait for them forever
  setTimeout(() => process.exit(0), 10000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
