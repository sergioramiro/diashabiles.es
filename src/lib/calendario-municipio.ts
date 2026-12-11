/**
 * Calendario laboral de un municipio en 2027.
 *
 * Los 12 festivos de la comunidad salen de festivos-2027.json (ese calendario
 * ya resolvió el domingo 15 de agosto: lo trasladó o lo sustituyó). Las dos
 * fiestas locales se suman aquí. calcularDias() no cambia: los laborables son
 * los de la comunidad menos las locales que caen entre semana.
 * Si el boletín no da nombre, la página dice «Fiesta local».
 */

import festivosData from '../data/festivos-2027.json';
import municipiosData from '../data/municipios-2027.json';
import { calcularDias } from './calculadora';

export interface Local {
  fecha: string;
  nombre: string | null;
}

export interface FuenteLocal {
  boletin: string;
  numero: number;
  fecha: string;
  disposicion: string;
  pagina: string;
  url: string;
  url_pdf: string;
  csv?: string;
  url_original?: string;
  url_pdf_gva?: string;
}

export interface Municipio {
  id: string;
  nombre: string;
  ccaa: string;
  provincia: string;
  locales: Local[];
  fuente: FuenteLocal;
  publicado: boolean;
  nombre_boletin?: string;
  acuerdo_municipal?: string;
  comunicado_pleno?: string;
}

export type Ambito = 'Nacional' | 'Autonómico' | 'Local';

export interface FestivoCiudad {
  fecha: string;
  dia: string;
  etiqueta: string;
  nombre: string;
  ambito: Ambito;
}

export interface PuenteLibre {
  inicio: string;
  fin: string;
  dias: number;
}

export interface PuenteDia {
  fecha: string;
  inicio: string;
  fin: string;
  dias: number;
}

export interface CalendarioCiudad {
  festivos: FestivoCiudad[];
  laborables: number;
  laborablesPorMes: number[];
  entreSemana: number;
  enSabado: FestivoCiudad[];
  finesDeSemana: number;
  puentesSin: PuenteLibre[];
  puentesCon: PuenteDia[];
}

export interface Pregunta {
  nombre: string;
  texto: string;
}

const DN = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

const municipios = municipiosData as Municipio[];

export function entraEnPlantilla(m: Pick<Municipio, 'id' | 'publicado' | 'locales'>): boolean {
  return m.publicado === true && m.locales.length === 2 && m.id !== 'madrid';
}

export function municipiosPublicados(): Municipio[] {
  return municipios.filter(entraEnPlantilla);
}

export function ciudadesDe(ccaa: string): Municipio[] {
  return municipiosPublicados().filter((m) => m.ccaa === ccaa);
}

export function hermanasDe(id: string): Municipio[] {
  const propia = municipiosPublicados().find((m) => m.id === id);
  if (!propia) return [];
  return ciudadesDe(propia.ccaa).filter((m) => m.id !== id);
}

export function nombreComunidad(ccaa: string): string {
  const com = festivosData.comunidades[ccaa as keyof typeof festivosData.comunidades];
  if (!com) throw new Error(`Comunidad desconocida: ${ccaa}`);
  return com.nombre;
}

/** «de Andalucía», «del País Vasco», «de las Illes Balears», «de la Región de Murcia», «de la Comunitat Valenciana»: el complemento ya lleva la preposición. */
export function deComunidad(ccaa: string): string {
  if (ccaa === 'valencia') return 'de la Comunitat Valenciana';
  if (ccaa === 'pais_vasco') return 'del País Vasco';
  if (ccaa === 'islas_baleares') return 'de las Illes Balears';
  if (ccaa === 'murcia') return 'de la Región de Murcia';
  if (ccaa === 'navarra') return 'de la Comunidad Foral de Navarra';
  return `de ${nombreComunidad(ccaa)}`;
}

export function fuenteAutonomica(ccaa: string): string {
  const com = festivosData.comunidades[ccaa as keyof typeof festivosData.comunidades] as
    | { fuente?: string }
    | undefined;
  if (!com?.fuente) throw new Error(`Sin fuente autonómica para ${ccaa}`);
  return com.fuente;
}

