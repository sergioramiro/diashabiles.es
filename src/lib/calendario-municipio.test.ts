import { describe, expect, it } from 'vitest';
import festivosData from '../data/festivos-2027.json';
import municipiosData from '../data/municipios-2027.json';
import { calcularDias } from './calculadora';
import {
  calendarioDe,
  entraEnPlantilla,
  entradilla,
  municipiosPublicados,
  preguntasGeneradas,
  type FestivoCiudad,
  type Municipio,
  type PuenteDia,
  type PuenteLibre,
} from './calendario-municipio';

const municipios = municipiosData as Municipio[];

function fechasDe(ccaa: string): Set<string> {
  const fechas = new Set(festivosData.nacionales.map((f) => f.fecha));
  const comunidad = festivosData.comunidades[ccaa as keyof typeof festivosData.comunidades];
  for (const festivo of comunidad.festivos) fechas.add(festivo.fecha);
  return fechas;
}

describe('municipios-2027.json', () => {
  it('exige dos locales, fechas de 2027 únicas y una comunidad conocida', () => {
    const ids = municipios.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).not.toContain('madrid');

    for (const municipio of municipios) {
      expect(municipio.locales).toHaveLength(2);
      expect(municipio.publicado).toBe(true);
      expect(municipio.fuente.url.startsWith(municipio.id === 'burgos' ? 'http://' : 'https://')).toBe(true);
      expect(festivosData.comunidades).toHaveProperty(municipio.ccaa);

      const fechas = municipio.locales.map((l) => l.fecha);
      expect(new Set(fechas).size).toBe(2);
      const ocupadas = fechasDe(municipio.ccaa);
      for (const fecha of fechas) {
        expect(fecha).toMatch(/^2027-\d{2}-\d{2}$/);
        const [y, m, d] = fecha.split('-').map(Number);
        const dt = new Date(y, m - 1, d);
        expect(dt.getFullYear()).toBe(2027);
        expect(dt.getMonth()).toBe(m - 1);
        expect(dt.getDate()).toBe(d);
        // Única coincidencia permitida: el 3 de diciembre, fiesta local de todo el ámbito de Navarra (Resolución 232/2026),
        // que el JSON de la comunidad ya recoge y que Pamplona cuenta como una de sus dos locales.
        expect(ocupadas.has(fecha)).toBe(municipio.ccaa === 'navarra' && fecha === '2027-12-03');
      }
    }
  });

  it('no genera la página de madrid aunque el dato llegara publicado', () => {
    expect(entraEnPlantilla({
      id: 'madrid',
      publicado: true,
      locales: [{ fecha: '2027-05-15', nombre: null }, { fecha: '2027-11-09', nombre: null }],
    })).toBe(false);
    expect(municipiosPublicados().map((m) => m.id)).toEqual([
      'valencia', 'zaragoza', 'vigo', 'sevilla', 'alicante', 'malaga',
      'toledo', 'bilbao', 'valladolid', 'albacete', 'granada', 'santander', 'salamanca', 'elche', 'burgos', 'guadalajara',
      'a-coruna', 'ciudad-real', 'santiago-de-compostela', 'castellon', 'gijon', 'oviedo', 'ourense', 'pontevedra',
      'lugo', 'ferrol', 'badajoz', 'logrono', 'segovia', 'palma', 'leon', 'vitoria',
      'almeria', 'pamplona', 'cordoba', 'cuenca', 'cartagena', 'huesca', 'santa-cruz-de-tenerife', 'cadiz',
    ]);
  });
});

