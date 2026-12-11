import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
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
  toledo: {
    title: 'Calendario laboral Toledo 2027: festivos locales y puentes',
    h1: 'Calendario laboral de Toledo 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Toledo en 2027 con su día de la semana: los 12 de Castilla-La Mancha y las 2 fiestas locales del BOP. Puentes y 249 días laborables.',
  },
  bilbao: {
    title: 'Calendario laboral Bilbao 2027: festivos locales y puentes',
    h1: 'Calendario laboral de Bilbao 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Bilbao en 2027 con su día de la semana: los 12 del País Vasco y las 2 fiestas locales del BOB. Puentes y 250 días laborables.',
  },
  valladolid: {
    title: 'Calendario laboral Valladolid 2027: festivos y puentes',
    h1: 'Calendario laboral de Valladolid 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Valladolid en 2027 con su día de la semana: los 12 de Castilla y León y las 2 fiestas locales del BOP. Puentes y 249 días laborables.',
  },
  albacete: {
    title: 'Calendario laboral Albacete 2027: festivos locales y puentes',
    h1: 'Calendario laboral de Albacete 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Albacete en 2027 con su día de la semana: los 12 de Castilla-La Mancha y las 2 fiestas locales del BOP. Puentes y 249 días laborables.',
  },
  granada: {
    title: 'Calendario laboral Granada 2027: festivos locales y puentes',
    h1: 'Calendario laboral de Granada 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Granada en 2027 con su día de la semana: los 12 de Andalucía y las 2 fiestas locales del BOJA. Puentes y 249 días laborables.',
  },
  santander: {
    title: 'Calendario laboral Santander 2027: festivos y puentes',
    h1: 'Calendario laboral de Santander 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Santander en 2027 con su día de la semana: los 12 de Cantabria y las 2 fiestas locales del BOC. Puentes y 249 días laborables.',
  },
  salamanca: {
    title: 'Calendario laboral Salamanca 2027: festivos y puentes',
    h1: 'Calendario laboral de Salamanca 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Salamanca en 2027 con su día de la semana: los 12 de Castilla y León y las 2 fiestas locales del BOP. Puentes y 250 días laborables.',
  },
  elche: {
    title: 'Calendario laboral Elche 2027: festivos locales y puentes',
    h1: 'Calendario laboral de Elche 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Elche en 2027 con su día de la semana: los 12 autonómicos y las 2 fiestas locales del BOP. Puentes y 250 días laborables.',
  },
  burgos: {
    title: 'Calendario laboral Burgos 2027: festivos locales y puentes',
    h1: 'Calendario laboral de Burgos 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Burgos en 2027 con su día de la semana: los 12 de Castilla y León y las 2 fiestas locales del BOP. Puentes y 249 días laborables.',
  },
  guadalajara: {
    title: 'Calendario laboral Guadalajara 2027: festivos y puentes',
    h1: 'Calendario laboral de Guadalajara 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Guadalajara en 2027 con su día de la semana: los 12 de Castilla-La Mancha y las 2 fiestas locales del BOP. Puentes y 249 días laborables.',
  },
  'a-coruna': {
    title: 'Calendario laboral A Coruña 2027: festivos y puentes',
    h1: 'Calendario laboral de A Coruña 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de A Coruña en 2027 con su día de la semana: los 12 de Galicia y las 2 fiestas locales del DOG. Puentes y 249 días laborables.',
  },
  'ciudad-real': {
    title: 'Calendario laboral Ciudad Real 2027: festivos y puentes',
    h1: 'Calendario laboral de Ciudad Real 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Ciudad Real en 2027 con su día de la semana: los 12 de Castilla-La Mancha y las 2 fiestas locales del BOP. Puentes y 250 días laborables.',
  },
  'santiago-de-compostela': {
    title: 'Festivos Santiago de Compostela 2027: calendario y puentes',
    h1: 'Calendario laboral de Santiago de Compostela 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Santiago de Compostela en 2027 con su día de la semana: los 12 de Galicia y las 2 fiestas locales del DOG. Puentes y 249 días laborables.',
  },
  castellon: {
    title: 'Calendario laboral Castellón 2027: festivos y puentes',
    h1: 'Calendario laboral de Castellón de la Plana 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Castellón de la Plana en 2027 con su día de la semana: los 12 autonómicos, la Magdalena y San Pedro (BOP). Puentes y 250 días laborables.',
  },
  gijon: {
    title: 'Calendario laboral Gijón 2027: festivos locales y puentes',
    h1: 'Calendario laboral de Gijón 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Gijón en 2027 con su día de la semana: los 12 de Asturias y las 2 fiestas locales del BOPA. Puentes y 249 días laborables.',
  },
  oviedo: {
    title: 'Calendario laboral Oviedo 2027: festivos locales y puentes',
    h1: 'Calendario laboral de Oviedo 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Oviedo en 2027 con su día de la semana: los 12 de Asturias y las 2 fiestas locales del BOPA. Puentes y 249 días laborables.',
  },
  ourense: {
    title: 'Calendario laboral Ourense 2027: festivos locales y puentes',
    h1: 'Calendario laboral de Ourense 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Ourense en 2027 con su día de la semana: los 12 de Galicia y las 2 fiestas locales del DOG. Puentes y 249 días laborables.',
  },
  pontevedra: {
    title: 'Festivos Pontevedra 2027: calendario laboral y puentes',
    h1: 'Festivos de Pontevedra 2027: calendario laboral, fiestas locales y puentes',
    meta: 'Los 14 festivos de Pontevedra en 2027 con su día de la semana: los 12 de Galicia y las 2 fiestas locales del DOG. Puentes y 249 días laborables.',
  },
  lugo: {
    title: 'Calendario laboral Lugo 2027: festivos y puentes',
    h1: 'Calendario laboral de Lugo 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Lugo en 2027 con su día de la semana: los 12 de Galicia y las 2 fiestas locales del DOG. Puentes y 249 días laborables.',
  },
  ferrol: {
    title: 'Calendario laboral Ferrol 2027: festivos y puentes',
    h1: 'Calendario laboral de Ferrol 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Ferrol en 2027 con su día de la semana: los 12 de Galicia y las 2 fiestas locales del DOG. Puentes y 249 días laborables.',
  },
  badajoz: {
    title: 'Calendario laboral Badajoz 2027: festivos y puentes',
    h1: 'Calendario laboral de Badajoz 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Badajoz en 2027 con su día de la semana: los 12 de Extremadura y las 2 fiestas locales del DOE. Puentes y 249 días laborables.',
  },
  logrono: {
    title: 'Calendario laboral Logroño 2027: festivos y puentes',
    h1: 'Calendario laboral de Logroño 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Logroño en 2027 con su día de la semana: los 12 de La Rioja y las 2 fiestas locales del BOR. Puentes y 249 días laborables.',
  },
  segovia: {
    title: 'Calendario laboral Segovia 2027: festivos y puentes',
    h1: 'Calendario laboral de Segovia 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Segovia en 2027 con su día de la semana: los 12 de Castilla y León y las 2 fiestas locales del BOP. Puentes y 249 días laborables.',
  },
  palma: {
    title: 'Calendario laboral Palma 2027: festivos y puentes',
    h1: 'Calendario laboral de Palma 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Palma en 2027 con su día de la semana: los 12 de las Illes Balears y las 2 fiestas locales del BOIB. Puentes y 249 días laborables.',
  },
  leon: {
    title: 'Calendario laboral León 2027: festivos y puentes',
    h1: 'Calendario laboral de León 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de León en 2027 con su día de la semana: los 12 de Castilla y León y las 2 fiestas locales del BOP. Puentes y 249 días laborables.',
  },
  vitoria: {
    title: 'Calendario laboral Vitoria 2027: festivos y puentes',
    h1: 'Calendario laboral de Vitoria-Gasteiz 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Vitoria-Gasteiz en 2027 con su día de la semana: los 12 del País Vasco y las 2 fiestas locales del BOTHA. Puentes y 249 días laborables.',
  },
  almeria: {
    title: 'Calendario laboral Almería 2027: festivos y puentes',
    h1: 'Calendario laboral de Almería 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Almería en 2027 con su día de la semana: los 12 de Andalucía y las 2 fiestas locales del BOJA. Puentes y 250 días laborables.',
  },
  pamplona: {
    title: 'Calendario laboral Pamplona 2027: festivos y puentes',
    h1: 'Calendario laboral de Pamplona 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Pamplona en 2027 con su día de la semana: los 12 de Navarra y las 2 fiestas locales del BON. Puentes y 249 días laborables.',
  },
  cordoba: {
    title: 'Calendario laboral Córdoba 2027: festivos y puentes',
    h1: 'Calendario laboral de Córdoba 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Córdoba en 2027 con su día de la semana: los 12 de Andalucía y las 2 fiestas locales del BOJA. Puentes y 249 días laborables.',
  },
  cuenca: {
    title: 'Calendario laboral Cuenca 2027: festivos y puentes',
    h1: 'Calendario laboral de Cuenca 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Cuenca en 2027 con su día de la semana: los 12 de Castilla-La Mancha y las 2 fiestas locales del BOP. Puentes y 249 días laborables.',
  },
  cartagena: {
    title: 'Calendario laboral Cartagena 2027: festivos y puentes',
    h1: 'Calendario laboral de Cartagena 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Cartagena en 2027 con su día de la semana: los 12 de la Región de Murcia y las 2 fiestas locales del BORM. Puentes y 249 días laborables.',
  },
  huesca: {
    title: 'Calendario laboral Huesca 2027: festivos y puentes',
    h1: 'Calendario laboral de Huesca 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Huesca en 2027 con su día de la semana: los 12 de Aragón y las 2 fiestas locales del BOA. Puentes y 249 días laborables.',
  },
  'santa-cruz-de-tenerife': {
    title: 'Calendario laboral Santa Cruz de Tenerife 2027: festivos',
    h1: 'Calendario laboral de Santa Cruz de Tenerife 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Santa Cruz de Tenerife en 2027 con su día de la semana: los 12 de Canarias y las 2 fiestas locales del BOC. Puentes y 250 días laborables.',
  },
  cadiz: {
    title: 'Calendario laboral Cádiz 2027: festivos y puentes',
    h1: 'Calendario laboral de Cádiz 2027: los 14 festivos y los puentes',
    meta: 'Los 14 festivos de Cádiz en 2027 con su día de la semana: los 12 de Andalucía y las 2 fiestas locales del BOJA. Puentes y 249 días laborables.',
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

describe('HTML de las 40 ciudades', () => {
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
      expect(pagina).not.toContain('"@type":"Person"');

      expect(sitemap).toContain(`https://diashabiles.es/calendario-laboral-${id}-2027/`);
    });
  }

  it('enlaza las ciudades, mantiene el title del hub y usa los titles nuevos de comunidad', () => {
    const calendario = html('dist/calendario-laboral-2027/index.html');
    expect(calendario).toMatch(/<title>Festivos 2027 del BOE: calendario por comunidad y puentes<\/title>/);
    expect(texto(calendario.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)![1])).toBe('Festivos 2027 en España: calendario laboral oficial por comunidad');
    expect(bloquesLd(calendario).map((b) => b.author).filter(Boolean)).toEqual([
      { '@type': 'Organization', name: 'Equipo de diashabiles.es' },
    ]);
    expect(calendario).not.toContain('"@type": "Person"');
    expect(calendario).toContain('Por ciudades:');
    expect(calendario).toContain('href="/calendario-laboral-madrid-2027/"');
    expect(calendario).not.toContain('href="/comunidad/madrid');
    for (const ciudad of Object.keys(CIUDADES)) {
      expect(calendario).toContain(`href="/calendario-laboral-${ciudad}-2027/"`);
    }

    const locales = html('dist/festivos-locales-espana/index.html');
    expect(locales).toMatch(/<title>Festivos locales en España: quién los fija y cómo consultarlos<\/title>/);
    expect(texto(locales.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)![1])).toBe('Festivos locales: las dos fiestas que decide cada ayuntamiento');
    expect(bloquesLd(locales).map((b) => b.author).filter(Boolean)).toEqual([
      { '@type': 'Organization', name: 'Equipo de diashabiles.es' },
    ]);
    expect(locales).not.toContain('"@type":"Person"');
    expect(locales).toContain('Fiestas locales 2027 de las principales ciudades');
    expect(locales).toContain('pendiente del BOCM');
    expect(locales).toContain('29 de marzo (Fiesta local)');
    expect(locales).toContain('href="/calendario-laboral-madrid-2027/"');
    expect(locales).not.toContain('href="/comunidad/madrid');

    const andalucia = html('dist/comunidad/andalucia/index.html');
    expect(andalucia).toMatch(/<title>Festivos Andalucía 2027: calendario laboral y puentes<\/title>/);
    expect(andalucia).toContain('Calendario laboral por ciudades');
    expect(andalucia.indexOf('Festivos autonómicos de Andalucía')).toBeLessThan(andalucia.indexOf('Calendario laboral por ciudades'));
    expect(andalucia).toContain('Calendario laboral Sevilla 2027');
    expect(andalucia).toContain('Calendario laboral Málaga 2027');

    const valencia = html('dist/comunidad/valencia/index.html');
    expect(valencia).toMatch(/<title>Festivos Comunitat Valenciana 2027: calendario y puentes<\/title>/);
    expect(valencia).toContain('Calendario laboral Valencia 2027');
    expect(valencia).toContain('Calendario laboral Alicante 2027');

    expect(html('dist/comunidad/aragon/index.html')).toContain('Calendario laboral Zaragoza 2027');
    expect(html('dist/comunidad/galicia/index.html')).toContain('Calendario laboral Vigo 2027');
    expect(existsSync('dist/comunidad/madrid/index.html')).toBe(false);
    expect(html('dist/index.html')).not.toContain('Calendario laboral por ciudades');
    expect(html('dist/index.html')).not.toContain('/calendario-laboral-valencia-2027/');
  });

  it('Pamplona: el 3 de diciembre ya lo descuenta la calculadora de Navarra y la página no dice que se restan dos locales', () => {
    const pamplona = texto(html('dist/calendario-laboral-pamplona-2027/index.html'));
    expect(pamplona).toContain('resta tú la local de Pamplona');
    expect(pamplona).not.toContain('resta tú las 2 locales de Pamplona');
    expect(pamplona).toContain('El 7 de julio, San Fermín, no figura entre los 14 festivos');
    const sevilla = texto(html('dist/calendario-laboral-sevilla-2027/index.html'));
    expect(sevilla).toContain('resta tú las 2 locales de Sevilla');
  });

  it('Santa Cruz de Tenerife: el Día de Canarias cae en domingo y se muestra sin traslado', () => {
    const bruto = html('dist/calendario-laboral-santa-cruz-de-tenerife-2027/index.html');
    const tenerife = texto(bruto);
    expect(bruto).toMatch(/30 de mayo<\/td><td[^>]*>domingo<\/td><td[^>]*>Día de Canarias<\/td><td[^>]*>Autonómico<\/td>/);
    expect(bruto).toMatch(/23 de febrero<\/td><td[^>]*>martes<\/td><td[^>]*>Martes de Carnaval<\/td><td[^>]*>Local<\/td>/);
    expect(tenerife).toContain('250 días laborables');
  });

  it('la página de Madrid sigue siendo la de master, no la plantilla de ciudades', () => {
    const madrid = html('dist/calendario-laboral-madrid-2027/index.html');
    expect(madrid).toMatch(/<title>Calendario laboral Madrid 2027: festivos, locales y puentes<\/title>/);
    const h1 = [...madrid.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => texto(m[1]));
    expect(h1).toEqual(['Calendario laboral de Madrid 2027: festivos, fiestas locales y puentes']);
    expect(madrid).toContain('Equipo de diashabiles.es');
    expect(bloquesLd(madrid).map((b) => b.author).filter(Boolean)).toEqual([
      { '@type': 'Organization', name: 'Equipo de diashabiles.es' },
    ]);
    expect(madrid).not.toContain('"@type":"Person"');
    expect(madrid).not.toContain('href="/comunidad/madrid/');
  });

  it('el único HTML que enlaza /comunidad/madrid/ es la portada, y el 301 lo resuelve', () => {
    const conEnlace = listarHtml('dist').filter((ruta) =>
      /href="\/comunidad\/madrid\/?"/.test(readFileSync(ruta, 'utf8')),
    );
    expect(conEnlace.map((ruta) => path.relative('dist', ruta))).toEqual(['index.html']);
  });
});

function listarHtml(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entrada) => {
    const ruta = path.join(dir, entrada.name);
    if (entrada.isDirectory()) return listarHtml(ruta);
    return ruta.endsWith('.html') ? [ruta] : [];
  });
}
