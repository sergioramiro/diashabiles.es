/**
 * Comprobaciones de aceptación del ticket SEO · Madrid 2027, sobre dist/.
 * Las corre con `npm run build` y, por tanto, con `npm run check`.
 */
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const errores = [];

function falla(msg) {
  errores.push(msg);
}

async function walk(dir) {
  const out = [];
  const entries = await readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...await walk(p));
    else out.push(p);
  }
  return out;
}

function texto(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function hrefsInternos(html) {
  return [...html.matchAll(/href="([^"]*)"/g)]
    .map((m) => m[1])
    .filter((h) => h.startsWith('/') || h.startsWith('#'));
}

function contar(lista) {
  const map = new Map();
  for (const h of lista) map.set(h, (map.get(h) || 0) + 1);
  return map;
}

function igualCuenta(real, esperado, etiqueta) {
  const claves = new Set([...real.keys(), ...Object.keys(esperado)]);
  for (const k of claves) {
    const a = real.get(k) || 0;
    const b = esperado[k] || 0;
    if (a !== b) falla(`${etiqueta}: «${k}» aparece ${a} veces y se esperaban ${b}`);
  }
}

const madridDir = path.join(dist, 'comunidad', 'madrid');
try {
  await stat(madridDir);
  falla('existe dist/comunidad/madrid/');
} catch (e) {
  if (e.code !== 'ENOENT') throw e;
}

const htmlFiles = (await walk(dist)).filter((f) => f.endsWith('.html'));
const rel = (f) => path.relative(dist, f);

const paginaMadrid = htmlFiles.find((f) => {
  const r = rel(f);
  return r === path.join('calendario-laboral-madrid-2027', 'index.html') || r === 'calendario-laboral-madrid-2027.html';
});
if (!paginaMadrid) falla('no está el HTML de /calendario-laboral-madrid-2027/');

const hrefFicha = /href="\/comunidad\/madrid\/?"/;
for (const f of htmlFiles) {
  const html = await readFile(f, 'utf8');
  if (!hrefFicha.test(html)) continue;
  if (rel(f) !== 'index.html') falla(`href a /comunidad/madrid/ fuera de la portada: ${rel(f)}`);
}
const home = await readFile(path.join(dist, 'index.html'), 'utf8');
if (!home.includes('href="/comunidad/madrid/"')) {
  falla('la portada ya no enlaza /comunidad/madrid/ (el punto 4.6 no se aplica)');
}

const titleHome = home.match(/<title>([^<]*)<\/title>/)?.[1];
const descHome = home.match(/<meta name="description" content="([^"]*)"/)?.[1];
const h1Home = texto(home.match(/<h1[\s\S]*?<\/h1>/)?.[0] || '');
if (titleHome !== 'Días laborables y hábiles: calculadora entre dos fechas') {
  falla(`title de la portada distinto: ${titleHome}`);
}
if (descHome !== 'Cuenta los días laborables o hábiles entre dos fechas, en un mes o desde hoy, con los festivos de tu comunidad. Para 2026 y 2027. Gratis y sin registro.') {
  falla('meta description de la portada distinta');
}
if (h1Home !== 'Calculadora de días laborables y hábiles 2027') {
  falla(`H1 de la portada distinto: ${h1Home}`);
}

const sitemaps = (await walk(dist)).filter((f) => path.basename(f).startsWith('sitemap') && f.endsWith('.xml'));
const sitemap0 = sitemaps.find((f) => path.basename(f) === 'sitemap-0.xml');
if (!sitemap0) falla(`no está sitemap-0.xml (hay: ${sitemaps.map((f) => rel(f)).join(', ') || 'ninguno'})`);
else {
  const xml = await readFile(sitemap0, 'utf8');
  if (xml.includes('/comunidad/madrid')) falla('sitemap-0.xml contiene /comunidad/madrid');
  if (!xml.includes('/calendario-laboral-madrid-2027')) falla('sitemap-0.xml no contiene /calendario-laboral-madrid-2027');
}

const redirects = await readFile(path.join(dist, '_redirects'), 'utf8');
const reglas = redirects.split('\n').filter((l) => l.trim() && !l.trim().startsWith('#'));
const esperadas = [
  '/comunidad/madrid/   /calendario-laboral-madrid-2027/   301!',
  '/comunidad/madrid    /calendario-laboral-madrid-2027/   301!',
];
if (reglas[0] !== esperadas[0] || reglas[1] !== esperadas[1]) {
  falla(`las dos primeras reglas de _redirects no son el 301 de Madrid:\n${reglas.slice(0, 2).join('\n')}`);
}