const MESES: Record<string, number[]> = {
  valencia: [18, 20, 20, 21, 21, 22, 22, 22, 22, 20, 21, 21],
  zaragoza: [18, 20, 20, 21, 21, 22, 22, 21, 22, 20, 21, 21],
  vigo: [19, 20, 19, 22, 20, 22, 22, 21, 22, 20, 21, 21],
  sevilla: [19, 20, 20, 21, 20, 22, 22, 21, 22, 20, 21, 21],
  alicante: [19, 20, 20, 21, 21, 21, 22, 22, 22, 20, 21, 21],
  malaga: [19, 20, 20, 22, 21, 22, 22, 20, 21, 20, 21, 21],
  toledo: [19, 20, 19, 22, 19, 22, 22, 22, 22, 20, 21, 21],
  bilbao: [19, 20, 20, 22, 21, 22, 22, 21, 22, 19, 21, 21],
  valladolid: [19, 20, 21, 21, 20, 22, 22, 21, 21, 20, 21, 21],
  albacete: [19, 20, 21, 22, 19, 21, 22, 22, 21, 20, 21, 21],
  granada: [19, 20, 20, 22, 19, 22, 22, 21, 22, 20, 21, 21],
  santander: [19, 20, 21, 22, 20, 22, 21, 21, 21, 20, 21, 21],
  salamanca: [19, 20, 21, 21, 21, 22, 22, 21, 21, 20, 21, 21],
  elche: [19, 20, 20, 21, 21, 22, 22, 22, 22, 20, 21, 20],
  burgos: [19, 20, 21, 21, 21, 20, 22, 21, 22, 20, 21, 21],
  guadalajara: [19, 20, 21, 22, 19, 22, 22, 22, 20, 20, 21, 21],
  'a-coruna': [19, 19, 20, 22, 20, 21, 22, 22, 22, 20, 21, 21],
  'ciudad-real': [19, 20, 21, 22, 18, 22, 22, 22, 22, 20, 21, 21],
  'santiago-de-compostela': [19, 20, 20, 22, 19, 22, 22, 21, 22, 20, 21, 21],
  castellon: [19, 20, 19, 22, 21, 21, 22, 22, 22, 20, 21, 21],
  gijon: [19, 19, 21, 22, 21, 21, 22, 21, 21, 20, 21, 21],
  oviedo: [19, 20, 21, 22, 20, 22, 22, 21, 20, 20, 21, 21],
  ourense: [19, 19, 20, 22, 20, 22, 22, 22, 22, 20, 20, 21],
  pontevedra: [19, 19, 19, 22, 20, 22, 22, 22, 22, 20, 21, 21],
  lugo: [19, 19, 20, 22, 20, 22, 22, 22, 22, 19, 21, 21],
  ferrol: [18, 20, 19, 22, 20, 22, 22, 22, 22, 20, 21, 21],
  badajoz: [19, 19, 21, 22, 21, 21, 22, 22, 21, 19, 21, 21],
  logrono: [19, 20, 20, 22, 21, 20, 22, 22, 21, 20, 21, 21],
  segovia: [19, 20, 21, 21, 21, 21, 22, 21, 22, 19, 21, 21],
  palma: [18, 20, 19, 22, 21, 21, 22, 22, 22, 20, 21, 21],
  leon: [19, 20, 21, 21, 21, 21, 22, 21, 22, 19, 21, 21],
  vitoria: [19, 20, 20, 21, 21, 22, 22, 21, 22, 19, 21, 21],
  almeria: [19, 20, 20, 22, 21, 21, 22, 21, 22, 20, 21, 21],
  pamplona: [19, 20, 19, 22, 21, 22, 22, 22, 22, 20, 20, 20],
  cordoba: [19, 20, 20, 22, 21, 22, 22, 21, 21, 19, 21, 21],
  cuenca: [19, 20, 21, 22, 19, 21, 22, 22, 21, 20, 21, 21],
  cartagena: [18, 20, 20, 22, 21, 21, 22, 22, 21, 20, 21, 21],
  huesca: [18, 20, 21, 21, 21, 22, 22, 20, 22, 20, 21, 21],
  'santa-cruz-de-tenerife': [19, 19, 21, 22, 20, 22, 22, 21, 22, 20, 21, 21],
  cadiz: [19, 19, 20, 22, 21, 22, 22, 21, 22, 19, 21, 21],
};

const LABORABLES: Record<string, number> = {
  valencia: 250,
  zaragoza: 249,
  vigo: 249,
  sevilla: 249,
  alicante: 250,
  malaga: 249,
  toledo: 249,
  bilbao: 250,
  valladolid: 249,
  albacete: 249,
  granada: 249,
  santander: 249,
  salamanca: 250,
  elche: 250,
  burgos: 249,
  guadalajara: 249,
  'a-coruna': 249,
  'ciudad-real': 250,
  'santiago-de-compostela': 249,
  castellon: 250,
  gijon: 249,
  oviedo: 249,
  ourense: 249,
  pontevedra: 249,
  lugo: 249,
  ferrol: 249,
  badajoz: 249,
  logrono: 249,
  segovia: 249,
  palma: 249,
  leon: 249,
  vitoria: 249,
  almeria: 250,
  pamplona: 249,
  cordoba: 249,
  cuenca: 249,
  cartagena: 249,
  huesca: 249,
  'santa-cruz-de-tenerife': 250,
  cadiz: 249,
};

