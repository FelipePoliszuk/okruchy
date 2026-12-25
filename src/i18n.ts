import { createContext, useContext } from 'react';
import type { Category, Lang } from './data/types';
import type { AnswerMode } from './lib/storage';
import type { LearnedFilter } from './screens/LearnedScreen';

/**
 * Textos de la interfaz en cada idioma. La app se muestra en el idioma nativo que se elige al empezar.
 * Las frases que nombran el idioma que se aprende son funciones, porque cada idioma lo dice distinto
 * ("en polaco", "in Polish", "po polsku").
 */
export interface Strings {
  locale: string;
  /** Nombre de cada idioma, con mayúscula inicial si el idioma la usa en los nombres de idiomas. */
  langLabel: Record<Lang, string>;
  back: string;
  more: string;
  less: string;
  listen: string;
  done: string;

  onboarding: {
    title: string;
    intro: string;
    nativeQuestion: string;
    targetQuestion: string;
    start: string;
    changeLater: string;
  };

  home: {
    tagline: (target: Lang) => string;
    learned: string;
    seen: string;
    due: string;
    seeList: string;
    statusWeb: string;
    statusDenied: string;
    statusOff: string;
    statusPaused: string;
    statusNext: (when: string) => string;
    statusPreparing: string;
    openPhoneSettings: string;
    enableNotifications: string;
    practice: string;
    words: string;
    settings: string;
    footnote: (active: number, total: number) => string;
    today: (time: string) => string;
    tomorrow: (time: string) => string;
    weekday: (day: number, time: string) => string;
    hardCount: (n: number) => string;
    practiceHard: string;
    full: (n: number) => string;
  };

  quiz: {
    close: string;
    fromNotification: string;
    whatDoesItMean: string;
    howDoYouSay: (target: Lang) => string;
    pronounced: (pron: string) => string;
    typeMeaning: string;
    typeWord: (target: Lang) => string;
    check: string;
    good: string;
    almost: string;
    wrong: string;
    accentsNote: (expected: string) => string;
    typoNote: (expected: string) => string;
    dontKnow: string;
    next: string;
    session: (index: number, total: number) => string;
    finish: string;
  };

  /** La tarjeta que presenta una palabra nueva antes de preguntarla, y su notificación. */
  intro: {
    title: string;
    gotIt: string;
    known: string;
    hint: string;
  };

  update: {
    title: (version: string) => string;
    text: string;
    download: string;
    later: string;
  };

  words: {
    title: string;
    tapToListen: string;
    notInQuiz: string;
    fresh: string;
    remove: string;
    addTitle: string;
    addHint: string;
    termPlaceholder: (target: Lang) => string;
    meaningPlaceholder: string;
    add: string;
    translating: string;
    translated: string;
    translateFailed: string;
  };

  learned: {
    title: string;
    filters: Record<LearnedFilter, string>;
    count: (n: number) => string;
    hints: Record<LearnedFilter, string>;
    empty: Record<LearnedFilter, string>;
    tapToListen: string;
    ratio: (correct: number, seen: number) => string;
    practice: (n: number) => string;
  };

  summary: {
    title: string;
    answers: string;
    right: string;
    learned: string;
    days: string;
    hardest: (term: string, wrong: number) => string;
    improved: (term: string) => string;
    none: string;
    notifTitle: string;
    notifBody: (answered: number, percent: number, learned: number, hardest: string | null) => string;
    notifEmpty: string;
  };

  settings: {
    title: string;
    nativeLabel: string;
    nativeHint: string;
    targetLabel: string;
    targetHint: string;
    answerLabel: string;
    modes: Record<AnswerMode, string>;
    modeHints: Record<AnswerMode, string>;
    categoriesLabel: string;
    categoriesHint: string;
    basic: string;
    advanced: string;
    enableAll: string;
    disableAll: string;
    notifications: string;
    perDay: string;
    from: string;
    to: string;
    scheduleHint: string;
    newPerDay: string;
    newPerDayHint: string;
    maxLearning: string;
    maxLearningHint: string;
    test: string;
    testPhoneOnly: string;
    testSent: string;
    testSend: string;
    reset: string;
    resetHint: string;
    resetConfirm: string;
    resetButton: string;
    weekly: string;
    weeklyHint: (time: string) => string;
  };

  categories: Record<Category, string>;

  capture: {
    title: string;
    added: string;
    addedText: (term: string, lang: Lang, isCurrent: boolean) => string;
    whichLang: string;
    translationTitle: string;
    translationHint: string;
  };

  voice: {
    missingTitle: (lang: Lang) => string;
    missingText: (lang: Lang) => string;
    openSettings: string;
  };

  notifications: {
    channel: string;
  };
}

/** Ejemplo de palabra para los campos de texto, en cada idioma. */
const EXAMPLE: Record<Lang, string> = { es: 'gato', en: 'cat', pl: 'kot' };

/** Cada idioma escrito en sí mismo, para elegir el idioma nativo sin depender del idioma de la pantalla. */
export const ENDONYM: Record<Lang, string> = { es: 'Español', en: 'English', pl: 'Polski' };