if (paginaMadrid) {
  const html = await readFile(paginaMadrid, 'utf8');
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
  const esperadoTitle = 'Calendario laboral Madrid 2027: festivos, locales y puentes';
  if (title !== esperadoTitle) falla(`title distinto: ${title}`);
  if ([...title].length !== 59) falla(`el title mide ${[...title].length} caracteres, no 59`);

  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
  if ([...desc].length !== 156) falla(`la meta mide ${[...desc].length} caracteres, no 156: ${desc}`);
  if (!desc.includes('251 días laborables')) falla('la meta no incluye los 251 días laborables');

  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (canonical !== 'https://diashabiles.es/calendario-laboral-madrid-2027/') {
    falla(`canónica distinta: ${canonical}`);
  }

  const bloques = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .map((m) => JSON.parse(m[1]));
  const article = bloques.find((b) => b['@type'] === 'Article');
  if (!article) falla('falta el JSON-LD Article');
  else {
    if (article.author?.['@type'] !== 'Organization' || article.author?.name !== 'Equipo de diashabiles.es') {
      falla(`author del Article distinto: ${JSON.stringify(article.author)}`);
    }
    if (article.headline !== 'Calendario laboral de Madrid 2027: festivos, fiestas locales y puentes') {
      falla('headline del Article distinto del H1');
    }
    if (article.datePublished !== '2026-10-13') falla(`datePublished: ${article.datePublished}`);
    if (article.dateModified !== '2026-12-04') falla(`dateModified: ${article.dateModified}`);
    if (article.mainEntityOfPage?.['@id'] !== 'https://diashabiles.es/calendario-laboral-madrid-2027/') {
      falla(`mainEntityOfPage: ${article.mainEntityOfPage?.['@id']}`);
    }
  }

  const faq = bloques.find((b) => b['@type'] === 'FAQPage');
  const main = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? '';
  const visibles = [...main.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => ({
    q: texto(m[1]),
    a: texto(m[2]),
  }));
  const ld = (faq?.mainEntity ?? []).map((q) => ({ q: q.name, a: q.acceptedAnswer?.text }));
  if (visibles.length !== 5 || ld.length !== 5) {
    falla(`FAQ: ${visibles.length} preguntas visibles y ${ld.length} en JSON-LD`);
  } else {
    for (let i = 0; i < 5; i++) {
      if (visibles[i].q !== ld[i].q || visibles[i].a !== ld[i].a) {
        falla(`la FAQ ${i + 1} no coincide entre el HTML y el JSON-LD`);
      }
    }
  }

  const salientes = hrefsInternos(main);
  igualCuenta(contar(salientes), {
    '/': 1,
    '/calendario-laboral-2027/': 2,
    '/festivos-perdidos-2027/': 1,
    '/festivos-locales-espana/': 1,
    '/dias-habiles/': 1,
    '/#comunidad=madrid': 2,
    '/calendario-2027-para-imprimir/': 1,
    '/dias-inhabiles-2027/': 1,
  }, 'enlaces dentro de <main>');
  if (salientes.some((h) => h.includes('/comunidad/madrid'))) {
    falla('el artículo enlaza /comunidad/madrid/');
  }

  for (const viejo of ['15 al 17 de agosto', '31 de octubre al 1 de noviembre', '5 min de lectura', 'Las tres novedades']) {
    if (html.includes(viejo)) falla(`sigue el texto viejo: ${viejo}`);
  }
  for (const nuevo of ['Sábado 14 a lunes 16 de agosto', 'Sábado 30 de octubre a lunes 1 de noviembre', 'Aún no están publicadas en el BOCM', 'Cae en sábado: no se traslada']) {
    if (!html.includes(nuevo)) falla(`falta el texto nuevo: ${nuevo}`);
  }
}

const entrantes = new Map();
for (const f of htmlFiles) {
  const html = await readFile(f, 'utf8');
  const n = [...html.matchAll(/href="\/calendario-laboral-madrid-2027\/"/g)].length;
  if (n) entrantes.set(rel(f), n);
}
igualCuenta(entrantes, {
  [path.join('calendario-laboral-2027', 'index.html')]: 4,
  [path.join('dias-laborables-2027', 'index.html')]: 1,
  [path.join('festivos-perdidos-2027', 'index.html')]: 1,
  [path.join('dias-inhabiles-2027', 'index.html')]: 1,
  [path.join('festivos-locales-espana', 'index.html')]: 2,
  [path.join('puentes-2027', 'index.html')]: 7,
}, 'enlaces que llegan al artículo');

const AUTOR_ORGANIZACION = { '@type': 'Organization', name: 'Equipo de diashabiles.es' };

function esAutorOrganizacion(author) {
  if (!author || typeof author !== 'object' || Array.isArray(author)) return false;
  const claves = Object.keys(author);
  return claves.length === 2
    && claves.includes('@type')
    && claves.includes('name')
    && author['@type'] === AUTOR_ORGANIZACION['@type']
    && author.name === AUTOR_ORGANIZACION.name;
}

const articulos = [];
for (const f of htmlFiles) {
  const html = await readFile(f, 'utf8');
  const bloques = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  for (const m of bloques) {
    let bloque;
    try {
      bloque = JSON.parse(m[1]);
    } catch (e) {
      falla(`${rel(f)}: JSON-LD no parsea (${e.message})`);
      continue;
    }
    if (bloque['@type'] === 'Person') falla(`${rel(f)}: JSON-LD con @type Person`);
    if (!bloque.author) continue;
    if (!esAutorOrganizacion(bloque.author)) {
      falla(`${rel(f)}: author distinto de la organización: ${JSON.stringify(bloque.author)}`);
    }
    if (bloque['@type'] === 'Article') articulos.push(rel(f));
  }
}
// 14 artículos que pasaron de persona a organización, Madrid, las 24 ciudades, puentes 2027 y días laborables 2027.
if (articulos.length !== 41) {
  falla(`se esperaban 41 Article con autor Organization y hay ${articulos.length}: ${articulos.join(', ')}`);
}

if (errores.length) {
  console.error(`comprobar-madrid-2027: ${errores.length} fallo(s)`);
  for (const e of errores) console.error(`- ${e}`);
  process.exit(1);
}

console.log('comprobar-madrid-2027: OK');
console.log('- dist/comunidad/madrid/ no existe; el 301 está al principio de _redirects');
console.log('- sitemap-0.xml incluye el artículo y no la ficha');
console.log('- 16 enlaces al artículo desde 6 páginas; 10 enlaces internos en <main>');
console.log('- title de 59 caracteres, canónica propia, 5 FAQ idénticas, autor Equipo de diashabiles.es');