export function parseFecha(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function aIso(fecha: Date): string {
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
}

export function fechaLarga(iso: string): string {
  const fecha = parseFecha(iso);
  return `${fecha.getDate()} de ${MES[fecha.getMonth()]} de ${fecha.getFullYear()}`;
}

export function etiquetaDia(iso: string): string {
  const fecha = parseFecha(iso);
  return `${fecha.getDate()} de ${MES[fecha.getMonth()]}`;
}

export function nombreLocal(nombre: string | null): string {
  return nombre ?? 'Fiesta local';
}

function esFinDeSemana(fecha: Date): boolean {
  const dia = fecha.getDay();
  return dia === 0 || dia === 6;
}

function esFestivoEntreSemana(fecha: Date, festivos: Set<string>): boolean {
  return festivos.has(aIso(fecha)) && !esFinDeSemana(fecha);
}

function noLaborable(fecha: Date, festivos: Set<string>): boolean {
  return esFinDeSemana(fecha) || festivos.has(aIso(fecha));
}

/** Bloques de 3 o más días seguidos sin trabajar que incluyen un festivo entre semana. */
export function puentesSinVacaciones(festivos: Set<string>): PuenteLibre[] {
  const puentes: PuenteLibre[] = [];
  const cursor = new Date(2027, 0, 1);
  while (cursor.getFullYear() === 2027) {
    if (noLaborable(cursor, festivos)) {
      const inicio = new Date(cursor);
      let dias = 0;
      let hayFestivoEntreSemana = false;
      while (noLaborable(cursor, festivos) && cursor.getFullYear() <= 2027) {
        if (esFestivoEntreSemana(cursor, festivos)) hayFestivoEntreSemana = true;
        dias++;
        cursor.setDate(cursor.getDate() + 1);
      }
      if (dias >= 3 && hayFestivoEntreSemana) {
        const fin = new Date(cursor);
        fin.setDate(fin.getDate() - 1);
        puentes.push({ inicio: aIso(inicio), fin: aIso(fin), dias });
      }
    } else {
      cursor.setDate(cursor.getDate() + 1);
    }
  }
  return puentes;
}

/**
 * Un laborable entre dos bloques no laborables, si el resultado suma 4 días o más
 * y alguno de esos bloques trae un festivo entre semana.
 */
export function puentesConUnDia(festivos: Set<string>): PuenteDia[] {
  const puentes: PuenteDia[] = [];
  const cursor = new Date(2027, 0, 1);
  while (cursor.getFullYear() === 2027) {
    if (!noLaborable(cursor, festivos)) {
      const anterior = new Date(cursor);
      anterior.setDate(anterior.getDate() - 1);
      const siguiente = new Date(cursor);
      siguiente.setDate(siguiente.getDate() + 1);
      if (noLaborable(anterior, festivos) && noLaborable(siguiente, festivos)) {
        let dias = 0;
        let hayFestivoEntreSemana = false;
        const haciaAtras = new Date(anterior);
        while (noLaborable(haciaAtras, festivos)) {
          if (esFestivoEntreSemana(haciaAtras, festivos)) hayFestivoEntreSemana = true;
          dias++;
          haciaAtras.setDate(haciaAtras.getDate() - 1);
        }
        const haciaDelante = new Date(siguiente);
        while (noLaborable(haciaDelante, festivos)) {
          if (esFestivoEntreSemana(haciaDelante, festivos)) hayFestivoEntreSemana = true;
          dias++;
          haciaDelante.setDate(haciaDelante.getDate() + 1);
        }
        haciaAtras.setDate(haciaAtras.getDate() + 1);
        haciaDelante.setDate(haciaDelante.getDate() - 1);
        if (hayFestivoEntreSemana && dias + 1 >= 4) {
          puentes.push({
            fecha: aIso(cursor),
            inicio: aIso(haciaAtras),
            fin: aIso(haciaDelante),
            dias: dias + 1,
          });
        }
      }
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return puentes;
}

export function etiquetaRango(inicio: string, fin: string, dias: number): string {
  const a = parseFecha(inicio);
  const b = parseFecha(fin);
  const base = a.getMonth() === b.getMonth()
    ? `${a.getDate()}–${b.getDate()} de ${MES[a.getMonth()]}`
    : `${a.getDate()} de ${MES[a.getMonth()]}–${b.getDate()} de ${MES[b.getMonth()]}`;
  return dias > 3 ? `${base} (${dias} días)` : base;
}

export function etiquetaConDia(puente: PuenteDia): string {
  const fecha = parseFecha(puente.fecha);
  const dia = DN[fecha.getDay()];
  return `${dia} ${fecha.getDate()} de ${MES[fecha.getMonth()]} → ${etiquetaRango(puente.inicio, puente.fin, puente.dias)}`;
}

export function mejorPuente<T extends { inicio: string; dias: number }>(lista: T[]): T {
  if (lista.length === 0) throw new Error('No hay puentes');
  return lista.reduce((mejor, actual) => (actual.dias > mejor.dias ? actual : mejor));
}

export function calendarioDe(municipio: Municipio): CalendarioCiudad {
  const comunidad = festivosData.comunidades[municipio.ccaa as keyof typeof festivosData.comunidades];
  if (!comunidad) throw new Error(`Comunidad desconocida: ${municipio.ccaa}`);

  const nacionales = new Set(festivosData.nacionales.map((f) => f.fecha));
  const porFecha = new Map<string, { nombre: string; ambito: Ambito }>();
  for (const festivo of comunidad.festivos) {
    if (porFecha.has(festivo.fecha)) continue;
    porFecha.set(festivo.fecha, {
      nombre: festivo.nombre,
      ambito: nacionales.has(festivo.fecha) ? 'Nacional' : 'Autonómico',
    });
  }
  for (const local of municipio.locales) {
    porFecha.set(local.fecha, { nombre: nombreLocal(local.nombre), ambito: 'Local' });
  }

  const festivos: FestivoCiudad[] = [...porFecha.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([fecha, dato]) => ({
      fecha,
      dia: DN[parseFecha(fecha).getDay()],
      etiqueta: etiquetaDia(fecha),
      nombre: dato.nombre,
      ambito: dato.ambito,
    }));

  const fechas = new Set(festivos.map((f) => f.fecha));
  const laborablesPorMes: number[] = [];
  let laborables = 0;
  let finesDeSemana = 0;
  let entreSemana = 0;
  for (let mes = 0; mes < 12; mes++) {
    const ultimo = new Date(2027, mes + 1, 0).getDate();
    let delMes = 0;
    for (let dia = 1; dia <= ultimo; dia++) {
      const fecha = new Date(2027, mes, dia);
      const iso = aIso(fecha);
      if (esFinDeSemana(fecha)) finesDeSemana++;
      else if (fechas.has(iso)) entreSemana++;
      else {
        laborables++;
        delMes++;
      }
    }
    laborablesPorMes.push(delMes);
  }

  const base = calcularDias('2027-01-01', '2027-12-31', municipio.ccaa);
  let localesEntreSemana = 0;
  for (const local of municipio.locales) {
    const dia = parseFecha(local.fecha).getDay();
    const yaCuentan = base.festivosEnRango.some((f) => f.fecha === local.fecha);
    if (dia !== 0 && dia !== 6 && !yaCuentan) localesEntreSemana++;
  }
  if (laborables !== base.diasLaborables - localesEntreSemana) {
    throw new Error(
      `Laborables de ${municipio.id}: el recuento (${laborables}) no coincide con calcularDias (${base.diasLaborables} − ${localesEntreSemana})`,
    );
  }

  return {
    festivos,
    laborables,
    laborablesPorMes,
    entreSemana,
    enSabado: festivos.filter((f) => parseFecha(f.fecha).getDay() === 6),
    finesDeSemana,
    puentesSin: puentesSinVacaciones(fechas),
    puentesCon: puentesConUnDia(fechas),
  };
}

export function entradilla(municipio: Municipio, cal: CalendarioCiudad): string {
  const lugar = municipio.id === 'valencia'
    ? `${municipio.nombre} (el municipio de València)`
    : municipio.nombre;
  return `${lugar} tiene 14 festivos en 2027: los 12 ${deComunidad(municipio.ccaa)} y 2 fiestas locales, publicadas en el ${municipio.fuente.boletin} del ${fechaLarga(municipio.fuente.fecha)}. ${cal.entreSemana} caen entre semana. Aquí los tienes con su día de la semana, junto con los puentes y los ${cal.laborables} días laborables del año.`;
}

export function citaLocales(municipio: Municipio): string {
  const { fuente } = municipio;
  return `Fiestas locales: ${fuente.disposicion}, ${fuente.boletin} n.º ${fuente.numero}, de ${fechaLarga(fuente.fecha)}, ${fuente.pagina}.`;
}

function listaNatural(partes: string[]): string {
  if (partes.length === 0) return '';
  if (partes.length === 1) return partes[0];
  return `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}`;
}

export function preguntasGeneradas(municipio: Municipio, cal: CalendarioCiudad): Pregunta[] {
  const locales = cal.festivos.filter((f) => f.ambito === 'Local');
  const fechasLocales = listaNatural(
    locales.map((f) => `el ${f.dia} ${f.etiqueta} (${f.nombre})`),
  );
  const cita = `${municipio.fuente.boletin} n.º ${municipio.fuente.numero}, de ${fechaLarga(municipio.fuente.fecha)}`;
  const sabados = listaNatural(cal.enSabado.map((f) => `el ${f.etiqueta} (${f.nombre})`));

  return [
    {
      nombre: `¿Cuáles son las fiestas locales de ${municipio.nombre} en 2027?`,
      texto: `${fechasLocales.charAt(0).toUpperCase()}${fechasLocales.slice(1)}, publicadas en el ${cita}.`,
    },
    {
      nombre: `¿Cuántos días laborables tiene 2027 en ${municipio.nombre}?`,
      texto: `${municipio.nombre} tiene ${cal.laborables} días laborables en 2027.`,
    },
    {
      nombre: `¿Qué festivos de 2027 caen en sábado en ${municipio.nombre}?`,
      texto: cal.enSabado.length
        ? `${sabados.charAt(0).toUpperCase()}${sabados.slice(1)}.`
        : `En ${municipio.nombre} ningún festivo de 2027 cae en sábado.`,
    },
  ];
}