const ES_NAME: Record<Lang, string> = { es: 'español', en: 'inglés', pl: 'polaco' };
const ES_DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

const es: Strings = {
  locale: 'es-AR',
  langLabel: { es: 'Español', en: 'Inglés', pl: 'Polaco' },
  back: 'Volver',
  more: 'Más',
  less: 'Menos',
  listen: 'Escuchar',
  done: 'Listo',
  onboarding: {
    title: 'Antes de empezar',
    intro: 'Okruchy te manda palabras sueltas a lo largo del día para que las aprendas de a poco.',
    nativeQuestion: '¿Cuál es tu idioma?',
    targetQuestion: '¿Qué idioma querés aprender?',
    start: 'Empezar',
    changeLater: 'Lo podés cambiar cuando quieras en Ajustes.',
  },
  home: {
    tagline: (t) => `Una palabra de ${ES_NAME[t]} cuando menos lo esperás.`,
    learned: 'aprendidas',
    seen: 'vistas',
    due: 'para repasar',
    seeList: 'Ver la lista',
    statusWeb: 'En la web no hay notificaciones. Probala en el teléfono.',
    statusDenied: 'El teléfono tiene bloqueadas las notificaciones de la app. Activalas desde los ajustes del teléfono.',
    statusOff: 'Las notificaciones están desactivadas.',
    statusPaused: 'Pausaste las notificaciones en Ajustes.',
    statusNext: (when) => `La próxima palabra te llega ${when}.`,
    statusPreparing: 'Preparando las próximas notificaciones…',
    openPhoneSettings: 'Abrir ajustes del teléfono',
    enableNotifications: 'Activar notificaciones',
    practice: 'Practicar ahora',
    words: 'Palabras',
    settings: 'Ajustes',
    footnote: (active, total) =>
      `Tocá los números de arriba para ver las palabras con su significado. ${
        active === total ? `${total} palabras en práctica.` : `${active} de ${total} palabras en práctica.`
      } Las que acertás vuelven cada vez más espaciadas; las que fallás, enseguida.`,
    today: (time) => `hoy a las ${time}`,
    tomorrow: (time) => `mañana a las ${time}`,
    weekday: (day, time) => `el ${ES_DAYS[day]} a las ${time}`,
    hardCount: (n) => (n === 1 ? 'Hay 1 palabra que te está costando.' : `Hay ${n} palabras que te están costando.`),
    practiceHard: 'Practicar las difíciles',
    full: (n) =>
      `Estás aprendiendo ${n} ${n === 1 ? 'palabra' : 'palabras'}. Las nuevas entran cuando aciertes alguna 5 veces seguidas.`,
  },
  quiz: {
    close: 'Cerrar',
    fromNotification: 'Desde la notificación',
    whatDoesItMean: '¿Qué significa?',
    howDoYouSay: (t) => `¿Cómo se dice en ${ES_NAME[t]}?`,
    pronounced: (p) => `Se pronuncia «${p}»`,
    typeMeaning: 'Escribí qué significa',
    typeWord: (t) => `Escribí la palabra en ${ES_NAME[t]}`,
    check: 'Comprobar',
    good: 'Bien',
    almost: 'Casi',
    wrong: 'Era otra',
    accentsNote: (e) => `Ojo con los acentos: «${e}»`,
    typoNote: (e) => `Se escribe «${e}»`,
    dontKnow: 'No sé',
    next: 'Otra palabra',
    session: (i, n) => `Difíciles · ${i} de ${n}`,
    finish: 'Terminar',
  },
  intro: {
    title: 'Palabra nueva',
    gotIt: 'Entendido',
    known: 'Ya la sé',
    hint: 'Dentro de un rato te la pregunto. Si ya la sabés, pasa directo a aprendidas y vuelve en unos días para confirmarlo.',
  },
  update: {
    title: (v) => `Hay una versión nueva: ${v}`,
    text: 'Se baja con el navegador. Cuando termine, abrila y se instala encima, sin perder tu progreso.',
    download: 'Descargar',
    later: 'Ahora no',
  },
  words: {
    title: 'Palabras',
    tapToListen: 'Tocá una palabra para escucharla.',
    notInQuiz: ' · no entra en las preguntas',
    fresh: 'Nueva',
    remove: 'Quitar',
    addTitle: 'Agregar una palabra tuya',
    addHint: 'Va primero en la fila: es la próxima nueva que te va a llegar.',
    termPlaceholder: (t) => `En ${ES_NAME[t]} (por ejemplo: ${EXAMPLE[t]})`,
    meaningPlaceholder: 'Qué significa (por ejemplo: gato)',
    add: 'Agregar',
    translating: 'Buscando la traducción…',
    translated: 'Traducción automática. Si no te convence, corregila.',
    translateFailed: 'No encontré la traducción. Escribila vos.',
  },
  learned: {
    title: 'Tu progreso',
    filters: { aprendidas: 'Aprendidas', aprendiendo: 'Aprendiendo', repasar: 'Repasar', dificiles: 'Difíciles' },
    count: (n) => (n === 1 ? '1 palabra.' : `${n} palabras.`),
    hints: {
      aprendidas: 'Las que acertaste 5 veces seguidas o ya sabías. Igual vuelven de vez en cuando, cada vez más espaciadas.',
      aprendiendo: 'Las que ya viste pero todavía no acertaste 5 veces seguidas.',
      repasar: 'Las que ya toca repasar.',
      dificiles:
        'Las que más erraste o más te costaron últimamente. Cuando las acertás varias veces seguidas, salen de esta lista.',
    },
    empty: {
      aprendidas:
        'Todavía no hay palabras aprendidas. Una palabra cuenta como aprendida cuando la acertás 5 veces seguidas, con al menos una hora entre una y otra.',
      aprendiendo: 'Todavía no empezaste ninguna palabra. Tocá Practicar ahora en el inicio o esperá la próxima notificación.',
      repasar: 'No hay nada para repasar ahora. Las palabras vuelven solas cuando les toca.',
      dificiles: 'Ninguna palabra te está costando. Cuando falles alguna, aparece acá.',
    },
    tapToListen: 'Tocá una para escucharla.',
    ratio: (c, s) => `${c} de ${s} bien`,
    practice: (n) => `Practicar estas (${n})`,
  },
  summary: {
    title: 'Últimos 7 días',
    answers: 'respuestas',
    right: 'bien',
    learned: 'aprendidas',
    days: 'días',
    hardest: (term, wrong) => `La que más te costó: ${term} (${wrong} ${wrong === 1 ? 'error' : 'errores'})`,
    improved: (term) => `La que más mejoraste: ${term}`,
    none: 'Todavía no hay respuestas en los últimos 7 días.',
    notifTitle: 'Tu semana en Okruchy',
    notifBody: (answered, percent, learned, hardest) =>
      `${answered} ${answered === 1 ? 'respuesta' : 'respuestas'}, ${percent}% bien` +
      (learned > 0 ? ` y ${learned} ${learned === 1 ? 'palabra aprendida' : 'palabras aprendidas'}` : '') +
      '.' +
      (hardest ? ` La que más te costó: ${hardest}.` : ''),
    notifEmpty: 'Esta semana no practicaste. ¿Una palabra ahora?',
  },
  settings: {
    title: 'Ajustes',
    nativeLabel: 'Tu idioma',
    nativeHint: 'La app y los significados de las palabras se muestran en este idioma.',
    targetLabel: 'Idioma que estás aprendiendo',
    targetHint: 'Cada idioma guarda su propio progreso y sus propias palabras.',
    answerLabel: 'Cómo contestar',
    modes: { opciones: 'Opciones', mixto: 'Mixto', escribir: 'Escribir' },
    modeHints: {
      opciones: 'Siempre elegís entre cuatro opciones.',
      mixto: 'Las palabras nuevas son con opciones. Cuando ya las conocés un poco, las escribís.',
      escribir: 'Siempre escribís la respuesta. Se perdonan los acentos y un error de tipeo.',
    },
    categoriesLabel: 'Categorías',
    categoriesHint: 'Las que actives entran en las preguntas. Tus palabras entran siempre.',
    basic: 'Básico',
    advanced: 'Avanzado',
    enableAll: 'Activar todas',
    disableAll: 'Desactivar todas',
    notifications: 'Notificaciones',
    perDay: 'Por día',
    from: 'Desde',
    to: 'Hasta',
    scheduleHint: 'Llegan en momentos al azar dentro de ese horario, repartidas a lo largo del día.',
    newPerDay: 'Nuevas por día',
    newPerDayHint: 'Como máximo. Con 0 no entran palabras nuevas y solo repasás las que ya tenés.',
    maxLearning: 'Aprendiendo a la vez',
    maxLearningHint:
      'Una palabra nueva entra solo cuando hay lugar: cuando acertás alguna 5 veces seguidas, con al menos una hora entre una y otra. Si contestás con opciones o en modo mixto, la última tiene que ser escribiendo.',
    test: 'Probar',
    testPhoneOnly: 'Las notificaciones solo funcionan en el teléfono.',
    testSent: 'Llega en 5 segundos',
    testSend: 'Mandarme una ahora',
    reset: 'Empezar de cero',
    resetHint: 'Borra el progreso de todas las palabras. Tus palabras agregadas se mantienen.',
    resetConfirm: 'Tocá de nuevo para confirmar',
    resetButton: 'Borrar progreso',
    weekly: 'Resumen semanal',
    weeklyHint: (time) => `Los domingos a las ${time} te llega un resumen de la semana.`,
  },
  categories: {
    mias: 'Mis palabras',
    saludos: 'Saludos y cortesía',
    preguntas: 'Preguntas',
    numeros: 'Números',
    colores: 'Colores',
    dias: 'Días y tiempo',
    comida: 'Comida y bebida',
    familia: 'Familia y personas',
    lugares: 'Lugares y cosas',
    verbos: 'Verbos',
    adjetivos: 'Cómo es',
    frases: 'Frases útiles',
    clima: 'Clima y estaciones',
    ropa: 'Ropa',
    cuerpo: 'El cuerpo',
    casa: 'En casa',
  },
  capture: {
    title: 'Palabra nueva',
    added: 'Agregada',
    addedText: (term, lang, isCurrent) =>
      `«${term}» ya está en tus palabras de ${ES_NAME[lang]}.` +
      (isCurrent ? ' Es la próxima nueva que te va a llegar.' : ` Te va a llegar cuando cambies a ${ES_NAME[lang]} en Ajustes.`),
    whichLang: '¿En qué idioma está?',
    translationTitle: 'Traducción',
    translationHint: 'Revisá la traducción y agregala a tus palabras para que te llegue en las notificaciones.',
  },
  voice: {
    missingTitle: (l) => `Falta la voz en ${ES_NAME[l]}`,
    missingText: (l) =>
      `Tu teléfono no tiene instalada la voz en ${ES_NAME[l]}, así que lee las palabras con otra voz y la pronunciación sale mal. En los ajustes del teléfono entrá a Salida de texto a voz, tocá el engranaje del motor de Google, Instalar datos de voz, y bajá ${ES_NAME[l]}.`,
    openSettings: 'Abrir ajustes de voz',
  },
  notifications: { channel: 'Palabras para repasar' },
};

