// Feriados nacionales de Chile. Fuente: calendario 2027 publicado por 24horas.cl (nov 2026).
// Revisar cada año: algunos se mueven por ley.
const FERIADOS: Record<string, string> = {
  '2026-12-25': 'Navidad',
  '2027-01-01': 'Año Nuevo',
  '2027-03-26': 'Viernes Santo',
  '2027-03-27': 'Sábado Santo',
  '2027-05-01': 'Día del Trabajo',
  '2027-05-21': 'Glorias Navales',
  '2027-06-21': 'Día de los Pueblos Indígenas',
  '2027-06-28': 'San Pedro y San Pablo',
  '2027-07-16': 'Virgen del Carmen',
  '2027-08-15': 'Asunción de la Virgen',
  '2027-09-17': 'Fiestas Patrias',
  '2027-09-18': 'Independencia Nacional',
  '2027-09-19': 'Glorias del Ejército',
  '2027-10-11': 'Encuentro de Dos Mundos',
  '2027-10-31': 'Día de las Iglesias Evangélicas',
  '2027-11-01': 'Todos los Santos',
  '2027-12-08': 'Inmaculada Concepción',
  '2027-12-25': 'Navidad',
}

const clave = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Nombre del feriado de ese día, o undefined si es un día normal. */
export const feriado = (d: Date): string | undefined => FERIADOS[clave(d)]
