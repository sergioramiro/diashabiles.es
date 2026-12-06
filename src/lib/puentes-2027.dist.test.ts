import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import festivosData from '../data/festivos-2027.json';
import { calcularDias } from './calculadora';
import {
  etiquetaRango,
  municipiosPublicados,
  puentesConUnDia,
  puentesSinVacaciones,
  parseFecha,
  type PuenteDia,
  type PuenteLibre,
} from './calendario-municipio';
import { urlComunidad } from './rutas';

const TITLE = 'Puentes 2027: todos los de España por comunidad autónoma';
const META = 'Puentes de 2027 en España por comunidad: Semana Santa, el 12 de octubre y diciembre, las ciudades y los festivos que caen en sábado.';
const H1 = 'Puentes 2027 en España: comunidad por comunidad';

const COMUNIDADES: Record<string, { title: string; titleChars: number; h1: string; meta: (n: number) => string; metaChars: number }> = {
  andalucia: {
    title: 'Festivos Andalucía 2027: calendario laboral y puentes',
    titleChars: 53,
    h1: 'Festivos de Andalucía 2027: calendario laboral y puentes',
    meta: (n) => `Los 12 festivos de Andalucía en 2027, con su día de la semana, los puentes y los ${n} días laborables. Calculadora por fechas.`,
    metaChars: 125,
  },
  aragon: {
    title: 'Festivos Aragón 2027: calendario laboral y puentes',
    titleChars: 50,
    h1: 'Festivos de Aragón 2027: calendario laboral y puentes',
    meta: (n) => `Los 12 festivos de Aragón en 2027, con su día de la semana, los puentes (San Jorge en viernes) y ${n} días laborables. Calculadora por fechas.`,
    metaChars: 141,
  },
  asturias: {
    title: 'Calendario laboral Asturias 2027: festivos y puentes',
    titleChars: 52,
    h1: 'Calendario laboral de Asturias 2027: festivos y puentes',
    meta: (n) => `Calendario laboral de Asturias 2027: los 12 festivos con su día de la semana, los puentes y ${n} días laborables. Calculadora por fechas.`,
    metaChars: 136,
  },
  islas_baleares: {
    title: 'Festivos Baleares 2027: calendario laboral y puentes',
    titleChars: 52,
    h1: 'Festivos de las Illes Balears 2027: calendario laboral y puentes',
    meta: (n) => `Los 12 festivos de las Illes Balears en 2027, con Semana Santa de 5 días, los puentes y ${n} laborables. Calculadora por fechas.`,
    metaChars: 127,
  },
  canarias: {
    title: 'Festivos Canarias 2027: calendario laboral y puentes',
    titleChars: 52,
    h1: 'Festivos de Canarias 2027: calendario laboral y puentes',
    meta: (n) => `Los festivos de Canarias en 2027, con su día de la semana, el puente de la Asunción, ${n} laborables y la calculadora por fechas.`,
    metaChars: 128,
  },
  cantabria: {
    title: 'Calendario laboral Cantabria 2027: festivos y puentes',
    titleChars: 53,
    h1: 'Calendario laboral de Cantabria 2027: festivos y puentes',
    meta: (n) => `Calendario laboral de Cantabria 2027: los 12 festivos con su día de la semana, los puentes y ${n} días laborables. Calculadora por fechas.`,
    metaChars: 137,
  },
  castilla_la_mancha: {
    title: 'Calendario laboral Castilla-La Mancha 2027: festivos',
    titleChars: 52,
    h1: 'Calendario laboral de Castilla-La Mancha 2027: festivos y puentes',
    meta: (n) => `Calendario laboral de Castilla-La Mancha 2027: festivos, el Corpus del 27 de mayo, puentes y ${n} días laborables. Calculadora por fechas.`,
    metaChars: 137,
  },
  castilla_y_leon: {
    title: 'Festivos Castilla y León 2027: calendario laboral y puentes',
    titleChars: 59,
    h1: 'Festivos de Castilla y León 2027: calendario laboral y puentes',
    meta: (n) => `Los 12 festivos de Castilla y León en 2027, con su día de la semana, los puentes y ${n} días laborables. Calculadora por fechas.`,
    metaChars: 127,
  },
  cataluna: {
    title: 'Festivos Cataluña 2027: calendario laboral y puentes',
    titleChars: 52,
    h1: 'Festivos de Cataluña 2027: calendario laboral y puentes',
    meta: (n) => `Los 12 festivos de Cataluña en 2027, con Semana Santa hasta el lunes 29, puentes y ${n} días laborables. Calculadora por fechas.`,
    metaChars: 127,
  },
  extremadura: {
    title: 'Calendario laboral Extremadura 2027: festivos y puentes',
    titleChars: 55,
    h1: 'Calendario laboral de Extremadura 2027: festivos y puentes',
    meta: (n) => `Calendario laboral de Extremadura 2027: festivos, el puente del 9 al 12 de octubre sin gastar vacaciones y ${n} laborables. Calculadora por fechas.`,
    metaChars: 146,
  },
  galicia: {
    title: 'Festivos Galicia 2027: calendario laboral y puentes',
    titleChars: 51,
    h1: 'Festivos de Galicia 2027: calendario laboral y puentes',
    meta: (n) => `Los 12 festivos de Galicia en 2027, con San José en viernes, Letras Galegas, puentes y ${n} días laborables. Calculadora por fechas.`,
    metaChars: 131,
  },
  murcia: {
    title: 'Calendario laboral Murcia 2027: festivos y puentes',
    titleChars: 50,
    h1: 'Calendario laboral de Murcia 2027: festivos y puentes',
    meta: (n) => `Calendario laboral de la Región de Murcia 2027: los 12 festivos con su día de la semana, puentes y ${n} laborables. Calculadora por fechas.`,
    metaChars: 138,
  },
  navarra: {
    title: 'Calendario laboral Navarra 2027: festivos y puentes',
    titleChars: 51,
    h1: 'Calendario laboral de Navarra 2027: festivos y puentes',
    meta: (n) => `Calendario laboral de Navarra 2027: 13 festivos (San Francisco Javier el 3 de diciembre), puentes y ${n} laborables. Calculadora por fechas.`,
    metaChars: 139,
  },
  pais_vasco: {
    title: 'Festivos País Vasco 2027: calendario laboral y puentes',
    titleChars: 54,
    h1: 'Festivos del País Vasco 2027: calendario laboral y puentes',
    meta: (n) => `Los 12 festivos del País Vasco en 2027, con Semana Santa de 5 días, el 7 de octubre, puentes y ${n} laborables. Calculadora por fechas.`,
    metaChars: 134,
  },
  la_rioja: {
    title: 'Calendario laboral La Rioja 2027: festivos y puentes',
    titleChars: 52,
    h1: 'Calendario laboral de La Rioja 2027: festivos y puentes',
    meta: (n) => `Calendario laboral de La Rioja 2027: los 12 festivos con su día de la semana, Semana Santa de 5 días, puentes y ${n} laborables. Calculadora por fechas.`,
    metaChars: 151,
  },
  valencia: {
    title: 'Festivos Comunitat Valenciana 2027: calendario y puentes',
    titleChars: 56,
    h1: 'Festivos de la Comunitat Valenciana 2027: calendario y puentes',
    meta: (n) => `Los 12 festivos de la Comunitat Valenciana en 2027, con San José en viernes, puentes y ${n} días laborables. Calculadora por fechas.`,
    metaChars: 131,
  },
  ceuta: {
    title: 'Calendario laboral Ceuta 2027: festivos y puentes',
    titleChars: 49,
    h1: 'Calendario laboral de Ceuta 2027: festivos y puentes',
    meta: (n) => `Calendario laboral de Ceuta 2027: los 14 festivos con su día de la semana, puentes y ${n} días laborables. Calculadora por fechas.`,
    metaChars: 129,
  },
  melilla: {
    title: 'Calendario laboral Melilla 2027: festivos y puentes',
    titleChars: 51,
    h1: 'Calendario laboral de Melilla 2027: festivos y puentes',
    meta: (n) => `Calendario laboral de Melilla 2027: los 14 festivos con su día de la semana, puentes y ${n} días laborables. Calculadora por fechas.`,
    metaChars: 131,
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
    .replace(/\s+/g, ' ')
    .trim();
}

function bloquesLd(pagina: string): Record<string, unknown>[] {
  const scripts = [...pagina.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  return scripts.map((m) => JSON.parse(m[1]) as Record<string, unknown>);
}

function listarHtml(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entrada) => {
    const ruta = path.join(dir, entrada.name);
    if (entrada.isDirectory()) return listarHtml(ruta);
    return ruta.endsWith('.html') ? [ruta] : [];
  });
}