const EN_NAME: Record<Lang, string> = { es: 'Spanish', en: 'English', pl: 'Polish' };
const EN_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const en: Strings = {
  locale: 'en-US',
  langLabel: EN_NAME,
  back: 'Back',
  more: 'More',
  less: 'Less',
  listen: 'Listen',
  done: 'Done',
  onboarding: {
    title: 'Before you start',
    intro: 'Okruchy sends you single words throughout the day so you learn them little by little.',
    nativeQuestion: 'What is your language?',
    targetQuestion: 'Which language do you want to learn?',
    start: 'Start',
    changeLater: 'You can change this anytime in Settings.',
  },
  home: {
    tagline: (t) => `A ${EN_NAME[t]} word when you least expect it.`,
    learned: 'learned',
    seen: 'seen',
    due: 'to review',
    seeList: 'See the list',
    statusWeb: 'There are no notifications on the web. Try it on your phone.',
    statusDenied: 'Your phone is blocking notifications from the app. Turn them on in your phone settings.',
    statusOff: 'Notifications are off.',
    statusPaused: 'You paused notifications in Settings.',
    statusNext: (when) => `Your next word arrives ${when}.`,
    statusPreparing: 'Getting the next notifications ready…',
    openPhoneSettings: 'Open phone settings',
    enableNotifications: 'Turn on notifications',
    practice: 'Practice now',
    words: 'Words',
    settings: 'Settings',
    footnote: (active, total) =>
      `Tap the numbers above to see the words with their meaning. ${
        active === total ? `${total} words in practice.` : `${active} of ${total} words in practice.`
      } Words you get right come back less and less often; words you miss come back soon.`,
    today: (time) => `today at ${time}`,
    tomorrow: (time) => `tomorrow at ${time}`,
    weekday: (day, time) => `on ${EN_DAYS[day]} at ${time}`,
    hardCount: (n) => (n === 1 ? '1 word is giving you trouble.' : `${n} words are giving you trouble.`),
    practiceHard: 'Practice the hard ones',
    full: (n) =>
      `You are learning ${n} ${n === 1 ? 'word' : 'words'}. New ones come in once you get one right 5 times in a row.`,
  },
  quiz: {
    close: 'Close',
    fromNotification: 'From the notification',
    whatDoesItMean: 'What does it mean?',
    howDoYouSay: (t) => `How do you say it in ${EN_NAME[t]}?`,
    pronounced: (p) => `Pronounced «${p}»`,
    typeMeaning: 'Type what it means',
    typeWord: (t) => `Type the word in ${EN_NAME[t]}`,
    check: 'Check',
    good: 'Right',
    almost: 'Almost',
    wrong: 'Not quite',
    accentsNote: (e) => `Watch the accents: «${e}»`,
    typoNote: (e) => `It's spelled «${e}»`,
    dontKnow: "I don't know",
    next: 'Next word',
    session: (i, n) => `Hard words · ${i} of ${n}`,
    finish: 'Finish',
  },
  intro: {
    title: 'New word',
    gotIt: 'Got it',
    known: 'I already know it',
    hint: "I'll ask you about it in a while. If you already know it, it goes straight to learned and comes back in a few days to make sure.",
  },
  update: {
    title: (v) => `There is a new version: ${v}`,
    text: 'It downloads in your browser. When it finishes, open it: it installs over this one and keeps your progress.',
    download: 'Download',
    later: 'Not now',
  },
  words: {
    title: 'Words',
    tapToListen: 'Tap a word to hear it.',
    notInQuiz: ' · not in the questions',
    fresh: 'New',
    remove: 'Remove',
    addTitle: 'Add your own word',
    addHint: 'It goes to the front of the line: it is the next new word you will get.',
    termPlaceholder: (t) => `In ${EN_NAME[t]} (for example: ${EXAMPLE[t]})`,
    meaningPlaceholder: 'What it means (for example: cat)',
    add: 'Add',
    translating: 'Looking up the translation…',
    translated: "Automatic translation. If it doesn't look right, fix it.",
    translateFailed: "I couldn't find a translation. Type it yourself.",
  },
  learned: {
    title: 'Your progress',
    filters: { aprendidas: 'Learned', aprendiendo: 'Learning', repasar: 'Review', dificiles: 'Hard' },
    count: (n) => (n === 1 ? '1 word.' : `${n} words.`),
    hints: {
      aprendidas: 'Words you got right 5 times in a row or already knew. They still come back now and then, less and less often.',
      aprendiendo: "Words you have seen but haven't gotten right 5 times in a row yet.",
      repasar: 'Words that are due for review.',
      dificiles: 'The words you miss most or that have been hard lately. They leave this list once you get them right a few times in a row.',
    },
    empty: {
      aprendidas:
        'No learned words yet. A word counts as learned once you get it right 5 times in a row, at least an hour apart.',
      aprendiendo: "You haven't started any words yet. Tap Practice now on the home screen or wait for the next notification.",
      repasar: 'Nothing to review right now. Words come back on their own when they are due.',
      dificiles: 'No words are giving you trouble right now. When you miss one, it shows up here.',
    },
    tapToListen: 'Tap one to hear it.',
    ratio: (c, s) => `${c} of ${s} right`,
    practice: (n) => `Practice these (${n})`,
  },
  summary: {
    title: 'Last 7 days',
    answers: 'answers',
    right: 'right',
    learned: 'learned',
    days: 'days',
    hardest: (term, wrong) => `Hardest: ${term} (${wrong} ${wrong === 1 ? 'mistake' : 'mistakes'})`,
    improved: (term) => `Most improved: ${term}`,
    none: 'No answers in the last 7 days yet.',
    notifTitle: 'Your week in Okruchy',
    notifBody: (answered, percent, learned, hardest) =>
      `${answered} ${answered === 1 ? 'answer' : 'answers'}, ${percent}% right` +
      (learned > 0 ? ` and ${learned} ${learned === 1 ? 'word' : 'words'} learned` : '') +
      '.' +
      (hardest ? ` The hardest one: ${hardest}.` : ''),
    notifEmpty: "You didn't practice this week. How about one word now?",
  },
  settings: {
    title: 'Settings',
    nativeLabel: 'Your language',
    nativeHint: 'The app and the meanings of the words are shown in this language.',
    targetLabel: 'Language you are learning',
    targetHint: 'Each language keeps its own progress and its own words.',
    answerLabel: 'How to answer',
    modes: { opciones: 'Choices', mixto: 'Mixed', escribir: 'Typing' },
    modeHints: {
      opciones: 'You always pick from four choices.',
      mixto: 'New words come with choices. Once you know them a little, you type them.',
      escribir: 'You always type the answer. Missing accents and one typo are forgiven.',
    },
    categoriesLabel: 'Categories',
    categoriesHint: 'The ones you turn on show up in the questions. Your own words always do.',
    basic: 'Basic',
    advanced: 'Advanced',
    enableAll: 'Turn all on',
    disableAll: 'Turn all off',
    notifications: 'Notifications',
    perDay: 'Per day',
    from: 'From',
    to: 'Until',
    scheduleHint: 'They arrive at random times within those hours, spread across the day.',
    newPerDay: 'New per day',
    newPerDayHint: 'At most. With 0, no new words come in and you only review the ones you have.',
    maxLearning: 'Learning at once',
    maxLearningHint:
      'A new word only comes in when there is room: when you get one right 5 times in a row, at least an hour apart. If you answer with choices or in mixed mode, the last time has to be typed.',
    test: 'Try it',
    testPhoneOnly: 'Notifications only work on the phone.',
    testSent: 'Arriving in 5 seconds',
    testSend: 'Send me one now',
    reset: 'Start over',
    resetHint: 'Erases the progress of every word. The words you added stay.',
    resetConfirm: 'Tap again to confirm',
    resetButton: 'Erase progress',
    weekly: 'Weekly summary',
    weeklyHint: (time) => `On Sundays at ${time} you get a summary of your week.`,
  },
  categories: {
    mias: 'My words',
    saludos: 'Greetings and courtesy',
    preguntas: 'Questions',
    numeros: 'Numbers',
    colores: 'Colors',
    dias: 'Days and time',
    comida: 'Food and drink',
    familia: 'Family and people',
    lugares: 'Places and things',
    verbos: 'Verbs',
    adjetivos: 'Describing things',
    frases: 'Useful phrases',
    clima: 'Weather and seasons',
    ropa: 'Clothes',
    cuerpo: 'The body',
    casa: 'At home',
  },
  capture: {
    title: 'New word',
    added: 'Added',
    addedText: (term, lang, isCurrent) =>
      `«${term}» is now in your ${EN_NAME[lang]} words.` +
      (isCurrent ? ' It is the next new word you will get.' : ` You will get it once you switch to ${EN_NAME[lang]} in Settings.`),
    whichLang: 'Which language is it in?',
    translationTitle: 'Translation',
    translationHint: 'Check the translation and add it to your words so it shows up in your notifications.',
  },
  voice: {
    missingTitle: (l) => `The ${EN_NAME[l]} voice is missing`,
    missingText: (l) =>
      `Your phone doesn't have the ${EN_NAME[l]} voice installed, so it reads the words with another voice and the pronunciation comes out wrong. In your phone settings, open Text-to-speech output, tap the gear next to the Google engine, choose Install voice data and download ${EN_NAME[l]}.`,
    openSettings: 'Open voice settings',
  },
  notifications: { channel: 'Words to review' },
};

