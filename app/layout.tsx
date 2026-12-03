import type { Metadata } from 'next';
import './globals.css';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ScrollToTop from '@/components/layout/ScrollToTop';

export const metadata: Metadata = {
  title: 'Biro Administrasi Akademik - Universitas PGRI Yogyakarta',
  description:
    'Website Biro Administrasi Akademik Universitas PGRI Yogyakarta yang menyediakan informasi dan layanan administrasi akademik bagi mahasiswa dan alumni.',
  keywords: [
    'BAAK UPY',
    'Universitas PGRI Yogyakarta',
    'Akademik UPY',
    'KRS UPY',
    'Yudisium UPY',
    'Legalisir UPY',
    'Verifikasi Ijazah UPY',
    'Kalender Akademik UPY',
    'BAAK Box',
  ],
  authors: [{ name: 'Biro Administrasi Akademik Universitas PGRI Yogyakarta' }],
  metadataBase: new URL('https://baak.upy.ac.id'),
  openGraph: {
    title: 'Biro Administrasi Akademik - Universitas PGRI Yogyakarta',
    description:
      'Layanan administrasi akademik, kurikulum, registrasi mahasiswa, dan legalisir ijazah Universitas PGRI Yogyakarta (UPY).',
    url: 'https://baak.upy.ac.id',
    siteName: 'BAAK Universitas PGRI Yogyakarta',
    locale: 'id_ID',
    type: 'website',
  },
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/icon.png', sizes: '150x150', type: 'image/png' },
      { url: '/images/logo-upy-emblem.png', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-icon.png', sizes: '150x150', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
  },
  robots: {
    index: true,
    follow: true,
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': 'https://baak.upy.ac.id/#website',
      url: 'https://baak.upy.ac.id',
      name: 'BAAK Universitas PGRI Yogyakarta',
      description: 'Biro Administrasi Akademik Universitas PGRI Yogyakarta',
      publisher: {
        '@id': 'https://baak.upy.ac.id/#organization',
      },
      potentialAction: {
        '@type': 'SearchAction',
        target: 'https://baak.upy.ac.id/search?q={search_term_string}',
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': 'EducationalOrganization',
      '@id': 'https://baak.upy.ac.id/#organization',
      name: 'Biro Administrasi Akademik Universitas PGRI Yogyakarta',
      alternateName: 'BAAK UPY',
      url: 'https://baak.upy.ac.id',
      logo: 'https://baak.upy.ac.id/images/logo-upy-emblem.png',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Gedung A Lantai 1 Sayap Kanan, Jl. PGRI I Sonosewu No. 117',
        addressLocality: 'Bantul',
        addressRegion: 'Daerah Istimewa Yogyakarta',
        postalCode: '55182',
        addressCountry: 'ID',
      },
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: '+62-274-376808',
        contactType: 'academic customer service',
      },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="h-full">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#F8FAFC] text-[#1E293B]">
        <ScrollToTop />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
