export type Lang = 'pl' | 'en';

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
  | 'adjetivos'
  | 'frases'
  | 'clima'
  | 'ropa'
  | 'cuerpo'
  | 'casa';

export interface Word {
  id: string;
  lang: Lang;
  /** La palabra o frase en el idioma que se aprende. */
  term: string;
  /** El significado en castellano. Las alternativas van separadas por " / ". */
  es: string;
  category: Category;
  /** Pronunciación aproximada para hispanohablantes. La sílaba fuerte va en mayúsculas. */
  pron?: string;
}

type Entry = [term: string, es: string, pron?: string];

/** Arma las palabras de una categoría. Los ids del polaco no llevan prefijo para no perder el progreso ya guardado. */
export function group(lang: Lang, category: Category, entries: Entry[]): Word[] {
  const prefix = lang === 'pl' ? '' : `${lang}:`;
  return entries.map(([term, es, pron]) => ({ id: `${prefix}${category}:${term}`, lang, term, es, category, pron }));
}