/** "po polsku": así se dice "en polaco" en polaco. */
const PL_IN: Record<Lang, string> = { es: 'po hiszpańsku', en: 'po angielsku', pl: 'po polsku' };
const PL_NAME: Record<Lang, string> = { es: 'hiszpański', en: 'angielski', pl: 'polski' };
/** Días con "w" delante: "w środę". */
const PL_DAYS = ['w niedzielę', 'w poniedziałek', 'we wtorek', 'w środę', 'w czwartek', 'w piątek', 'w sobotę'];

/** Plural polaco: 1 słówko, 2 słówka, 5 słówek. */
function plForm(n: number, one: string, few: string, many: string): string {
  if (n === 1) return one;
  const lastTwo = n % 100;
  const last = n % 10;
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return few;
  return many;
}

const plWords = (n: number) => plForm(n, 'słówko', 'słówka', 'słówek');

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const pl: Strings = {
  locale: 'pl-PL',
  langLabel: { es: 'Hiszpański', en: 'Angielski', pl: 'Polski' },
  back: 'Wróć',
  more: 'Więcej',
  less: 'Mniej',
  listen: 'Posłuchaj',
  done: 'Gotowe',
  onboarding: {
    title: 'Zanim zaczniesz',
    intro: 'Okruchy wysyła pojedyncze słówka w ciągu dnia, a ty uczysz się ich krok po kroku.',
    nativeQuestion: 'Jaki jest twój język?',
    targetQuestion: 'Jakiego języka chcesz się uczyć?',
    start: 'Zaczynamy',
    changeLater: 'Możesz to zmienić w każdej chwili w Ustawieniach.',
  },
  home: {
    tagline: (t) => `Słówko ${PL_IN[t]} wtedy, kiedy najmniej się tego spodziewasz.`,
    learned: 'nauczone',
    seen: 'widziane',
    due: 'do powtórki',
    seeList: 'Zobacz listę',
    statusWeb: 'W przeglądarce nie ma powiadomień. Wypróbuj aplikację na telefonie.',
    statusDenied: 'Telefon blokuje powiadomienia aplikacji. Włącz je w ustawieniach telefonu.',
    statusOff: 'Powiadomienia są wyłączone.',
    statusPaused: 'Powiadomienia są wstrzymane w Ustawieniach.',
    statusNext: (when) => `Następne słówko przyjdzie ${when}.`,
    statusPreparing: 'Przygotowuję kolejne powiadomienia…',
    openPhoneSettings: 'Otwórz ustawienia telefonu',
    enableNotifications: 'Włącz powiadomienia',
    practice: 'Ćwicz teraz',
    words: 'Słówka',
    settings: 'Ustawienia',
    footnote: (active, total) =>
      `Dotknij liczb u góry, żeby zobaczyć słówka z tłumaczeniem. ${
        active === total ? `${total} ${plWords(total)} w ćwiczeniach.` : `${active} z ${total} słówek w ćwiczeniach.`
      } Te, które znasz, wracają coraz rzadziej; te, w których się mylisz, wracają szybko.`,
    today: (time) => `dziś o ${time}`,
    tomorrow: (time) => `jutro o ${time}`,
    weekday: (day, time) => `${PL_DAYS[day]} o ${time}`,
    hardCount: (n) => `${n} ${plForm(n, 'słówko sprawia', 'słówka sprawiają', 'słówek sprawia')} ci trudność.`,
    practiceHard: 'Ćwicz trudne słówka',
    full: (n) =>
      `W trakcie nauki: ${n} ${plWords(n)}. Nowe dojdą, kiedy na któreś odpowiesz dobrze 5 razy z rzędu.`,
  },
  quiz: {
    close: 'Zamknij',
    fromNotification: 'Z powiadomienia',
    whatDoesItMean: 'Co to znaczy?',
    howDoYouSay: (t) => `Jak to powiedzieć ${PL_IN[t]}?`,
    pronounced: (p) => `Wymowa: «${p}»`,
    typeMeaning: 'Napisz, co to znaczy',
    typeWord: (t) => `Napisz słówko ${PL_IN[t]}`,
    check: 'Sprawdź',
    good: 'Dobrze',
    almost: 'Prawie',
    wrong: 'Niestety nie',
    accentsNote: (e) => `Uważaj na znaki: «${e}»`,
    typoNote: (e) => `Pisze się «${e}»`,
    dontKnow: 'Nie wiem',
    next: 'Następne słówko',
    session: (i, n) => `Trudne · ${i} z ${n}`,
    finish: 'Zakończ',
  },
  intro: {
    title: 'Nowe słówko',
    gotIt: 'Rozumiem',
    known: 'Już je znam',
    hint: 'Za jakiś czas o nie zapytam. Jeśli już je znasz, trafi od razu do nauczonych i wróci za kilka dni, żeby to sprawdzić.',
  },
  update: {
    title: (v) => `Jest nowa wersja: ${v}`,
    text: 'Pobierze się w przeglądarce. Potem otwórz plik: aplikacja się zaktualizuje, a twoje postępy zostaną.',
    download: 'Pobierz',
    later: 'Nie teraz',
  },
  words: {
    title: 'Słówka',
    tapToListen: 'Dotknij słówka, żeby je usłyszeć.',
    notInQuiz: ' · poza pytaniami',
    fresh: 'Nowe',
    remove: 'Usuń',
    addTitle: 'Dodaj własne słówko',
    addHint: 'Trafi na początek kolejki: to następne nowe słówko, które dostaniesz.',
    termPlaceholder: (t) => `${capitalize(PL_IN[t])} (np. ${EXAMPLE[t]})`,
    meaningPlaceholder: 'Co znaczy (np. kot)',
    add: 'Dodaj',
    translating: 'Szukam tłumaczenia…',
    translated: 'Tłumaczenie automatyczne. Jeśli ci nie pasuje, popraw je.',
    translateFailed: 'Nie udało się znaleźć tłumaczenia. Wpisz je samodzielnie.',
  },
  learned: {
    title: 'Twoje postępy',
    filters: { aprendidas: 'Nauczone', aprendiendo: 'W trakcie', repasar: 'Powtórki', dificiles: 'Trudne' },
    count: (n) => `${n} ${plWords(n)}.`,
    hints: {
      aprendidas: 'Słówka z 5 dobrymi odpowiedziami z rzędu albo znane już wcześniej. Wracają od czasu do czasu, coraz rzadziej.',
      aprendiendo: 'Słówka, które już się pojawiły, ale nie mają jeszcze 5 dobrych odpowiedzi z rzędu.',
      repasar: 'Słówka, które czas powtórzyć.',
      dificiles:
        'Słówka, w których najczęściej się mylisz albo które ostatnio sprawiają ci trudność. Znikają stąd, kiedy kilka razy z rzędu odpowiesz dobrze.',
    },
    empty: {
      aprendidas:
        'Nie ma jeszcze nauczonych słówek. Słówko liczy się jako nauczone po 5 dobrych odpowiedziach z rzędu, co najmniej godzinę po sobie.',
      aprendiendo: 'Nie ma jeszcze słówek w trakcie nauki. Dotknij „Ćwicz teraz” na ekranie głównym albo poczekaj na następne powiadomienie.',
      repasar: 'Nie ma teraz nic do powtórki. Słówka wracają same, kiedy przyjdzie ich czas.',
      dificiles: 'Żadne słówko nie sprawia ci teraz trudności. Kiedy się pomylisz, pojawi się tutaj.',
    },
    tapToListen: 'Dotknij słówka, żeby je usłyszeć.',
    ratio: (c, s) => `${c} z ${s} dobrze`,
    practice: (n) => `Ćwicz te słówka (${n})`,
  },
  summary: {
    title: 'Ostatnie 7 dni',
    answers: 'odpowiedzi',
    right: 'dobrze',
    learned: 'nauczone',
    days: 'dni',
    hardest: (term, wrong) => `Najtrudniejsze: ${term} (${wrong} ${plForm(wrong, 'błąd', 'błędy', 'błędów')})`,
    improved: (term) => `Największa poprawa: ${term}`,
    none: 'W ostatnich 7 dniach nie było jeszcze odpowiedzi.',
    notifTitle: 'Twój tydzień w Okruchy',
    notifBody: (answered, percent, learned, hardest) =>
      `${answered} ${plForm(answered, 'odpowiedź', 'odpowiedzi', 'odpowiedzi')}, ${percent}% dobrze` +
      (learned > 0 ? ` i ${learned} ${plForm(learned, 'nauczone słówko', 'nauczone słówka', 'nauczonych słówek')}` : '') +
      '.' +
      (hardest ? ` Najtrudniejsze: ${hardest}.` : ''),
    notifEmpty: 'W tym tygodniu nie było ćwiczeń. Może jedno słówko teraz?',
  },
  settings: {
    title: 'Ustawienia',
    nativeLabel: 'Twój język',
    nativeHint: 'W tym języku jest aplikacja i znaczenia słówek.',
    targetLabel: 'Język, którego się uczysz',
    targetHint: 'Każdy język ma własne postępy i własne słówka.',
    answerLabel: 'Jak odpowiadać',
    modes: { opciones: 'Wybór', mixto: 'Mieszany', escribir: 'Pisanie' },
    modeHints: {
      opciones: 'Zawsze wybierasz jedną z czterech odpowiedzi.',
      mixto: 'Nowe słówka są z wyborem odpowiedzi. Kiedy już je trochę znasz, wpisujesz je.',
      escribir: 'Zawsze wpisujesz odpowiedź. Brak znaków diakrytycznych i jedna literówka są wybaczane.',
    },
    categoriesLabel: 'Kategorie',
    categoriesHint: 'Włączone kategorie trafiają do pytań. Twoje słówka trafiają zawsze.',
    basic: 'Podstawowe',
    advanced: 'Zaawansowane',
    enableAll: 'Włącz wszystkie',
    disableAll: 'Wyłącz wszystkie',
    notifications: 'Powiadomienia',
    perDay: 'Dziennie',
    from: 'Od',
    to: 'Do',
    scheduleHint: 'Przychodzą o losowych porach w tych godzinach, rozłożone na cały dzień.',
    newPerDay: 'Nowe dziennie',
    newPerDayHint: 'Najwyżej tyle. Przy 0 nie dochodzą nowe słówka, tylko powtarzasz te, które już masz.',
    maxLearning: 'W nauce naraz',
    maxLearningHint:
      'Nowe słówko dochodzi tylko wtedy, gdy jest miejsce: kiedy na któreś odpowiesz dobrze 5 razy z rzędu, co najmniej godzinę po sobie. Przy wyborze odpowiedzi albo w trybie mieszanym ostatni raz trzeba je wpisać.',
    test: 'Wypróbuj',
    testPhoneOnly: 'Powiadomienia działają tylko na telefonie.',
    testSent: 'Przyjdzie za 5 sekund',
    testSend: 'Wyślij mi jedno teraz',
    reset: 'Zacznij od nowa',
    resetHint: 'Usuwa postępy wszystkich słówek. Dodane przez ciebie słówka zostają.',
    resetConfirm: 'Dotknij jeszcze raz, żeby potwierdzić',
    resetButton: 'Usuń postępy',
    weekly: 'Podsumowanie tygodnia',
    weeklyHint: (time) => `W niedziele o ${time} przyjdzie podsumowanie tygodnia.`,
  },
  categories: {
    mias: 'Moje słówka',
    saludos: 'Powitania i grzeczności',
    preguntas: 'Pytania',
    numeros: 'Liczby',
    colores: 'Kolory',
    dias: 'Dni i czas',
    comida: 'Jedzenie i picie',
    familia: 'Rodzina i ludzie',
    lugares: 'Miejsca i rzeczy',
    verbos: 'Czasowniki',
    adjetivos: 'Przymiotniki',
    frases: 'Przydatne zwroty',
    clima: 'Pogoda i pory roku',
    ropa: 'Ubrania',
    cuerpo: 'Ciało',
    casa: 'W domu',
  },
  capture: {
    title: 'Nowe słówko',
    added: 'Dodane',
    addedText: (term, lang, isCurrent) =>
      `„${term}” jest już w twoich słówkach (${PL_NAME[lang]}).` +
      (isCurrent
        ? ' To następne nowe słówko, które dostaniesz.'
        : ` Zaczniesz je dostawać po przełączeniu na ${PL_NAME[lang]} w Ustawieniach.`),
    whichLang: 'W jakim to języku?',
    translationTitle: 'Tłumaczenie',
    translationHint: 'Sprawdź tłumaczenie i dodaj słówko, żeby przychodziło w powiadomieniach.',
  },
  voice: {
    missingTitle: (l) => `Brak głosu ${PL_IN[l]}`,
    missingText: (l) =>
      `Telefon nie ma zainstalowanego głosu ${PL_IN[l]}, więc czyta słówka innym głosem i wymowa jest zła. W ustawieniach telefonu otwórz Zamiana tekstu na mowę, dotknij koła zębatego przy silniku Google, wybierz Zainstaluj dane głosowe i pobierz język ${PL_NAME[l]}.`,
    openSettings: 'Otwórz ustawienia głosu',
  },
  notifications: { channel: 'Słówka do powtórki' },
};

export const STRINGS: Record<Lang, Strings> = { es, en, pl };

/** El idioma del teléfono, para mostrar la primera pantalla en un idioma que se entienda. */
export function deviceLang(): Lang {
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase();
    if (locale.startsWith('es')) return 'es';
    if (locale.startsWith('pl')) return 'pl';
  } catch {
    // Sin Intl se usa inglés.
  }
  return 'en';
}

export const I18nContext = createContext<Strings>(es);

export function useT(): Strings {
  return useContext(I18nContext);
}

/** "hoy a las 14:30", "tomorrow at 09:00", "w środę o 18:15". */
export function formatWhen(t: Strings, at: number, now = Date.now()): string {
  const d = new Date(at);
  const time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  const today = new Date(now);
  const tomorrow = new Date(now);
  tomorrow.setDate(today.getDate() + 1);
  if (d.toDateString() === today.toDateString()) return t.home.today(time);
  if (d.toDateString() === tomorrow.toDateString()) return t.home.tomorrow(time);
  return t.home.weekday(d.getDay(), time);
}
