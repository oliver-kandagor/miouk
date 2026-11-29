// sitemap.xml: the home page, the install guide, the user guide and "Yang baru", in the site's one language.
// Empty while SITE_URL is unset.
import type { APIRoute } from 'astro';
import { pathPakai, pathPasang, pathRumah, pathYangBaru } from '../data/alamat';
import { alamatHalaman } from '../data/situs';
import type { Bahasa } from '../teks';

export const GET: APIRoute = ({ site }) => {
  const bahasa: Bahasa = 'en';
  const halaman = [pathRumah(bahasa), pathPasang(bahasa), pathPasang(bahasa, 'android'), pathPakai(bahasa), pathPakai(bahasa, 'android'), pathYangBaru(bahasa)];
  const entri = halaman.flatMap((path) => {
    const a = alamatHalaman(site, path, bahasa);
    return a ? [`  <url>\n    <loc>${a.kanonik}</loc>\n  </url>`] : [];
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entri.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
