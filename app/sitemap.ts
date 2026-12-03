import { MetadataRoute } from 'next';
import db from '@/lib/db/prisma';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://baak.upy.ac.id';

  // Static routes
  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/profil',
    '/layanan',
    '/informasi/pengumuman',
    '/informasi/berita',
    '/informasi/kalender-akademik',
    '/informasi/pedoman-akademik',
    '/maba',
    '/alumni',
    '/akreditasi',
    '/download',
    '/daftar-tamu',
    '/faq',
    '/kontak',
    '/search',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: route === '' ? 1.0 : 0.8,
  }));

  try {
    const services = await db.service.findMany({ select: { slug: true, updatedAt: true } });
    const serviceRoutes: MetadataRoute.Sitemap = services.map((s) => ({
      url: `${baseUrl}/layanan/${s.slug}`,
      lastModified: s.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.7,
    }));

    const announcements = await db.announcement.findMany({
      where: { isPublished: true },
      select: { slug: true, updatedAt: true },
    });
    const announcementRoutes: MetadataRoute.Sitemap = announcements.map((a) => ({
      url: `${baseUrl}/informasi/pengumuman/${a.slug}`,
      lastModified: a.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.6,
    }));

    return [...staticRoutes, ...serviceRoutes, ...announcementRoutes];
  } catch {
    return staticRoutes;
  }
}
