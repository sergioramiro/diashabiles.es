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
      expect(municipio.fuente.url.startsWith('https://')).toBe(true);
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
        expect(ocupadas.has(fecha)).toBe(false);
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
};

const LABORABLES: Record<string, number> = {
  valencia: 250,
  zaragoza: 249,
  vigo: 249,
  sevilla: 249,
  alicante: 250,
  malaga: 249,
};

/** inicio/fin/días de los puentes sin vacaciones del punto 6. */
const SIN: Record<string, string[]> = {
  valencia: ['2027-01-01/2027-01-03/3', '2027-01-22/2027-01-24/3', '2027-03-19/2027-03-21/3', '2027-03-26/2027-03-29/4', '2027-04-03/2027-04-05/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  zaragoza: ['2027-01-01/2027-01-03/3', '2027-01-29/2027-01-31/3', '2027-03-05/2027-03-07/3', '2027-03-25/2027-03-28/4', '2027-04-23/2027-04-25/3', '2027-08-14/2027-08-16/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  vigo: ['2027-01-01/2027-01-03/3', '2027-03-19/2027-03-21/3', '2027-03-25/2027-03-29/5', '2027-05-15/2027-05-17/3', '2027-08-14/2027-08-16/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  sevilla: ['2027-01-01/2027-01-03/3', '2027-02-27/2027-03-01/3', '2027-03-25/2027-03-28/4', '2027-08-14/2027-08-16/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  alicante: ['2027-01-01/2027-01-03/3', '2027-03-19/2027-03-21/3', '2027-03-26/2027-03-29/4', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
  malaga: ['2027-01-01/2027-01-03/3', '2027-02-27/2027-03-01/3', '2027-03-25/2027-03-28/4', '2027-08-14/2027-08-16/3', '2027-10-30/2027-11-01/3', '2027-12-04/2027-12-06/3'],
};

/** día que se coge/inicio/fin/días. */
const CON: Record<string, string[]> = {
  valencia: ['2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  zaragoza: ['2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  vigo: ['2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  sevilla: ['2027-05-28/2027-05-27/2027-05-30/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  alicante: ['2027-04-09/2027-04-08/2027-04-11/4', '2027-06-25/2027-06-24/2027-06-27/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
  malaga: ['2027-08-20/2027-08-19/2027-08-22/4', '2027-10-11/2027-10-09/2027-10-12/4', '2027-12-07/2027-12-04/2027-12-08/5'],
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
    ['2027-04-14', 'Fiesta local', 'Local'],
    ['2027-05-01', 'Fiesta del Trabajo', 'Nacional'],
    ['2027-05-27', 'Fiesta local', 'Local'],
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
    ['2027-08-19', 'Fiesta local', 'Local'],
    ['2027-09-08', 'Fiesta local', 'Local'],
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
          return dia !== 0 && dia !== 6;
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
});
