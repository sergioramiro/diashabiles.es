import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { calcularDias, COMUNIDADES } from './calculadora';

const TITLE = 'Días laborables 2027: cuántos hay, por mes y comunidad';
const META = 'En 2027 hay 254 días laborables con solo los festivos comunes a toda España y entre 249 y 252 según la comunidad. Tabla por mes y por comunidad.';
const H1 = 'Días laborables 2027: cuántos hay en España, por mes y por comunidad';
const CANONICAL = 'https://diashabiles.es/dias-laborables-2027/';
const LABORABLES_NACIONAL = [19, 20, 22, 22, 21, 22, 22, 22, 22, 20, 21, 21];

const DOSCIENTOS_CINCUENTA_Y_DOS = new Set(['canarias', 'cataluna', 'valencia']);
const DOSCIENTOS_CINCUENTA = new Set(['navarra']);
const DOSCIENTOS_CUARENTA_Y_NUEVE = new Set(['ceuta', 'melilla']);

function html(ruta: string): string {
  return readFileSync(ruta, 'utf8');
}

function texto(fragmento: string): string {
  return fragmento
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function visible(pagina: string): string {
  return texto(pagina.replace(/<script[\s\S]*?<\/script>/gi, ' '));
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

function numeros(filaHtml: string): number[] {
  return [...filaHtml.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => Number(texto(m[1])));
}

function finMes(mes: number): string {
  const ultimo = new Date(2027, mes, 0).getDate();
  return `2027-${String(mes).padStart(2, '0')}-${String(ultimo).padStart(2, '0')}`;
}

function archivoDe(href: string): string | null {
  if (!href.startsWith('/')) return null;
  const ruta = href.split('#')[0].split('?')[0];
  if (ruta === '' || ruta === '/') return 'dist/index.html';
  const limpia = ruta.endsWith('/') ? ruta : `${ruta}/`;
  return `dist${limpia}index.html`;
}

describe('días laborables 2027', () => {
  const pagina = html('dist/dias-laborables-2027/index.html');
  const sitemap = html('dist/sitemap-0.xml');

  it('title, meta, un solo H1, canónica, indexación y sitemap', () => {
    expect([...TITLE].length).toBe(54);
    expect([...META].length).toBe(144);
    expect(pagina).toMatch(new RegExp(`<title>${TITLE}</title>`));
    expect(pagina).toContain(`<meta name="description" content="${META}"`);
    const h1 = [...pagina.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => texto(m[1]));
    expect(h1).toEqual([H1]);
    expect(pagina).toContain(`<link rel="canonical" href="${CANONICAL}"`);
    expect(pagina).toContain('content="index, follow"');
    expect(sitemap).toContain(`${CANONICAL}`);
  });

  it('la tabla nacional suma 365, 261 y 254, y los meses coinciden con calcularDias', () => {
    const porMes = LABORABLES_NACIONAL.map((esperado, i) => {
      const mes = i + 1;
      const calculado = calcularDias(`2027-${String(mes).padStart(2, '0')}-01`, finMes(mes)).diasLaborables;
      expect(calculado).toBe(esperado);
      const celdas = numeros(fila(pagina, 'data-mes', String(mes)));
      expect(celdas[celdas.length - 1]).toBe(esperado);
      return calculado;
    });
    expect(porMes).toEqual(LABORABLES_NACIONAL);

    const total = numeros(fila(pagina, 'data-mes', 'total'));
    expect(total[0]).toBe(365);
    expect(total[1]).toBe(261);
    expect(total[total.length - 1]).toBe(254);
    expect(calcularDias('2027-01-01', '2027-12-31').diasLaborables).toBe(254);
    expect(porMes.reduce((s, n) => s + n, 0)).toBe(254);
  });

  it('cada comunidad coincide con calcularDias y con los totales de referencia', () => {
    expect(COMUNIDADES).toHaveLength(19);
    for (const comunidad of COMUNIDADES) {
      const mensual = Array.from({ length: 12 }, (_, i) =>
        calcularDias(`2027-${String(i + 1).padStart(2, '0')}-01`, finMes(i + 1), comunidad.id).diasLaborables,
      );
      const anual = calcularDias('2027-01-01', '2027-12-31', comunidad.id).diasLaborables;
      expect(mensual.reduce((s, n) => s + n, 0)).toBe(anual);
      const celdas = numeros(fila(pagina, 'data-ccaa', comunidad.id));
      expect(celdas.slice(0, 12)).toEqual(mensual);
      expect(celdas[12]).toBe(anual);

      if (DOSCIENTOS_CUARENTA_Y_NUEVE.has(comunidad.id)) expect(anual, comunidad.id).toBe(249);
      else if (DOSCIENTOS_CINCUENTA.has(comunidad.id)) expect(anual, comunidad.id).toBe(250);
      else if (DOSCIENTOS_CINCUENTA_Y_DOS.has(comunidad.id)) expect(anual, comunidad.id).toBe(252);
      else expect(anual, comunidad.id).toBe(251);
    }

    expect(calcularDias('2027-01-01', '2027-12-31', 'madrid').diasLaborables).toBe(251);
    expect(calcularDias('2027-01-01', '2027-12-31', 'navarra').diasLaborables).toBe(250);
    expect(calcularDias('2027-01-01', '2027-12-31', 'ceuta').diasLaborables).toBe(249);
    expect(calcularDias('2027-01-01', '2027-12-31', 'melilla').diasLaborables).toBe(249);
    const comunes = numeros(fila(pagina, 'data-ccaa', 'comunes'));
    expect(comunes.slice(0, 12)).toEqual(LABORABLES_NACIONAL);
    expect(comunes[12]).toBe(254);
  });

  it('los enlaces internos resuelven y Madrid no pasa por la redirección', () => {
    const main = pagina.match(/<main[\s\S]*<\/main>/)?.[0] ?? '';
    const hrefs = [...main.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    const internos = [...new Set(hrefs.filter((href) => href.startsWith('/')))];
    expect(internos.length).toBeGreaterThan(0);
    for (const href of internos) {
      const archivo = archivoDe(href);
      expect(archivo, href).not.toBeNull();
      expect(existsSync(archivo!), href).toBe(true);
    }
    expect(pagina).not.toContain('href="/comunidad/madrid');
    expect(fila(pagina, 'data-ccaa', 'madrid')).toContain('href="/calendario-laboral-madrid-2027/"');
    expect(fila(pagina, 'data-ccaa', 'valencia')).toContain('>Comunidad Valenciana<');
    expect(fila(pagina, 'data-ccaa', 'valencia')).not.toContain('Comunitat');
  });

  it('el JSON-LD usa la organización y las FAQ coinciden con el HTML', () => {
    const article = bloquesLd(pagina).find((b) => b['@type'] === 'Article') as {
      headline: string;
      description: string;
      author: { '@type': string; name: string };
      datePublished: string;
      dateModified: string;
      mainEntityOfPage: { '@id': string };
    };
    expect(article.headline).toBe(H1);
    expect(article.description).toBe(META);
    expect(article.author).toEqual({ '@type': 'Organization', name: 'Equipo de diashabiles.es' });
    expect(article.datePublished).toBe(article.dateModified);
    expect(article.mainEntityOfPage['@id']).toBe(CANONICAL);
    expect(bloquesLd(pagina).some((b) => b['@type'] === 'WebApplication')).toBe(false);

    const migas = bloquesLd(pagina).find((b) => b['@type'] === 'BreadcrumbList') as {
      itemListElement: { name: string }[];
    };
    expect(migas.itemListElement.map((item) => item.name)).toEqual(['Inicio', 'Días laborables 2027']);

    const faq = bloquesLd(pagina).find((b) => b['@type'] === 'FAQPage') as {
      mainEntity: { name: string; acceptedAnswer: { text: string } }[];
    };
    expect(faq.mainEntity).toHaveLength(5);
    const plano = visible(pagina);
    for (const pregunta of faq.mainEntity) {
      expect(plano).toContain(pregunta.name);
      expect(plano).toContain(pregunta.acceptedAnswer.text);
    }

    const conCarlos = listarHtml('dist').filter((ruta) => html(ruta).includes('Carlos Méndez'));
    expect(conCarlos).toEqual([]);
    expect(pagina).not.toContain('"@type":"Person"');
  });
});
