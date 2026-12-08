import * as Speech from 'expo-speech';
import { LANGUAGES, type Word } from '../data/words';

/** Lee la palabra en voz alta con la voz del teléfono en ese idioma. */
export function speak(word: Pick<Word, 'term' | 'lang'>): void {
  Speech.stop();
  Speech.speak(word.term.replace(/…/g, ''), { language: LANGUAGES[word.lang].speech, rate: 0.9 });
}
