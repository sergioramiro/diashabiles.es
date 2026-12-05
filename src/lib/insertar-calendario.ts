/**
 * Calendarios insertables. El año vigente sale de festivos-2027.json
 * (_metadata.ano): las rutas /insertar/ no lo llevan. Los festivos y las
 * fuentes son los mismos datos que las fichas, sin una segunda copia.
 */
import festivosData from '../data/festivos-2027.json';
import {
  citaLocales,
  fechaLarga,
  municipiosPublicados,
  nombreLocal,
  type Municipio,
} from './calendario-municipio';
import { urlComunidad } from './rutas';

export const ANIO = festivosData._metadata.ano;
export const SITIO = 'https://diashabiles.es';
export const ALTO_IFRAME = 640;

const CITA_BOE = 'Confirmado por la Resolución de la DGT en el BOE (BOE-A-2026-21254).';
const ACTUALIZADO_DATOS = festivosData._metadata.actualizado;

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'] as const;
const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
] as const;

export const CSS_WIDGET = [
  'body{margin:0;font:15px/1.45 system-ui,sans-serif;color:#1a1a1a;background:#fff}',
  'main{padding:12px 16px 4px}',
  'h1{font-size:1.05rem;line-height:1.3;margin:0 0 8px}',
  'table{width:100%;border-collapse:collapse}',
  'caption{text-align:left;font-weight:600;margin:0 0 8px}',
  'th,td{text-align:left;vertical-align:top;padding:6px 8px 6px 0;border-bottom:1px solid #e6e6e6}',
  'th{font-size:.75rem;color:#333}',
  'p{margin:8px 0 0;font-size:.85rem;color:#333}',
  'footer{margin-top:8px;padding:10px 16px;border-top:1px solid #e6e6e6;font-size:.9rem}',
  'a{color:#1e40af}',
].join('');

export type FestivoInsertar = {
  fecha: string;
  nombre: string;
  nota?: string;
};

export type Insertable = {
  clave: string;
  id: string;
  tipo: 'nacional' | 'comunidad' | 'ciudad';
  nombre: string;
  festivos: FestivoInsertar[];
  rutaInsertar: string;
  rutaDestino: string;
  ancla: string;
  titulo: string;
  encabezado: string;
  fuente: string;
  actualizado: string;
  aviso?: string;
};

type FestivoJson = { fecha: string; nombre: string; nota?: string };

function leerFestivo(festivo: FestivoJson): FestivoInsertar {
  const nota = 'nota' in festivo && typeof festivo.nota === 'string' ? festivo.nota : undefined;
  return nota
    ? { fecha: festivo.fecha, nombre: festivo.nombre, nota }
    : { fecha: festivo.fecha, nombre: festivo.nombre };
}

export function fechaVisible(iso: string): string {
  const [anio, mes, dia] = iso.split('-').map(Number);
  const fecha = new Date(anio, mes - 1, dia);
  return `${DIAS[fecha.getDay()]}, ${dia} de ${MESES[mes - 1]} de ${anio}`;
}