function fila(pagina: string, atributo: string, valor: string): string {
  const marca = `${atributo}="${valor}"`;
  const inicio = pagina.indexOf(marca);
  expect(inicio, marca).toBeGreaterThan(-1);
  return pagina.slice(inicio, pagina.indexOf('</tr>', inicio));
}

const comunidadesJson = festivosData.comunidades as Record<string, { festivos: { fecha: string }[] }>;

function fechasDe(id: string): Set<string> {
  return new Set(comunidadesJson[id].festivos.map((f) => f.fecha));
}

const ids = Object.keys(comunidadesJson);
const umbral = ids.length - 1;

function contar<T>(elegir: (id: string) => T[], clave: (p: T) => string): Map<string, number> {
  const cuentas = new Map<string, number>();
  for (const id of ids) {
    for (const puente of elegir(id)) {
      const k = clave(puente);
      cuentas.set(k, (cuentas.get(k) ?? 0) + 1);
    }
  }
  return cuentas;
}

describe('puentes 2027 y titles de comunidad', () => {
  const pagina = html('dist/puentes-2027/index.html');
  const sitemap = html('dist/sitemap-0.xml');

  it('title, meta, H1, canónica y autor de la organización', () => {
    expect([...TITLE].length).toBe(56);
    expect([...META].length).toBe(132);
    expect(pagina).toMatch(new RegExp(`<title>${TITLE}</title>`));
    expect(pagina).toContain(`<meta name="description" content="${META}"`);
    expect(texto(pagina.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)![1])).toBe(H1);
    expect(pagina).toContain('<link rel="canonical" href="https://diashabiles.es/puentes-2027/"');
    expect(sitemap).toContain('https://diashabiles.es/puentes-2027/');

    const article = bloquesLd(pagina).find((b) => b['@type'] === 'Article') as {
      headline: string;
      description: string;
      author: { '@type': string; name: string };
      publisher: { '@type': string; name: string };
      datePublished: string;
      dateModified: string;
      mainEntityOfPage: { '@id': string };
    };
    expect(article.headline).toBe(H1);
    expect(article.description).toBe(META);
    expect(article.author).toEqual({ '@type': 'Organization', name: 'Equipo de diashabiles.es' });
    expect(article.publisher).toEqual({ '@type': 'Organization', name: 'Equipo de diashabiles.es' });
    expect(article.datePublished).toBe('2026-12-05');
    expect(article.dateModified).toBe('2026-12-05');
    expect(article.mainEntityOfPage['@id']).toBe('https://diashabiles.es/puentes-2027/');
    expect(pagina).toContain('Actualizado el');
    expect(pagina).not.toContain('Carlos Méndez');
    expect(pagina).not.toContain('"@type":"Person"');
    expect(pagina).not.toContain('href="/comunidad/madrid');

    const migas = bloquesLd(pagina).find((b) => b['@type'] === 'BreadcrumbList') as {
      itemListElement: { name: string; position: number }[];
    };
    expect(migas.itemListElement.map((item) => item.name)).toEqual(['Inicio', 'Puentes 2027']);
  });

  it('las tablas coinciden con puentesSinVacaciones y puentesConUnDia', () => {
    const cuentaTres = contar(
      (id) => puentesSinVacaciones(fechasDe(id)).filter((p) => p.dias === 3),
      (p: PuenteLibre) => `${p.inicio}|${p.fin}`,
    );
    const cuentaDia = contar(
      (id) => puentesConUnDia(fechasDe(id)),
      (p: PuenteDia) => `${p.fecha}|${p.inicio}|${p.fin}`,
    );

    for (const id of ids) {
      const largos = puentesSinVacaciones(fechasDe(id)).filter((p) => p.dias >= 4);
      const row = fila(pagina, 'data-ccaa', id);
      expect(row).toContain(`href="${urlComunidad(id)}"`);
      for (const puente of largos) {
        expect(texto(row)).toContain(etiquetaRango(puente.inicio, puente.fin, puente.dias));
      }
    }

    for (const id of ids) {
      for (const puente of puentesSinVacaciones(fechasDe(id))) {
        if (puente.dias !== 3) continue;
        const marca = `${puente.inicio}..${puente.fin}`;
        if ((cuentaTres.get(`${puente.inicio}|${puente.fin}`) ?? 0) >= umbral) {
          expect(pagina).not.toContain(`data-rango="${marca}"`);
        } else {
          const row = fila(pagina, 'data-rango', marca);
          expect(texto(row)).toContain(etiquetaRango(puente.inicio, puente.fin, puente.dias));
          expect(row).toContain(`href="${urlComunidad(id)}"`);
          expect(texto(row)).toContain(String(puente.dias));
        }
      }
      for (const puente of puentesConUnDia(fechasDe(id))) {
        const marca = `${puente.fecha}|${puente.inicio}|${puente.fin}`;
        if ((cuentaDia.get(marca) ?? 0) >= umbral) {
          expect(pagina).not.toContain(`data-puente="${marca}"`);
        } else {
          const row = fila(pagina, 'data-puente', marca);
          expect(texto(row)).toContain(etiquetaRango(puente.inicio, puente.fin, puente.dias));
          expect(row).toContain(`href="${urlComunidad(id)}"`);
        }
      }
    }

    for (const municipio of municipiosPublicados()) {
      const fechas = fechasDe(municipio.ccaa);
      for (const local of municipio.locales) fechas.add(local.fecha);
      const href = `/calendario-laboral-${municipio.id}-2027/`;
      expect(pagina).toContain(`href="${href}"`);
      for (const puente of puentesSinVacaciones(fechas)) {
        if (puente.dias >= 4 || puente.dias === 3) {
          expect(texto(pagina)).toContain(etiquetaRango(puente.inicio, puente.fin, puente.dias));
        }
        if (puente.dias !== 3) continue;
        const veces = cuentaTres.get(`${puente.inicio}|${puente.fin}`) ?? 0;
        if (veces === 0 || veces >= umbral) continue;
        expect(fila(pagina, 'data-rango', `${puente.inicio}..${puente.fin}`)).toContain(`href="${href}"`);
      }
      for (const puente of puentesConUnDia(fechas)) {
        const marca = `${puente.fecha}|${puente.inicio}|${puente.fin}`;
        if ((cuentaDia.get(marca) ?? 0) >= umbral) continue;
        expect(fila(pagina, 'data-puente', marca)).toContain(`href="${href}"`);
      }
    }

    expect(parseFecha('2027-01-01').getDay()).toBe(5);
    expect(parseFecha('2027-12-08').getDay()).toBe(3);
    expect(pagina).toContain('San Jorge / Día de Aragón');
    expect(pagina).toContain('Fiesta de la Comunidad Autónoma');
    expect(pagina).not.toContain('Fiesta de Castilla y León');
    expect(pagina).not.toContain('San Jorge / Día de Castilla y León');
  });

  it('solo enlazan a /puentes-2027/ el hub, las ciudades, días laborables 2027, festivos perdidos y el puente de diciembre de 2026', () => {
    const conEnlace = listarHtml('dist')
      .filter((ruta) => html(ruta).includes('href="/puentes-2027/"'))
      .map((ruta) => path.relative('dist', ruta).split(path.sep).join('/'))
      .sort();
    expect(conEnlace).toEqual([
      'calendario-laboral-2027/index.html',
      ...municipiosPublicados().map((m) => `calendario-laboral-${m.id}-2027/index.html`),
      'dias-laborables-2027/index.html',
      'festivos-perdidos-2027/index.html',
      'puentes-diciembre-2026/index.html',
    ].sort());
  });

  it('las 18 fichas tienen el title, la meta y el H1 nuevos', () => {
    expect(Object.keys(COMUNIDADES)).toHaveLength(18);
    for (const [id, esperado] of Object.entries(COMUNIDADES)) {
      const ficha = html(`dist/comunidad/${id}/index.html`);
      const laborables = calcularDias('2027-01-01', '2027-12-31', id).diasLaborables;
      const meta = esperado.meta(laborables);
      expect([...esperado.title].length, id).toBe(esperado.titleChars);
      expect([...esperado.title].length, id).toBeLessThanOrEqual(60);
      expect([...meta].length, `${id} meta`).toBe(esperado.metaChars);
      expect([...meta].length, `${id} meta`).toBeLessThanOrEqual(155);
      expect(ficha).toMatch(new RegExp(`<title>${esperado.title}</title>`));
      expect(ficha).toContain(`<meta name="description" content="${meta}"`);
      const h1 = [...ficha.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => texto(m[1]));
      expect(h1).toEqual([esperado.h1]);
      expect(ficha).toContain(`<link rel="canonical" href="https://diashabiles.es/comunidad/${id}/"`);
      const webPage = bloquesLd(ficha).find((b) => b['@type'] === 'WebPage') as { name: string };
      expect(webPage.name).toBe(esperado.title);
      expect(ficha).not.toContain('Carlos Méndez');
      expect(ficha).not.toContain('href="/puentes-2027/"');
    }
  });

  it('el total y las listas siguen el JSON: Andalucía 12, Navarra 13, Ceuta 14, y el 15/8 no es otro festivo', () => {
    const fechasNacionales = new Set(festivosData.nacionales.map((f) => f.fecha));
    expect(comunidadesJson.andalucia.festivos).toHaveLength(12);
    expect(comunidadesJson.navarra.festivos).toHaveLength(13);
    expect(comunidadesJson.ceuta.festivos).toHaveLength(14);

    for (const [id, com] of Object.entries(comunidadesJson)) {
      if (id === 'madrid') continue;
      const ficha = html(`dist/comunidad/${id}/index.html`);
      const laborables = calcularDias('2027-01-01', '2027-12-31', id).diasLaborables;
      const plano = (fragmento: string) => fragmento.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      const tarjetaLaborables = plano(ficha.slice(ficha.indexOf('Días laborables'), ficha.indexOf('Días hábiles')));
      const tarjetaFestivos = plano(ficha.slice(ficha.indexOf('Festivos totales'), ficha.indexOf('Año completo')));
      const listas = plano(ficha.slice(ficha.indexOf('Festivos nacionales'), ficha.indexOf('Calendario anual')));
      const autonomicos = com.festivos.filter((f) => !fechasNacionales.has(f.fecha)).length;

      expect(tarjetaLaborables, id).toContain(String(laborables));
      expect(tarjetaFestivos, id).toContain(`Nacionales + autonómicos ${com.festivos.length}`);
      expect(tarjetaFestivos, id).toContain(`${autonomicos} festivos autonómicos`);
      expect(listas, id).not.toMatch(/domingo, 15 de agosto\s+—/);
      for (const festivo of com.festivos) {
        const dia = new Date(`${festivo.fecha}T00:00:00`).toLocaleDateString('es-ES', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
        });
        expect(listas, `${id} ${festivo.fecha}`).toContain(dia);
      }
    }

    const andalucia = html('dist/comunidad/andalucia/index.html');
    const listasAndalucia = andalucia
      .slice(andalucia.indexOf('Festivos nacionales'), andalucia.indexOf('Calendario anual'))
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ');
    expect(listasAndalucia).toContain('lunes, 16 de agosto — Asunción de la Virgen (Traslado desde el domingo 15 de agosto de 2027; calendario autonómico aprobado)');
    expect(listasAndalucia).not.toContain('(calendario autonómico aprobado)');
    expect(listasAndalucia).not.toContain('domingo, 15 de agosto');

    const agosto = andalucia.split('Agosto 2027')[1].split('Septiembre 2027')[0];
    expect(agosto).not.toMatch(/title="[^"]+"[^>]*>\s*15\s*</);
    expect(agosto).toMatch(/title="Asunción de la Virgen"[^>]*>\s*16\s*</);
  });
});
