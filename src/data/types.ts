export type Lang = 'es' | 'en' | 'pl';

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

/** Una palabra lista para preguntar: en el idioma que se aprende, con su significado en el idioma nativo. */
export interface Word {
  id: string;
  /** El idioma que se aprende. */
  lang: Lang;
  /** La palabra o frase en ese idioma. */
  term: string;
  /** El significado en el idioma nativo. Las alternativas van separadas por " / ". */
  meaning: string;
  category: Category;
  /** Pronunciación aproximada para hispanohablantes. La sílaba fuerte va en mayúsculas. */
  pron?: string;
  /** Frase corta que usa la palabra, con su traducción. Las palabras propias no tienen. */
  example?: { text: string; meaning: string };
}

/** Una palabra agregada a mano. Guarda en qué idioma está escrito el significado. */
export interface CustomWord {
  id: string;
  lang: Lang;
  term: string;
  meaning: string;
  native: Lang;
}
