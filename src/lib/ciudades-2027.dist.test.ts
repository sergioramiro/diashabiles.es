import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const CIUDADES: Record<string, { title: string; h1: string; meta: string }> = {
  valencia: {
    title: 'Calendario laboral Valencia 2027: festivos locales y puentes',
    h1: 'Calendario laboral de Valencia 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Valencia en 2027 con su día de la semana: los 12 autonómicos y las 2 fiestas locales del BOP. Puentes y 250 días laborables.',
  },
  zaragoza: {
    title: 'Calendario laboral Zaragoza 2027: festivos locales y puentes',
    h1: 'Calendario laboral de Zaragoza 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Zaragoza en 2027 con su día de la semana: los 12 de Aragón, San Valero y la Cincomarzada (BOA). Puentes y 249 días laborables.',
  },
  vigo: {
    title: 'Festivos Vigo 2027: calendario laboral, locales y puentes',
    h1: 'Festivos de Vigo 2027: calendario laboral, fiestas locales y puentes',
    meta: 'Los 14 festivos de Vigo en 2027 con su día de la semana: los 12 de Galicia y las 2 fiestas locales del DOG. Puentes y 249 días laborables.',
  },
  sevilla: {
    title: 'Calendario laboral Sevilla 2027: festivos locales y puentes',
    h1: 'Calendario laboral de Sevilla 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Sevilla en 2027 con su día de la semana: los 12 de Andalucía y las 2 fiestas locales del BOJA. Puentes y 249 días laborables.',
  },
  alicante: {
    title: 'Calendario laboral Alicante 2027: festivos locales y puentes',
    h1: 'Calendario laboral de Alicante 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Alicante en 2027 con su día de la semana: los 12 autonómicos, la Santa Faz y Hogueras (BOP). Puentes y 250 días laborables.',
  },
  malaga: {
    title: 'Calendario laboral Málaga 2027: festivos locales y puentes',
    h1: 'Calendario laboral de Málaga 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Málaga en 2027 con su día de la semana: los 12 de Andalucía y las 2 fiestas locales del BOJA. Puentes y 249 días laborables.',
  },
};

function html(ruta: string): string {
  return readFileSync(ruta, 'utf8');
}

function texto(fragmento: string): string {
  return fragmento
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function bloquesLd(pagina: string): Record<string, unknown>[] {
  const scripts = [...pagina.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  return scripts.map((m) => JSON.parse(m[1]) as Record<string, unknown>);
}

describe('HTML de las seis ciudades', () => {
  const sitemap = html('dist/sitemap-0.xml');

  for (const [id, esperado] of Object.entries(CIUDADES)) {
    const ruta = `dist/calendario-laboral-${id}-2027/index.html`;
    const pagina = html(ruta);

    it(`${id}: canónica, title, un solo H1 y FAQPage`, () => {
      expect(esperado.title.length).toBeLessThanOrEqual(60);
      expect(pagina).toMatch(new RegExp(`<title>${esperado.title}</title>`));
      expect(pagina).toContain(`<meta name="description" content="${esperado.meta}"`);
      expect(pagina).toContain(`<link rel="canonical" href="https://diashabiles.es/calendario-laboral-${id}-2027/"`);

      const h1 = [...pagina.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => texto(m[1]));
      expect(h1).toEqual([esperado.h1]);

      const faq = bloquesLd(pagina).find((b) => b['@type'] === 'FAQPage') as {
        mainEntity: { name: string; acceptedAnswer: { text: string } }[];
      };
      expect(faq.mainEntity).toHaveLength(4);
      const seccion = pagina.split('id="preguntas-frecuentes"')[1].split('</section>')[0];
      const visibles = [...seccion.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/g)]
        .map((m) => ({ nombre: texto(m[1]), texto: texto(m[2]) }));
      expect(visibles).toHaveLength(4);
      expect(faq.mainEntity.map((q) => ({ nombre: q.name, texto: q.acceptedAnswer.text }))).toEqual(visibles);

      const autores = bloquesLd(pagina)
        .map((b) => b.author)
        .filter(Boolean);
      expect(autores).toEqual([{ '@type': 'Organization', name: 'Equipo de diashabiles.es' }]);
      expect(pagina).not.toContain('Carlos Méndez');

      expect(sitemap).toContain(`https://diashabiles.es/calendario-laboral-${id}-2027/`);
    });
  }

  it('la página de Madrid sigue siendo la de master, no la plantilla de ciudades', () => {
    const madrid = html('dist/calendario-laboral-madrid-2027/index.html');
    expect(madrid).toMatch(/<title>Calendario laboral Madrid 2027: festivos, locales y puentes<\/title>/);
    const h1 = [...madrid.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => texto(m[1]));
    expect(h1).toEqual(['Calendario laboral de Madrid 2027: festivos, fiestas locales y puentes']);
    expect(madrid).toContain('Equipo de diashabiles.es');
    expect(madrid).not.toContain('Carlos Méndez');
    expect(madrid).not.toContain('href="/comunidad/madrid/');
  });
});
