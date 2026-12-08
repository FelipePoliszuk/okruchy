export type Category =
  | 'mias'
  | 'saludos'
  | 'preguntas'
  | 'numeros'
  | 'colores'
  | 'dias'
  | 'comida'
  | 'familia'
  | 'lugares'
  | 'verbos'
  | 'adjetivos';

export interface Word {
  id: string;
  /** La palabra en polaco. */
  pl: string;
  /** El significado en castellano. */
  es: string;
  category: Category;
  /** Pronunciación aproximada para hispanohablantes. La sílaba fuerte va en mayúsculas. */
  pron?: string;
}

/** Orden en que se presentan las categorías: de lo más útil a lo menos urgente. */
export const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'mias', label: 'Mis palabras' },
  { id: 'saludos', label: 'Saludos y cortesía' },
  { id: 'preguntas', label: 'Preguntas' },
  { id: 'numeros', label: 'Números' },
  { id: 'colores', label: 'Colores' },
  { id: 'dias', label: 'Días y tiempo' },
  { id: 'comida', label: 'Comida y bebida' },
  { id: 'familia', label: 'Familia y personas' },
  { id: 'lugares', label: 'Lugares y cosas' },
  { id: 'verbos', label: 'Verbos' },
  { id: 'adjetivos', label: 'Cómo es' },
];

type Entry = [pl: string, es: string, pron?: string];

function group(category: Category, entries: Entry[]): Word[] {
  return entries.map(([pl, es, pron]) => ({ id: `${category}:${pl}`, pl, es, category, pron }));
}

export const BUILTIN_WORDS: Word[] = [
  ...group('saludos', [
    ['cześć', 'hola / chau (informal)', 'cheshch'],
    ['dzień dobry', 'buen día', 'dyeñ DO-bri'],
    ['dobry wieczór', 'buenas noches (al llegar)', 'DO-bri VYE-chur'],
    ['dobranoc', 'buenas noches (al irse a dormir)', 'do-BRA-nots'],
    ['do widzenia', 'chau (formal)', 'do vi-DZE-ña'],
    ['na razie', 'hasta luego', 'na RA-zhe'],
    ['dziękuję', 'gracias', 'dyen-KU-ye'],
    ['proszę', 'por favor / de nada', 'PRO-she'],
    ['przepraszam', 'perdón', 'pshe-PRA-sham'],
    ['tak', 'sí', 'tak'],
    ['nie', 'no', 'ñe'],
    ['dobrze', 'bien', 'DOB-zhe'],
    ['smacznego', 'buen provecho', 'smach-NE-go'],
    ['na zdrowie', 'salud', 'na ZDRO-vye'],
    ['jak się masz?', '¿cómo estás?', 'yak she mash'],
    ['mam na imię…', 'me llamo…', 'mam na I-mye'],
    ['miło mi', 'mucho gusto', 'MI-uo mi'],
    ['nie rozumiem', 'no entiendo', 'ñe ro-ZU-myem'],
  ]),
  ...group('preguntas', [
    ['co?', '¿qué?', 'tso'],
    ['kto?', '¿quién?', 'kto'],
    ['gdzie?', '¿dónde?', 'gdzhe'],
    ['kiedy?', '¿cuándo?', 'KYE-di'],
    ['ile?', '¿cuánto?', 'I-le'],
    ['dlaczego?', '¿por qué?', 'dla-CHE-go'],
    ['jak?', '¿cómo?', 'yak'],
  ]),
  ...group('numeros', [
    ['zero', 'cero', 'ZE-ro'],
    ['jeden', 'uno', 'YE-den'],
    ['dwa', 'dos', 'dva'],
    ['trzy', 'tres', 'tshi'],
    ['cztery', 'cuatro', 'CHTE-ri'],
    ['pięć', 'cinco', 'pyench'],
    ['sześć', 'seis', 'sheshch'],
    ['siedem', 'siete', 'SHE-dem'],
    ['osiem', 'ocho', 'O-shem'],
    ['dziewięć', 'nueve', 'DZHE-vyench'],
    ['dziesięć', 'diez', 'DZHE-shench'],
    ['jedenaście', 'once', 'ye-de-NASH-che'],
    ['dwanaście', 'doce', 'dva-NASH-che'],
    ['dwadzieścia', 'veinte', 'dva-DZHESH-cha'],
    ['trzydzieści', 'treinta', 'tshi-DZHESH-chi'],
    ['sto', 'cien', 'sto'],
    ['tysiąc', 'mil', 'TI-shonts'],
  ]),
  ...group('colores', [
    ['czerwony', 'rojo'],
    ['niebieski', 'azul'],
    ['zielony', 'verde'],
    ['żółty', 'amarillo'],
    ['czarny', 'negro'],
    ['biały', 'blanco'],
    ['szary', 'gris'],
    ['brązowy', 'marrón'],
    ['pomarańczowy', 'naranja'],
    ['różowy', 'rosa'],
    ['fioletowy', 'violeta'],
  ]),
  ...group('dias', [
    ['poniedziałek', 'lunes'],
    ['wtorek', 'martes'],
    ['środa', 'miércoles'],
    ['czwartek', 'jueves'],
    ['piątek', 'viernes'],
    ['sobota', 'sábado'],
    ['niedziela', 'domingo'],
    ['dzisiaj', 'hoy'],
    ['jutro', 'mañana'],
    ['wczoraj', 'ayer'],
  ]),
  ...group('comida', [
    ['woda', 'agua'],
    ['chleb', 'pan'],
    ['mleko', 'leche'],
    ['kawa', 'café'],
    ['herbata', 'té'],
    ['piwo', 'cerveza'],
    ['jabłko', 'manzana'],
    ['ser', 'queso'],
    ['mięso', 'carne'],
    ['ziemniak', 'papa'],
    ['jajko', 'huevo'],
    ['zupa', 'sopa'],
    ['cukier', 'azúcar'],
    ['sól', 'sal'],
  ]),
  ...group('familia', [
    ['mama', 'mamá'],
    ['tata', 'papá'],
    ['brat', 'hermano'],
    ['siostra', 'hermana'],
    ['babcia', 'abuela'],
    ['dziadek', 'abuelo'],
    ['syn', 'hijo'],
    ['córka', 'hija'],
    ['dziecko', 'nene / nena'],
    ['przyjaciel', 'amigo'],
  ]),
  ...group('lugares', [
    ['dom', 'casa'],
    ['sklep', 'negocio'],
    ['praca', 'trabajo'],
    ['szkoła', 'escuela'],
    ['miasto', 'ciudad'],
    ['ulica', 'calle'],
    ['pieniądze', 'plata'],
    ['samochód', 'auto'],
    ['pociąg', 'tren'],
    ['toaleta', 'baño'],
  ]),
  ...group('verbos', [
    ['być', 'ser / estar'],
    ['mieć', 'tener'],
    ['chcieć', 'querer'],
    ['iść', 'ir (caminando)'],
    ['jeść', 'comer'],
    ['pić', 'tomar (beber)'],
    ['mówić', 'hablar'],
    ['wiedzieć', 'saber'],
    ['kochać', 'amar'],
    ['lubić', 'gustar'],
  ]),
  ...group('adjetivos', [
    ['duży', 'grande'],
    ['mały', 'chico'],
    ['dobry', 'bueno'],
    ['zły', 'malo'],
    ['nowy', 'nuevo'],
    ['stary', 'viejo'],
    ['zimny', 'frío'],
    ['gorący', 'caliente'],
  ]),
];

export function categoryLabel(id: Category): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}
