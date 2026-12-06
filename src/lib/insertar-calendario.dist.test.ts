import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import festivosData from '../data/festivos-2027.json';
import { textosCalendarioParaTuWeb as textos } from '../contenido/calendario-para-tu-web';
import { calendarioDe, municipiosPublicados } from './calendario-municipio';
import {
  ANIO,
  insertableNacional,
  insertables,
  insertablesCiudad,
  insertablesComunidad,
  nombreCortoComunidad,
  snippetHtml,
  snippetIframe,
} from './insertar-calendario';

const LIMITE_BYTES = 20 * 1024;

type Festivo = { fecha: string; nombre: string; nota?: string };

const comunidadesJson = festivosData.comunidades as Record<string, { nombre: string; festivos: Festivo[]; fuente: string }>;

function html(ruta: string): string {
  return readFileSync(ruta, 'utf8');
}

function listarHtml(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entrada) => {
    const ruta = path.join(dir, entrada.name);
    if (entrada.isDirectory()) return listarHtml(ruta);
    return ruta.endsWith('.html') ? [ruta] : [];
  });
}

function decodificar(fragmento: string): string {
  return fragmento
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

function bloquesLd(pagina: string): Record<string, unknown>[] {
  const scripts = [...pagina.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  return scripts.map((m) => JSON.parse(m[1]) as Record<string, unknown>);
}

function comprobarWidget(pagina: string, rutaDestino: string, ancla: string, festivos: Festivo[]) {
  expect(pagina.startsWith('<!DOCTYPE html>')).toBe(true);
  expect(pagina.match(/<html/g)).toHaveLength(1);
  expect(pagina).toContain('<meta name="robots" content="noindex, follow">');
  expect(pagina).toContain(
    `<a href="https://diashabiles.es${rutaDestino}" target="_blank" rel="noopener">${ancla}</a>`,
  );
  expect(pagina).not.toMatch(/rel="[^"]*nofollow/);
  expect(pagina).not.toMatch(/[?&]utm_/);
  expect(rutaDestino).not.toContain('?');
  expect(pagina).not.toMatch(/<script[\s>]/i);
  expect(pagina.toLowerCase()).not.toContain('umami');
  expect(pagina).not.toContain('analytics.diashabiles.es');
  expect(pagina).not.toContain('fonts.googleapis');
  expect(pagina).not.toContain('fonts.gstatic');
  expect(pagina).not.toContain('googletagmanager');
  expect(pagina).not.toContain('<link');
  expect(pagina).toContain('Fuente:');
  expect(pagina).toContain('BOE');
  expect(pagina).toContain('Actualizado el');

  const externos = pagina.match(/https?:\/\/[^"'<\s]+/g) ?? [];
  expect(externos.length).toBeGreaterThan(0);
  for (const url of externos) expect(url.startsWith('https://diashabiles.es/')).toBe(true);

  const fechas = [...pagina.matchAll(/<time datetime="([^"]+)">/g)].map((m) => m[1]);
  expect(fechas).toEqual(festivos.map((festivo) => festivo.fecha));
  expect(pagina).toContain(`${festivos.length} festivos, con la fecha y el nombre.`);
  for (const festivo of festivos) {
    expect(pagina).toContain(festivo.nombre);
    if (festivo.nota) expect(pagina).toContain(`(${festivo.nota})`);
  }
}

describe('widgets /insertar/', () => {
  const sitemap = html('dist/sitemap-0.xml');

  it('nacional, las 19 comunidades y las ciudades salen de los datos, con noindex y sin scripts', () => {
    expect(ANIO).toBe(festivosData._metadata.ano);
    expect(ANIO).toBe(2027);
    const comunidades = insertablesComunidad();
    const ciudades = insertablesCiudad();
    expect(comunidades).toHaveLength(19);
    expect(comunidades.map((item) => item.id)).toContain('madrid');
    expect(ciudades.map((item) => item.id)).toEqual([
      'madrid',
      ...municipiosPublicados().map((municipio) => municipio.id),
    ]);

    expect(comunidadesJson.andalucia.festivos).toHaveLength(12);
    expect(comunidadesJson.aragon.festivos).toHaveLength(12);
    expect(comunidadesJson.navarra.festivos).toHaveLength(13);
    expect(comunidadesJson.ceuta.festivos).toHaveLength(14);
    expect(comunidadesJson.melilla.festivos).toHaveLength(14);
    expect(comunidadesJson.madrid.festivos).toHaveLength(12);

    const nacional = insertableNacional();
    expect(nacional.ancla).toBe(`Calendario laboral ${ANIO} – diashabiles.es`);
    expect(nacional.rutaDestino).toBe('/calendario-laboral-2027/');
    const paginaNacional = html('dist/insertar/index.html');
    comprobarWidget(paginaNacional, nacional.rutaDestino, nacional.ancla, festivosData.nacionales);
    expect(paginaNacional).toContain('Festivos nacionales de 2027');
    expect(paginaNacional).toContain('BOE-A-2026-21254');
    expect(statSync('dist/insertar/index.html').size).toBeLessThan(LIMITE_BYTES);

    for (const item of comunidades) {
      const corto = nombreCortoComunidad(item.id, item.nombre);
      const pagina = html(`dist/insertar/comunidad/${item.id}/index.html`);
      comprobarWidget(pagina, item.rutaDestino, item.ancla, comunidadesJson[item.id].festivos);
      expect(item.ancla).toBe(`Calendario laboral ${ANIO} de ${corto}, en diashabiles.es`);
      expect(item.ancla).not.toMatch(/Ciudad Autónoma|Comunidad Foral|Comunidad de |Región de |Principado de |Illes /);
      expect(snippetIframe(item)).toContain(`title="${item.titulo}"`);
      expect(snippetIframe(item)).toContain(`>${item.ancla}</a>`);
      expect(snippetHtml(item)).toContain(`<p class="dh-titulo">${item.encabezado}</p>`);
      expect(snippetHtml(item)).toContain(`>${item.ancla}</a>`);
      expect(snippetHtml(item)).not.toContain('<h1');
      expect(pagina).toContain(`<h1>${item.encabezado}</h1>`);
      expect(pagina).toContain(`<title>${item.titulo}</title>`);
      expect(item.rutaInsertar).toBe(`/insertar/comunidad/${item.id}/`);
      expect(item.rutaInsertar).not.toContain('2027');
      expect(pagina).toContain(comunidadesJson[item.id].fuente.split('.')[0]);
      expect(statSync(`dist/insertar/comunidad/${item.id}/index.html`).size).toBeLessThan(LIMITE_BYTES);
    }

    expect(nombreCortoComunidad('navarra', 'Comunidad Foral de Navarra')).toBe('Navarra');
    expect(nombreCortoComunidad('ceuta', 'Ciudad Autónoma de Ceuta')).toBe('Ceuta');
    expect(nombreCortoComunidad('melilla', 'Ciudad Autónoma de Melilla')).toBe('Melilla');
    expect(nombreCortoComunidad('murcia', 'Región de Murcia')).toBe('Murcia');
    expect(nombreCortoComunidad('islas_baleares', 'Illes Balears')).toBe('Baleares');
    expect(nombreCortoComunidad('valencia', 'Comunitat Valenciana')).toBe('Comunidad Valenciana');

    const frases: Record<string, string> = {
      andalucia: 'de Andalucía',
      aragon: 'de Aragón',
      asturias: 'del Principado de Asturias',
      islas_baleares: 'de las Illes Balears',
      canarias: 'de Canarias',
      cantabria: 'de Cantabria',
      castilla_la_mancha: 'de Castilla-La Mancha',
      castilla_y_leon: 'de Castilla y León',
      cataluna: 'de Cataluña',
      extremadura: 'de Extremadura',
      galicia: 'de Galicia',
      madrid: 'de la Comunidad de Madrid',
      murcia: 'de la Región de Murcia',
      navarra: 'de la Comunidad Foral de Navarra',
      pais_vasco: 'del País Vasco',
      la_rioja: 'de La Rioja',
      valencia: 'de la Comunitat Valenciana',
      ceuta: 'de la Ciudad Autónoma de Ceuta',
      melilla: 'de la Ciudad Autónoma de Melilla',
    };
    for (const item of comunidades) {
      expect(item.encabezado).toBe(`Festivos ${frases[item.id]} en ${ANIO}`);
      expect(item.titulo).toBe(item.encabezado);
    }

    const andalucia = html('dist/insertar/comunidad/andalucia/index.html');
    expect(andalucia).toContain('(Traslado desde el domingo 15 de agosto de 2027; calendario autonómico aprobado)');
    expect(andalucia).not.toContain('datetime="2027-08-15"');
    expect(andalucia).toContain('Decreto 84/2026');
    expect(andalucia).toContain('BOE-A-2026-21254');

    for (const item of ciudades) {
      const pagina = html(`dist/insertar/ciudad/${item.id}/index.html`);
      comprobarWidget(pagina, item.rutaDestino, item.ancla, item.festivos);
      expect(item.ancla).toBe(`Festivos de ${item.nombre} ${ANIO} – diashabiles.es`);
      expect(item.rutaDestino).toBe(`/calendario-laboral-${item.id}-2027/`);
      expect(item.rutaInsertar).toBe(`/insertar/ciudad/${item.id}/`);
      expect(item.rutaInsertar).not.toContain('2027');
      expect(pagina).not.toContain('/comunidad/madrid');
      expect(pagina).toContain(`<h1>${item.encabezado}</h1>`);
      if (item.id === 'madrid') {
        expect(pagina).toContain('Las dos fiestas locales de la ciudad aún no están publicadas en el BOCM.');
        expect(snippetHtml(item)).toContain('Las dos fiestas locales de la ciudad aún no están publicadas en el BOCM.');
      } else {
        expect(snippetHtml(item)).not.toContain('no están publicadas en el BOCM');
      }
      expect(statSync(`dist/insertar/ciudad/${item.id}/index.html`).size).toBeLessThan(LIMITE_BYTES);
    }

    const madrid = html('dist/insertar/ciudad/madrid/index.html');
    expect(madrid).toContain('href="https://diashabiles.es/calendario-laboral-madrid-2027/"');
    expect(madrid).not.toContain('/comunidad/madrid');
    expect(madrid).toContain('Decreto 82/2026');
    expect([...madrid.matchAll(/<time datetime="/g)]).toHaveLength(12);

    const madridComunidad = html('dist/insertar/comunidad/madrid/index.html');
    const fichaMadrid = comunidades.find((item) => item.id === 'madrid')!;
    expect(fichaMadrid.rutaDestino).toBe('/calendario-laboral-madrid-2027/');
    expect(fichaMadrid.ancla).toBe(`Calendario laboral ${ANIO} de Madrid, en diashabiles.es`);
    expect(fichaMadrid.festivos).toHaveLength(12);
    comprobarWidget(madridComunidad, fichaMadrid.rutaDestino, fichaMadrid.ancla, comunidadesJson.madrid.festivos);
    expect(madridComunidad).toContain('Decreto 82/2026');
    expect(madridComunidad).not.toContain('href="https://diashabiles.es/comunidad/madrid/');
    expect(snippetIframe(fichaMadrid)).toContain('https://diashabiles.es/calendario-laboral-madrid-2027/');
    expect(snippetIframe(fichaMadrid)).not.toContain('href="https://diashabiles.es/comunidad/madrid/');
    expect(snippetHtml(fichaMadrid)).not.toContain('href="https://diashabiles.es/comunidad/madrid/');
    expect(snippetHtml(fichaMadrid)).not.toContain('no están publicadas en el BOCM');
    expect(snippetIframe(fichaMadrid)).toContain('title="Festivos de la Comunidad de Madrid en 2027"');

    for (const municipio of municipiosPublicados()) {
      const pagina = html(`dist/insertar/ciudad/${municipio.id}/index.html`);
      const fechas = calendarioDe(municipio).festivos.map((festivo) => festivo.fecha);
      const enPagina = [...pagina.matchAll(/<time datetime="([^"]+)">/g)].map((m) => m[1]);
      expect(enPagina).toEqual(fechas);
      expect(enPagina).toHaveLength(14);
      expect(pagina).toContain(`href="https://diashabiles.es/calendario-laboral-${municipio.id}-2027/"`);
    }

    const anclas = insertables().map((item) => item.ancla);
    expect(new Set(anclas).size).toBe(anclas.length);
    expect(sitemap).not.toContain('/insertar/');
    expect(existsSync('dist/embed')).toBe(false);
  });
});

describe('página /calendario-para-tu-web/', () => {
  const pagina = html('dist/calendario-para-tu-web/index.html');
  const sitemap = html('dist/sitemap-0.xml');
  const nacional = insertableNacional();

  it('es indexable, con dos códigos dofollow y condiciones de uso', () => {
    expect(textos.title).toBe('Calendario laboral 2027 para tu web: insértalo gratis');
    expect(textos.h1).toBe('Calendario laboral 2027 para insertar en tu web');
    expect(textos.condiciones).toHaveLength(2);
    expect([...textos.title].length).toBeLessThanOrEqual(60);
    expect([...textos.description].length).toBeLessThanOrEqual(155);
    expect(pagina).toContain(`<title>${textos.title}</title>`);
    expect(pagina).toContain(`<meta name="description" content="${textos.description}"`);
    const h1 = [...pagina.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => m[1].replace(/\s+/g, ' ').trim());
    expect(h1).toEqual([textos.h1]);
    expect(pagina).toContain('<link rel="canonical" href="https://diashabiles.es/calendario-para-tu-web/"');
    expect(pagina).toContain('<meta name="robots" content="index, follow"');
    expect(sitemap).toContain('https://diashabiles.es/calendario-para-tu-web/');
    expect(pagina).toMatch(/id="vista-previa"[^>]*src="\/insertar\/"/);
    expect(pagina).toContain('>Copiar código</button>');
    expect(pagina).toContain('>Copiar HTML</button>');
    for (const linea of [...textos.parrafos, ...textos.condiciones]) expect(pagina).toContain(linea);

    const iframe = pagina.match(/<textarea[^>]*id="codigo-iframe"[^>]*>([\s\S]*?)<\/textarea>/);
    const plano = pagina.match(/<textarea[^>]*id="codigo-html"[^>]*>([\s\S]*?)<\/textarea>/);
    expect(decodificar(iframe![1]).trim()).toBe(snippetIframe(nacional));
    expect(decodificar(plano![1]).trim()).toBe(snippetHtml(nacional));

    const codigoIframe = snippetIframe(nacional);
    const codigoHtml = snippetHtml(nacional);
    expect(codigoIframe).toContain('loading="lazy"');
    expect(codigoIframe).toContain('width="100%"');
    expect(codigoIframe).toContain('style="border:0"');
    expect(codigoIframe).toContain(`<p><a href="https://diashabiles.es${nacional.rutaDestino}">${nacional.ancla}</a></p>`);
    expect(codigoIframe).not.toContain('nofollow');
    expect(codigoHtml).toContain('<div class="dh-calendario">');
    expect(codigoHtml).toContain(`<p class="dh-titulo">${nacional.encabezado}</p>`);
    expect(codigoHtml).toContain('<table>');
    expect(codigoHtml).toContain(`<a href="https://diashabiles.es${nacional.rutaDestino}">${nacional.ancla}</a>`);
    expect(codigoHtml).not.toContain('<iframe');
    expect(codigoHtml).not.toContain('<h1');
    expect(codigoHtml).not.toContain('<script');
    expect(codigoHtml).not.toContain('nofollow');
    const css = codigoHtml.match(/<style>([^<]*)<\/style>/)![1];
    for (const regla of css.split('}')) {
      const selector = regla.split('{')[0];
      if (!selector) continue;
      for (const parte of selector.split(',')) {
        expect(parte.startsWith('.dh-calendario')).toBe(true);
      }
    }
    expect(css).not.toMatch(/(^|})(body|html|h1|main|footer)\{/);
    expect(codigoHtml).not.toMatch(/[?&]utm_/);

    const sevilla = insertablesCiudad().find((item) => item.id === 'sevilla')!;
    const andalucia = insertablesComunidad().find((item) => item.id === 'andalucia')!;
    expect(snippetIframe(sevilla)).not.toContain(nacional.ancla);
    expect(snippetIframe(andalucia)).not.toContain(nacional.ancla);
    expect(snippetHtml(sevilla)).toContain('Feria de Abril');

    const autores = bloquesLd(pagina).map((bloque) => bloque.author).filter(Boolean);
    expect(autores).toEqual([{ '@type': 'Organization', name: 'Equipo de diashabiles.es' }]);
    expect(pagina).not.toContain('"@type":"Person"');

    const opciones = [...pagina.matchAll(/<option value="([^"]+)">/g)].map((m) => m[1]);
    const catalogo = JSON.parse(
      pagina.match(/<script type="application\/json" id="catalogo-insertar">([\s\S]*?)<\/script>/)![1],
    ) as Record<string, { src: string; iframe: string; html: string }>;
    expect(opciones).toHaveLength(insertables().length);
    expect(new Set(opciones)).toEqual(new Set(Object.keys(catalogo)));
    expect(opciones).toContain('comunidad/madrid');
    expect(pagina).toContain('value="comunidad/valencia">Comunitat Valenciana');
    for (const clave of opciones) {
      const src = catalogo[clave].src;
      expect(src.startsWith('/insertar/')).toBe(true);
      const archivo = src === '/insertar/' ? 'dist/insertar/index.html' : `dist${src}index.html`;
      expect(existsSync(archivo), src).toBe(true);
      expect(html(archivo).startsWith('<!DOCTYPE html>')).toBe(true);
      expect(catalogo[clave].iframe).toContain(`src="https://diashabiles.es${src}"`);
      expect(catalogo[clave].html).toContain('<table>');
    }
  });

  it('el enlace interno solo sale de /calendario-laboral-2027/ y de las páginas de ciudad', () => {
    const conEnlace = listarHtml('dist')
      .filter((ruta) => html(ruta).includes('href="/calendario-para-tu-web/"'))
      .map((ruta) => path.relative('dist', ruta).split(path.sep).join('/'))
      .sort();
    expect(conEnlace).toEqual([
      'calendario-laboral-2027/index.html',
      ...municipiosPublicados().map((m) => `calendario-laboral-${m.id}-2027/index.html`),
    ].sort());
    const portada = html('dist/index.html');
    expect(portada).not.toContain('/calendario-para-tu-web/');
    expect(portada).not.toContain('/insertar/');
  });

  it('solo /insertar/ declara frame-ancestors y el resto de cabeceras sigue igual', () => {
    const headers = html('dist/_headers');
    expect(headers).toContain('/insertar/\n  Content-Security-Policy: frame-ancestors *');
    expect(headers).toContain('/insertar/*/*\n  Content-Security-Policy: frame-ancestors *');
    expect(headers).not.toContain('/embed/');
    expect(headers).not.toContain('X-Frame-Options');
    expect(headers).toContain('/.netlify/scripts/hud*');
    expect(headers).toContain('/fonts.googleapis.com/*');
    expect(headers).not.toMatch(/^\/\*\n  Content-Security-Policy/m);
  });
});