function escaparTexto(valor: string): string {
  return valor.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escaparAtributo(valor: string): string {
  return escaparTexto(valor).replace(/"/g, '&quot;');
}

export function urlAbsoluta(ruta: string): string {
  return `${SITIO}${ruta}`;
}

function conBoe(fuente: string): string {
  return fuente.includes('BOE') ? fuente : `${fuente} ${CITA_BOE}`;
}

function lineaActualizado(isoExtra?: string): string {
  const iso = isoExtra && isoExtra > ACTUALIZADO_DATOS ? isoExtra : ACTUALIZADO_DATOS;
  return `Actualizado el ${fechaLarga(iso)}.`;
}

/** Nombre corto de la ancla. El selector y el H1 siguen con el nombre del JSON. */
const NOMBRE_CORTO: Record<string, string> = {
  islas_baleares: 'Baleares',
  valencia: 'Comunidad Valenciana',
};

/**
 * Complemento de «Festivos … en 2027» y del title del iframe.
 * Las que no llevan artículo se quedan en «de Andalucía», «de Aragón», etc.
 */
const FESTIVOS_DE: Record<string, string> = {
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

function festivosDe(id: string): string {
  const frase = FESTIVOS_DE[id];
  if (!frase) throw new Error(`Sin artículo para «${id}».`);
  return frase;
}

export function nombreCortoComunidad(id: string, oficial: string): string {
  const fijo = NOMBRE_CORTO[id];
  if (fijo) return fijo;
  return oficial
    .replace(/^Ciudad Autónoma de /, '')
    .replace(/^Comunidad Foral de /, '')
    .replace(/^Comunidad de /, '')
    .replace(/^Región de /, '')
    .replace(/^Principado de /, '');
}

function anclaDe(tipo: Insertable['tipo'], nombre: string): string {
  if (tipo === 'nacional') return `Calendario laboral ${ANIO} – diashabiles.es`;
  if (tipo === 'ciudad') return `Festivos de ${nombre} ${ANIO} – diashabiles.es`;
  return `Calendario laboral ${ANIO} de ${nombre}, en diashabiles.es`;
}

function festivosDeComunidad(id: string): FestivoInsertar[] {
  return festivosData.comunidades[id as keyof typeof festivosData.comunidades].festivos.map(leerFestivo);
}

export function insertableNacional(): Insertable {
  const tipo = 'nacional' as const;
  const nombre = 'España';
  return {
    clave: 'nacional',
    id: 'nacional',
    tipo,
    nombre,
    festivos: festivosData.nacionales.map(leerFestivo),
    rutaInsertar: '/insertar/',
    rutaDestino: `/calendario-laboral-${ANIO}/`,
    ancla: anclaDe(tipo, nombre),
    titulo: `Calendario laboral ${ANIO}`,
    encabezado: `Festivos nacionales de ${ANIO}`,
    fuente: festivosData._metadata.fuente,
    actualizado: lineaActualizado(),
  };
}

export function insertablesComunidad(): Insertable[] {
  return Object.entries(festivosData.comunidades).map(([id, datos]) => {
    const tipo = 'comunidad' as const;
    const encabezado = `Festivos ${festivosDe(id)} en ${ANIO}`;
    return {
      clave: `comunidad/${id}`,
      id,
      tipo,
      nombre: datos.nombre,
      festivos: festivosDeComunidad(id),
      rutaInsertar: `/insertar/comunidad/${id}/`,
      rutaDestino: urlComunidad(id),
      ancla: anclaDe(tipo, nombreCortoComunidad(id, datos.nombre)),
      titulo: encabezado,
      encabezado,
      fuente: conBoe(datos.fuente),
      actualizado: lineaActualizado(),
    };
  });
}

function festivosDeCiudad(ccaa: string, locales: Municipio['locales']): FestivoInsertar[] {
  const porFecha = new Map<string, FestivoInsertar>();
  for (const festivo of festivosDeComunidad(ccaa)) {
    if (!porFecha.has(festivo.fecha)) porFecha.set(festivo.fecha, festivo);
  }
  for (const local of locales) {
    porFecha.set(local.fecha, { fecha: local.fecha, nombre: nombreLocal(local.nombre) });
  }
  return [...porFecha.values()].sort((a, b) => a.fecha.localeCompare(b.fecha));
}

function insertableCiudad(id: string, nombre: string, ccaa: string, locales: Municipio['locales'], fuenteLocal: string, fechaLocal?: string): Insertable {
  const tipo = 'ciudad' as const;
  const autonoma = festivosData.comunidades[ccaa as keyof typeof festivosData.comunidades].fuente;
  return {
    clave: `ciudad/${id}`,
    id,
    tipo,
    nombre,
    festivos: festivosDeCiudad(ccaa, locales),
    rutaInsertar: `/insertar/ciudad/${id}/`,
    rutaDestino: `/calendario-laboral-${id}-${ANIO}/`,
    ancla: anclaDe(tipo, nombre),
    titulo: `Festivos de ${nombre} ${ANIO}`,
    encabezado: `Festivos de ${nombre} en ${ANIO}`,
    fuente: fuenteLocal ? `${conBoe(autonoma)} ${fuenteLocal}` : conBoe(autonoma),
    actualizado: lineaActualizado(fechaLocal),
  };
}

export function insertablesCiudad(): Insertable[] {
  const madrid = festivosData.comunidades.madrid;
  const capital = insertableCiudad('madrid', 'Madrid', 'madrid', [], '', undefined);
  capital.festivos = madrid.festivos.map(leerFestivo);
  capital.aviso = 'Las dos fiestas locales de la ciudad aún no están publicadas en el BOCM.';
  const publicadas = municipiosPublicados().map((municipio) => insertableCiudad(
    municipio.id,
    municipio.nombre,
    municipio.ccaa,
    municipio.locales,
    citaLocales(municipio),
    municipio.fuente.fecha,
  ));
  return [capital, ...publicadas];
}

export function insertables(): Insertable[] {
  return [insertableNacional(), ...insertablesComunidad(), ...insertablesCiudad()];
}

export function snippetIframe(item: Insertable): string {
  const src = urlAbsoluta(item.rutaInsertar);
  const href = urlAbsoluta(item.rutaDestino);
  const title = escaparAtributo(item.titulo);
  return `<iframe src="${src}" title="${title}" loading="lazy" width="100%" height="${ALTO_IFRAME}" style="border:0"></iframe>\n<p><a href="${href}">${escaparTexto(item.ancla)}</a></p>`;
}

/** CSS del fragmento HTML. Solo aplica dentro de .dh-calendario, para no pisar la web anfitriona. */
const CSS_HTML = [
  '.dh-calendario{font:15px/1.45 system-ui,sans-serif;color:#1a1a1a}',
  '.dh-calendario table{width:100%;border-collapse:collapse}',
  '.dh-calendario caption{text-align:left;font-weight:600;margin:0 0 8px}',
  '.dh-calendario th,.dh-calendario td{text-align:left;vertical-align:top;padding:6px 8px 6px 0;border-bottom:1px solid #e6e6e6}',
  '.dh-calendario th{font-size:.75rem;color:#333}',
  '.dh-calendario p{margin:8px 0 0;font-size:.85rem;color:#333}',
  '.dh-calendario p.dh-titulo{font-size:1.05rem;line-height:1.3;font-weight:700;margin:0 0 8px;color:#1a1a1a}',
  '.dh-calendario a{color:#1e40af}',
].join('');

export function snippetHtml(item: Insertable): string {
  const filas = item.festivos.map((festivo) => {
    const nota = festivo.nota ? ` (${escaparTexto(festivo.nota)})` : '';
    return `<tr><td><time datetime="${festivo.fecha}">${escaparTexto(fechaVisible(festivo.fecha))}</time></td><td>${escaparTexto(festivo.nombre)}${nota}</td></tr>`;
  }).join('');
  const href = urlAbsoluta(item.rutaDestino);
  const aviso = item.aviso ? `<p>${escaparTexto(item.aviso)}</p>` : '';
  return `<style>${CSS_HTML}</style><div class="dh-calendario"><p class="dh-titulo">${escaparTexto(item.encabezado)}</p><table><caption>${escaparTexto(`${item.festivos.length} festivos, con la fecha y el nombre.`)}</caption><thead><tr><th scope="col">Fecha</th><th scope="col">Festivo</th></tr></thead><tbody>${filas}</tbody></table><p>Fuente: ${escaparTexto(item.fuente)}</p><p>${escaparTexto(item.actualizado)}</p>${aviso}<p><a href="${href}">${escaparTexto(item.ancla)}</a></p></div>`;
}