/** inicio/fin/días de los puentes sin vacaciones del punto 6. */
const SIN: Record<string, string[]> = {
  valencia: ['2027-01-01/2027-01-03/3', '2027-01-22/2027-01-24/3', '2027-03-19/2027-03-21/3', '2027-03-26/2027-03-29/4', '2027-04-03/2027-04-05/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  zaragoza: ['2027-01-01/2027-01-03/3', '2027-01-29/2027-01-31/3', '2027-03-05/2027-03-07/3', '2027-03-25/2027-03-28/4', '2027-04-23/2027-04-25/3', '2027-08-14/2027-08-16/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  vigo: ['2027-01-01/2027-01-03/3', '2027-03-19/2027-03-21/3', '2027-03-25/2027-03-29/5', '2027-05-15/2027-05-17/3', '2027-08-14/2027-08-16/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  sevilla: ['2027-01-01/2027-01-03/3', '2027-02-27/2027-03-01/3', '2027-03-25/2027-03-28/4', '2027-08-14/2027-08-16/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  alicante: ['2027-01-01/2027-01-03/3', '2027-03-19/2027-03-21/3', '2027-03-26/2027-03-29/4', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  malaga: ['2027-01-01/2027-01-03/3', '2027-02-27/2027-03-01/3', '2027-03-25/2027-03-28/4', '2027-08-14/2027-08-16/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  toledo: ['2027-01-01/2027-01-03/3', '2027-03-19/2027-03-21/3', '2027-03-25/2027-03-29/5', '2027-05-29/2027-05-31/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  bilbao: ['2027-01-01/2027-01-03/3', '2027-03-25/2027-03-29/5', '2027-08-27/2027-08-29/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  valladolid: ['2027-01-01/2027-01-03/3', '2027-03-25/2027-03-28/4', '2027-04-23/2027-04-25/3', '2027-08-14/2027-08-16/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  albacete: ['2027-01-01/2027-01-03/3', '2027-03-25/2027-03-28/4', '2027-05-29/2027-05-31/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  granada: ['2027-01-01/2027-01-03/3', '2027-02-27/2027-03-01/3', '2027-03-25/2027-03-28/4', '2027-05-01/2027-05-03/3', '2027-08-14/2027-08-16/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  santander: ['2027-01-01/2027-01-03/3', '2027-03-25/2027-03-28/4', '2027-05-15/2027-05-17/3', '2027-08-28/2027-08-30/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  salamanca: ['2027-01-01/2027-01-03/3', '2027-03-25/2027-03-28/4', '2027-04-23/2027-04-25/3', '2027-08-14/2027-08-16/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  elche: ['2027-01-01/2027-01-03/3', '2027-03-19/2027-03-21/3', '2027-03-26/2027-03-29/4', '2027-04-03/2027-04-05/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  burgos: ['2027-01-01/2027-01-03/3', '2027-03-25/2027-03-28/4', '2027-04-23/2027-04-25/3', '2027-06-04/2027-06-06/3', '2027-08-14/2027-08-16/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  guadalajara: ['2027-01-01/2027-01-03/3', '2027-03-25/2027-03-28/4', '2027-05-29/2027-05-31/3', '2027-09-17/2027-09-19/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  'a-coruna': ['2027-01-01/2027-01-03/3', '2027-03-19/2027-03-21/3', '2027-03-25/2027-03-28/4', '2027-05-15/2027-05-17/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  'ciudad-real': ['2027-01-01/2027-01-03/3', '2027-03-25/2027-03-28/4', '2027-05-15/2027-05-17/3', '2027-05-29/2027-05-31/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  'santiago-de-compostela': ['2027-01-01/2027-01-03/3', '2027-03-19/2027-03-21/3', '2027-03-25/2027-03-28/4', '2027-05-15/2027-05-17/3', '2027-08-14/2027-08-16/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  castellon: ['2027-01-01/2027-01-03/3', '2027-02-27/2027-03-01/3', '2027-03-19/2027-03-21/3', '2027-03-26/2027-03-29/4', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  gijon: ['2027-01-01/2027-01-03/3', '2027-03-25/2027-03-28/4', '2027-08-14/2027-08-16/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  oviedo: ['2027-01-01/2027-01-03/3', '2027-03-25/2027-03-28/4', '2027-08-14/2027-08-16/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  ourense: ['2027-01-01/2027-01-03/3', '2027-03-19/2027-03-21/3', '2027-03-25/2027-03-28/4', '2027-05-15/2027-05-17/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  pontevedra: ['2027-01-01/2027-01-03/3', '2027-03-19/2027-03-21/3', '2027-03-25/2027-03-29/5', '2027-05-15/2027-05-17/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  lugo: ['2027-01-01/2027-01-03/3', '2027-03-19/2027-03-21/3', '2027-03-25/2027-03-28/4', '2027-05-15/2027-05-17/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  ferrol: ['2027-01-01/2027-01-03/3', '2027-03-19/2027-03-21/3', '2027-03-25/2027-03-29/5', '2027-05-15/2027-05-17/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  badajoz: ['2027-01-01/2027-01-03/3', '2027-03-25/2027-03-28/4', '2027-10-09/2027-10-12/4', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  logrono: ['2027-01-01/2027-01-03/3', '2027-03-25/2027-03-29/5', '2027-06-11/2027-06-13/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  segovia: ['2027-01-01/2027-01-03/3', '2027-03-25/2027-03-28/4', '2027-04-23/2027-04-25/3', '2027-08-14/2027-08-16/3', '2027-10-23/2027-10-25/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  palma: ['2027-01-01/2027-01-03/3', '2027-02-27/2027-03-01/3', '2027-03-25/2027-03-29/5', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  leon: ['2027-01-01/2027-01-03/3', '2027-03-25/2027-03-28/4', '2027-04-23/2027-04-25/3', '2027-08-14/2027-08-16/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  vitoria: ['2027-01-01/2027-01-03/3', '2027-03-25/2027-03-29/5', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  almeria: ['2027-01-01/2027-01-03/3', '2027-02-27/2027-03-01/3', '2027-03-25/2027-03-28/4', '2027-08-14/2027-08-16/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  pamplona: ['2027-01-01/2027-01-03/3', '2027-03-19/2027-03-21/3', '2027-03-25/2027-03-29/5', '2027-10-30/2027-11-01/3', '2027-11-27/2027-11-29/3', '2027-12-03/2027-12-06/4'],
  cordoba: ['2027-01-01/2027-01-03/3', '2027-02-27/2027-03-01/3', '2027-03-25/2027-03-28/4', '2027-08-14/2027-08-16/3', '2027-10-23/2027-10-25/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  cuenca: ['2027-01-01/2027-01-03/3', '2027-03-25/2027-03-28/4', '2027-05-29/2027-06-01/4', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  cartagena: ['2027-01-01/2027-01-03/3', '2027-03-19/2027-03-21/3', '2027-03-25/2027-03-28/4', '2027-09-24/2027-09-26/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  huesca: ['2027-01-01/2027-01-03/3', '2027-01-22/2027-01-24/3', '2027-03-25/2027-03-28/4', '2027-04-23/2027-04-25/3', '2027-08-14/2027-08-16/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  'santa-cruz-de-tenerife': ['2027-01-01/2027-01-03/3', '2027-03-25/2027-03-28/4', '2027-05-01/2027-05-03/3', '2027-08-14/2027-08-16/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  cadiz: ['2027-01-01/2027-01-03/3', '2027-02-06/2027-02-08/3', '2027-02-27/2027-03-01/3', '2027-03-25/2027-03-28/4', '2027-08-14/2027-08-16/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
};

/** día que se coge/inicio/fin/días. */
const CON: Record<string, string[]> = {
  valencia: ['2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  zaragoza: ['2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  vigo: ['2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  sevilla: ['2027-05-28/2027-05-27/2027-05-30/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  alicante: ['2027-04-09/2027-04-08/2027-04-11/4', '2027-06-25/2027-06-24/2027-06-27/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  malaga: ['2027-08-20/2027-08-19/2027-08-22/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  toledo: ['2027-05-28/2027-05-27/2027-05-31/5', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  bilbao: ['2027-10-08/2027-10-07/2027-10-10/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  valladolid: ['2027-05-14/2027-05-13/2027-05-16/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  albacete: ['2027-05-28/2027-05-27/2027-05-31/5', '2027-06-25/2027-06-24/2027-06-27/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  granada: ['2027-05-28/2027-05-27/2027-05-30/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  santander: ['2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  salamanca: ['2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  elche: ['2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  burgos: ['2027-06-28/2027-06-26/2027-06-29/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  guadalajara: ['2027-05-28/2027-05-27/2027-05-31/5', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  'a-coruna': ['2027-02-08/2027-02-06/2027-02-09/4', '2027-06-25/2027-06-24/2027-06-27/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  'ciudad-real': ['2027-05-28/2027-05-27/2027-05-31/5', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  'santiago-de-compostela': ['2027-05-07/2027-05-06/2027-05-09/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  castellon: ['2027-06-28/2027-06-26/2027-06-29/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  gijon: ['2027-02-08/2027-02-06/2027-02-09/4', '2027-06-28/2027-06-26/2027-06-29/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  oviedo: ['2027-05-17/2027-05-15/2027-05-18/4', '2027-09-20/2027-09-18/2027-09-21/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  ourense: ['2027-02-08/2027-02-06/2027-02-09/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-11-12/2027-11-11/2027-11-14/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  pontevedra: ['2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  lugo: ['2027-02-08/2027-02-06/2027-02-09/4', '2027-10-04/2027-10-02/2027-10-05/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  ferrol: ['2027-01-08/2027-01-06/2027-01-10/5', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  badajoz: ['2027-02-08/2027-02-06/2027-02-09/4', '2027-06-25/2027-06-24/2027-06-27/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  logrono: ['2027-06-10/2027-06-09/2027-06-13/5', '2027-09-20/2027-09-18/2027-09-21/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  segovia: ['2027-06-28/2027-06-26/2027-06-29/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  palma: ['2027-06-25/2027-06-24/2027-06-27/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  leon: ['2027-06-25/2027-06-24/2027-06-27/4', '2027-10-04/2027-10-02/2027-10-05/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  vitoria: ['2027-08-06/2027-08-05/2027-08-08/4', '2027-10-08/2027-10-07/2027-10-10/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  almeria: ['2027-06-25/2027-06-24/2027-06-27/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  pamplona: ['2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-03/2027-12-08/6'],
  cordoba: ['2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  cuenca: ['2027-05-28/2027-05-27/2027-06-01/6', '2027-09-20/2027-09-18/2027-09-21/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  cartagena: ['2027-01-08/2027-01-06/2027-01-10/5', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  huesca: ['2027-08-09/2027-08-07/2027-08-10/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  'santa-cruz-de-tenerife': ['2027-02-22/2027-02-20/2027-02-23/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  cadiz: ['2027-10-08/2027-10-07/2027-10-10/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
};

function claveLibre(p: PuenteLibre): string {
  return `${p.inicio}/${p.fin}/${p.dias}`;
}
function claveDia(p: PuenteDia): string {
  return `${p.fecha}/${p.inicio}/${p.fin}/${p.dias}`;
}

type Fila = [string, string, FestivoCiudad['ambito']];
const TABLA: Record<string, Fila[]> = {
  valencia: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-01-22', 'San Vicente Mártir, patrón de la ciudad de València', 'Local'],
    ['2027-03-19', 'San José', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-03-29', 'Lunes de Pascua', 'Autonómico'],
    ['2027-04-05', 'San Vicente Ferrer, patrón de la Comunidad Valenciana', 'Local'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-10-09', 'Día de la Comunitat Valenciana', 'Autonómico'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  zaragoza: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-01-29', 'San Valero', 'Local'],
    ['2027-03-05', 'Cincomarzada', 'Local'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-04-23', 'San Jorge / Día de Aragón', 'Autonómico'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-08-16', 'Asunción de la Virgen', 'Autonómico'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  vigo: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-19', 'San José', 'Autonómico'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-03-29', 'Fiesta local', 'Local'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-05-17', 'Día das Letras Galegas', 'Autonómico'],
    ['2027-08-16', 'Fiesta local', 'Local'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  sevilla: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-01', 'Día de Andalucía', 'Autonómico'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-04-14', 'Feria de Abril', 'Local'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-05-27', 'Corpus Christi', 'Local'],
    ['2027-08-16', 'Asunción de la Virgen', 'Autonómico'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  alicante: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-19', 'San José', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-03-29', 'Lunes de Pascua', 'Autonómico'],
    ['2027-04-08', 'Festividad de Santa Faz', 'Local'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-06-24', 'Sant Joan, Fogueres de Sant Joan, fiestas oficiales de la ciudad', 'Local'],
    ['2027-10-09', 'Día de la Comunitat Valenciana', 'Autonómico'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  malaga: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-01', 'Día de Andalucía', 'Autonómico'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-08-16', 'Asunción de la Virgen', 'Autonómico'],
    ['2027-08-19', 'Incorporación de Málaga a la corona de Castilla', 'Local'],
    ['2027-09-08', 'Día de Nuestra Señora de la Victoria', 'Local'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  toledo: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-19', 'Fiesta local', 'Local'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-03-29', 'Fiesta local', 'Local'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-05-27', 'Corpus Christi', 'Autonómico'],
    ['2027-05-31', 'Día de Castilla-La Mancha', 'Autonómico'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  bilbao: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-03-29', 'Lunes de Pascua', 'Autonómico'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-07-31', 'San Ignacio de Loyola', 'Local'],
    ['2027-08-27', 'Viernes de la Semana Grande', 'Local'],
    ['2027-10-07', 'Aniversario del primer Gobierno de Euskadi', 'Autonómico'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  valladolid: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-04-23', 'Fiesta de la Comunidad Autónoma', 'Autonómico'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-05-13', 'Fiesta local', 'Local'],
    ['2027-08-16', 'Asunción de la Virgen', 'Autonómico'],
    ['2027-09-08', 'Fiesta local', 'Local'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  albacete: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-05-27', 'Corpus Christi', 'Autonómico'],
    ['2027-05-31', 'Día de Castilla-La Mancha', 'Autonómico'],
    ['2027-06-24', 'Fiesta local', 'Local'],
    ['2027-09-08', 'Fiesta local', 'Local'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  granada: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-01', 'Día de Andalucía', 'Autonómico'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-05-03', 'Fiesta local', 'Local'],
    ['2027-05-27', 'Fiesta local', 'Local'],
    ['2027-08-16', 'Asunción de la Virgen', 'Autonómico'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  santander: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-05-17', 'Virgen del Mar', 'Local'],
    ['2027-07-28', 'Día de las Instituciones de Cantabria', 'Autonómico'],
    ['2027-08-30', 'Santos Mártires Emeterio y Celedonio', 'Local'],
    ['2027-09-15', 'La Bien Aparecida', 'Autonómico'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  salamanca: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-04-23', 'Fiesta de la Comunidad Autónoma', 'Autonómico'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-06-12', 'Fiesta local', 'Local'],
    ['2027-08-16', 'Asunción de la Virgen', 'Autonómico'],
    ['2027-09-08', 'Fiesta local', 'Local'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  elche: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-19', 'San José', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-03-29', 'Lunes de Pascua', 'Autonómico'],
    ['2027-04-05', 'Festividad de San Vicente Ferrer', 'Local'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-10-09', 'Día de la Comunitat Valenciana', 'Autonómico'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
    ['2027-12-29', 'Festividad de la Venida de la Virgen', 'Local'],
  ],
  burgos: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-04-23', 'Fiesta de la Comunidad Autónoma', 'Autonómico'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-06-04', 'Curpillos', 'Local'],
    ['2027-06-29', 'San Pedro y San Pablo', 'Local'],
    ['2027-08-16', 'Asunción de la Virgen', 'Autonómico'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  guadalajara: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-05-27', 'Corpus Christi', 'Autonómico'],
    ['2027-05-31', 'Día de Castilla-La Mancha', 'Autonómico'],
    ['2027-09-08', 'Fiesta local', 'Local'],
    ['2027-09-17', 'Fiesta local', 'Local'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  'a-coruna': [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-02-09', 'Martes de Carnaval', 'Local'],
    ['2027-03-19', 'San José', 'Autonómico'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-05-17', 'Día das Letras Galegas', 'Autonómico'],
    ['2027-06-24', 'Festividad de San Juan', 'Local'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  'ciudad-real': [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-05-17', 'Fiesta local', 'Local'],
    ['2027-05-27', 'Corpus Christi', 'Autonómico'],
    ['2027-05-31', 'Día de Castilla-La Mancha', 'Autonómico'],
    ['2027-07-31', 'Fiesta local', 'Local'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  'santiago-de-compostela': [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-19', 'San José', 'Autonómico'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-05-06', 'Día de la Ascensión', 'Local'],
    ['2027-05-17', 'Día das Letras Galegas', 'Autonómico'],
    ['2027-08-16', 'San Roque', 'Local'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  castellon: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-01', 'Lunes de la Magdalena', 'Local'],
    ['2027-03-19', 'San José', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-03-29', 'Lunes de Pascua', 'Autonómico'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-06-29', 'Festividad de San Pedro', 'Local'],
    ['2027-10-09', 'Día de la Comunitat Valenciana', 'Autonómico'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  gijon: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-02-09', 'Carnaval/Antroxu', 'Local'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-06-29', 'San Pedro', 'Local'],
    ['2027-08-16', 'Asunción de la Virgen (traslado)', 'Autonómico'],
    ['2027-09-08', 'Día de Asturias', 'Autonómico'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  oviedo: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-05-18', 'Martes de Campo', 'Local'],
    ['2027-08-16', 'Asunción de la Virgen (traslado)', 'Autonómico'],
    ['2027-09-08', 'Día de Asturias', 'Autonómico'],
    ['2027-09-21', 'San Mateo', 'Local'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  ourense: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-02-09', 'Martes de Carnaval', 'Local'],
    ['2027-03-19', 'San José', 'Autonómico'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-05-17', 'Día das Letras Galegas', 'Autonómico'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-11-11', 'San Martín', 'Local'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  pontevedra: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-02-10', 'Miércoles de Ceniza', 'Local'],
    ['2027-03-19', 'San José', 'Autonómico'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-03-29', 'San Cibrán', 'Local'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-05-17', 'Día das Letras Galegas', 'Autonómico'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  lugo: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-02-09', 'Martes de Carnaval', 'Local'],
    ['2027-03-19', 'San José', 'Autonómico'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-05-17', 'Día das Letras Galegas', 'Autonómico'],
    ['2027-10-05', 'San Froilán', 'Local'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  ferrol: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-01-07', 'San Xiao', 'Local'],
    ['2027-03-19', 'San José', 'Autonómico'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-03-29', 'Nuestra Señora de Chamorro', 'Local'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-05-17', 'Día das Letras Galegas', 'Autonómico'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  badajoz: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-02-09', 'Fiesta local', 'Local'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-06-24', 'Fiesta local', 'Local'],
    ['2027-09-08', 'Día de Extremadura', 'Autonómico'],
    ['2027-10-11', 'Asunción de la Virgen (traslado)', 'Autonómico'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  logrono: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-03-29', 'Lunes de Pascua', 'Autonómico'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-06-09', 'Día de La Rioja', 'Autonómico'],
    ['2027-06-11', 'San Bernabé', 'Local'],
    ['2027-09-21', 'San Mateo', 'Local'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  segovia: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-04-23', 'Fiesta de la Comunidad Autónoma', 'Autonómico'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-06-29', 'San Pedro', 'Local'],
    ['2027-08-16', 'Asunción de la Virgen', 'Autonómico'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-10-25', 'San Frutos', 'Local'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  palma: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-01-20', 'San Sebastián', 'Local'],
    ['2027-03-01', 'Día de les Illes Balears', 'Autonómico'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-03-29', 'Lunes de Pascua', 'Autonómico'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-06-24', 'San Juan', 'Local'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  leon: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-04-23', 'Fiesta de la Comunidad Autónoma', 'Autonómico'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-06-24', 'San Juan', 'Local'],
    ['2027-08-16', 'Asunción de la Virgen', 'Autonómico'],
    ['2027-10-05', 'San Froilán', 'Local'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  vitoria: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-03-29', 'Lunes de Pascua', 'Autonómico'],
    ['2027-04-28', 'San Prudencio', 'Local'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-08-05', 'Virgen Blanca', 'Local'],
    ['2027-10-07', 'Aniversario del primer Gobierno de Euskadi', 'Autonómico'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  almeria: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-01', 'Día de Andalucía', 'Autonómico'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-06-24', 'Fiesta local', 'Local'],
    ['2027-08-16', 'Asunción de la Virgen', 'Autonómico'],
    ['2027-08-28', 'Fiesta local', 'Local'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  pamplona: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-19', 'San José', 'Autonómico'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-03-29', 'Lunes de Pascua', 'Autonómico'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-11-29', 'Fiesta local', 'Local'],
    ['2027-12-03', 'San Francisco Javier', 'Local'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  cordoba: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-01', 'Día de Andalucía', 'Autonómico'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-08-16', 'Asunción de la Virgen', 'Autonómico'],
    ['2027-09-08', 'Fiesta local', 'Local'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-10-25', 'Fiesta local', 'Local'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  cuenca: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-05-27', 'Corpus Christi', 'Autonómico'],
    ['2027-05-31', 'Día de Castilla-La Mancha', 'Autonómico'],
    ['2027-06-01', 'Fiesta local', 'Local'],
    ['2027-09-21', 'Fiesta local', 'Local'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  cartagena: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-01-07', 'Fiesta local', 'Local'],
    ['2027-03-19', 'San José', 'Autonómico'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-06-09', 'Día de la Región de Murcia', 'Autonómico'],
    ['2027-09-24', 'Fiesta local', 'Local'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  huesca: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-01-22', 'San Vicente', 'Local'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-04-23', 'San Jorge / Día de Aragón', 'Autonómico'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-08-10', 'San Lorenzo', 'Local'],
    ['2027-08-16', 'Asunción de la Virgen', 'Autonómico'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  'santa-cruz-de-tenerife': [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-02-23', 'Martes de Carnaval', 'Local'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-05-03', 'Día de la Cruz', 'Local'],
    ['2027-05-30', 'Día de Canarias', 'Autonómico'],
    ['2027-08-16', 'Asunción de la Virgen', 'Autonómico'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
  cadiz: [
    ['2027-01-01', 'Año Nuevo', 'Nacional'],
    ['2027-01-06', 'Epifanía del Señor', 'Nacional'],
    ['2027-02-08', 'Fiesta local', 'Local'],
    ['2027-03-01', 'Día de Andalucía', 'Autonómico'],
    ['2027-03-25', 'Jueves Santo', 'Autonómico'],
    ['2027-03-26', 'Viernes Santo', 'Nacional'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-08-16', 'Asunción de la Virgen', 'Autonómico'],
    ['2027-10-07', 'Fiesta local', 'Local'],
    ['2027-10-12', 'Fiesta Nacional de España', 'Nacional'],
    ['2027-11-01', 'Día de Todos los Santos', 'Nacional'],
    ['2027-12-06', 'Día de la Constitución', 'Nacional'],
    ['2027-12-08', 'Inmaculada Concepción', 'Nacional'],
    ['2027-12-25', 'Natividad del Señor', 'Nacional'],
  ],
};

describe('calendario de cada ciudad', () => {
  for (const municipio of municipios) {
    const cal = calendarioDe(municipio);

    it(`${municipio.nombre}: 14 festivos, ${LABORABLES[municipio.id]} laborables y los 12 meses`, () => {
      expect(cal.festivos).toHaveLength(14);
      expect(cal.festivos.map((f) => [f.fecha, f.nombre, f.ambito])).toEqual(TABLA[municipio.id]);
      expect(cal.laborables).toBe(LABORABLES[municipio.id]);
      expect(cal.laborablesPorMes).toEqual(MESES[municipio.id]);
      expect(cal.laborablesPorMes.reduce((a, b) => a + b, 0)).toBe(cal.laborables);
    });

    it(`${municipio.nombre}: laborables + fines de semana + festivos entre semana = 365`, () => {
      expect(cal.laborables + cal.finesDeSemana + cal.entreSemana).toBe(365);
      expect(cal.laborables).toBe(calcularDias('2027-01-01', '2027-12-31', municipio.ccaa).diasLaborables
        - municipio.locales.filter((l) => {
          const dia = new Date(`${l.fecha}T00:00:00`).getDay();
          return dia !== 0 && dia !== 6 && !fechasDe(municipio.ccaa).has(l.fecha);
        }).length);
    });

    it(`${municipio.nombre}: los puentes son los del punto 6`, () => {
      expect(cal.puentesSin.map(claveLibre)).toEqual(SIN[municipio.id]);
      expect(cal.puentesCon.map(claveDia)).toEqual(CON[municipio.id]);
    });
  }

  it('dice Fiesta local cuando el boletín no da nombre, y distingue el municipio de València', () => {
    const vigo = municipios.find((m) => m.id === 'vigo')!;
    const calVigo = calendarioDe(vigo);
    expect(calVigo.festivos.filter((f) => f.ambito === 'Local').map((f) => f.nombre)).toEqual(['Fiesta local', 'Fiesta local']);
    expect(preguntasGeneradas(vigo, calVigo)[0].texto).toContain('Fiesta local');
    expect(preguntasGeneradas(vigo, calVigo)[0].texto).not.toContain('el boletín solo da la fecha');

    const valencia = municipios.find((m) => m.id === 'valencia')!;
    const texto = entradilla(valencia, calendarioDe(valencia));
    expect(texto).toContain('el municipio de València');
    expect(texto).toContain('los 12 de la Comunitat Valenciana');
    expect(texto).toContain('250 días laborables');
  });

  it('usa la preposición correcta en la entradilla de Palma y de Vitoria-Gasteiz', () => {
    const palma = municipios.find((m) => m.id === 'palma')!;
    expect(entradilla(palma, calendarioDe(palma))).toContain('los 12 de las Illes Balears');
    const vitoria = municipios.find((m) => m.id === 'vitoria')!;
    expect(entradilla(vitoria, calendarioDe(vitoria))).toContain('los 12 del País Vasco');
  });

  it('usa la preposición correcta en la entradilla de Cartagena y de Pamplona', () => {
    const cartagena = municipios.find((m) => m.id === 'cartagena')!;
    expect(entradilla(cartagena, calendarioDe(cartagena))).toContain('los 12 de la Región de Murcia');
    const pamplona = municipios.find((m) => m.id === 'pamplona')!;
    expect(entradilla(pamplona, calendarioDe(pamplona))).toContain('los 12 de la Comunidad Foral de Navarra');
  });

  it('cuenta una sola vez el 3 de diciembre de Pamplona y el domingo 30 de mayo de Canarias', () => {
    const pamplona = municipios.find((m) => m.id === 'pamplona')!;
    const cal = calendarioDe(pamplona);
    expect(cal.festivos.filter((f) => f.fecha === '2027-12-03')).toHaveLength(1);
    expect(cal.festivos).toHaveLength(14);
    const tenerife = municipios.find((m) => m.id === 'santa-cruz-de-tenerife')!;
    const calTf = calendarioDe(tenerife);
    expect(calTf.festivos).toHaveLength(14);
    expect(calTf.festivos.find((f) => f.fecha === '2027-05-30')?.dia).toBe('domingo');
    expect(calTf.entreSemana).toBe(11);
  });

  it('acepta el nombre oficial en Sevilla y Málaga, y deja Vigo sin nombre', () => {
    const porId = Object.fromEntries(municipios.map((m) => [m.id, m]));

    expect(porId.vigo.locales.map((l) => l.nombre)).toEqual([null, null]);
    expect(porId.vigo.acuerdo_municipal).toBe(
      'https://sede.vigo.org/expedientes/taboleiro/getarchivo_finpub.jsp?id=4023',
    );

    expect(porId.sevilla.locales).toEqual([
      { fecha: '2027-04-14', nombre: 'Feria de Abril' },
      { fecha: '2027-05-27', nombre: 'Corpus Christi' },
    ]);
    expect(porId.sevilla.acuerdo_municipal).toBe(
      'https://www.sevilla.org/ayuntamiento/el-ayuntamiento/pleno-municipal/actas-plenos/2026/10o-acta-pleno-2026-06-18-pl-report.pdf',
    );

    expect(porId.malaga.locales).toEqual([
      { fecha: '2027-08-19', nombre: 'Incorporación de Málaga a la corona de Castilla' },
      { fecha: '2027-09-08', nombre: 'Día de Nuestra Señora de la Victoria' },
    ]);
    expect(porId.malaga.acuerdo_municipal).toBe('https://www.malaga.eu/la-ciudad/dias-festivos/');
    expect(porId.malaga.comunicado_pleno).toBe(
      'https://www.malaga.eu/visorcontenido/ANUDocumentDisplayer/179458/COMUNICADO.pdf',
    );

    expect(porId.valencia.fuente.url).toBe(
      'https://bop.dival.es/bop/xhtml/portal.xhtml?registro=2026%2F14547',
    );
    expect(porId.valencia.fuente.url_pdf).toBe(
      'https://bop.dival.es/bop/downloads?anuncioNumReg=2026%2F14547&lang=es',
    );
    expect(porId.valencia.fuente.url_pdf_gva).toBe(
      'https://sede.gva.es/descarregues/2026/11/165775-BOP_VALENCIA_COMPLETO.pdf',
    );

    expect(porId.alicante.fuente.url).toBe(
      'https://www.dip-alicante.es/bop2/pdftotal/2026/11/24_224/2026_008970.pdf',
    );
    expect(porId.alicante.fuente.url_pdf).toBe(porId.alicante.fuente.url);
    expect(porId.alicante.fuente.url_pdf_gva).toBe(
      'https://habitatge.gva.es/documents/21189/417703197/BOP+ALICANTE+COMPLETO.pdf/02a2870a-8d5c-8ef6-5402-fc17b9d4c52c',
    );
    expect(porId.alicante.fuente).not.toHaveProperty('url_original');
  });
});
