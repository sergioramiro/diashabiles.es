/** Madrid 2027 vive en el artículo; el resto de fichas sigue en /comunidad/. */
export const urlComunidad = (id: string) =>
  id === 'madrid' ? '/calendario-laboral-madrid-2027/' : `/comunidad/${id}/`;
