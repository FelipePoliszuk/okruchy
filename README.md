# Okruchy

Una app para aprender vocabulario sin sentarse a estudiar. Durante el día te llegan notificaciones en momentos al azar con una palabra. Abrís la app, contestás en unos segundos y listo. Funciona entre castellano, inglés y polaco en cualquier dirección: se puede aprender polaco desde el castellano o desde el inglés, castellano desde el polaco, y así con todos.

*Okruchy* quiere decir "migas" en polaco, como en *okruchy wiedzy*, "migas de conocimiento": de a poco, una palabra por vez. Se pronuncia "o-KRU-ji".

<p>
  <img src="docs/inicio.png" width="200" alt="Inicio: palabras aprendidas, vistas y para repasar, y la hora de la próxima notificación">
  <img src="docs/palabra-nueva.png" width="200" alt="Palabra nueva: kawa, café, con la frase de ejemplo Rano piję kawę">
  <img src="docs/pregunta.png" width="200" alt="Pregunta con cuatro opciones, contestada bien, con su frase de ejemplo">
  <img src="docs/progreso.png" width="200" alt="Tu progreso: resumen de los últimos 7 días y la lista de palabras aprendidas">
</p>

## Cómo funciona

- **Tu idioma y el que aprendés.** La primera vez que se abre, la app pregunta cuál es tu idioma y cuál querés aprender. La app, los significados y las notificaciones se muestran en tu idioma. Los dos se cambian después en Ajustes.
- **Notificaciones al azar.** El horario del día (por defecto de 9 a 21) se divide en tantos tramos como notificaciones quieras (por defecto 6) y en cada tramo se elige un momento al azar. Se dejan programados los próximos 3 días y se reprograman cada vez que contestás o cambiás un ajuste.
- **Repaso espaciado.** Cada palabra está en una caja del 0 al 6, que es la cantidad de aciertos seguidos. Si acertás, sube una caja y vuelve más tarde: 4 horas, 1 día, 3 días, 1 semana, 16 días, 35 días. Si fallás, vuelve a la caja 0 y te la pregunta de nuevo en media hora; si estabas practicando, vuelve también a las pocas preguntas. Un acierto antes de que la palabra toque y a menos de una hora del anterior no la sube: repetirla varias veces en un rato no es haberla aprendido. Entre las que tocan, primero van las que menos sabés.
- **Palabras nuevas de a poco.** Una palabra cuenta como aprendida con 5 aciertos seguidos; si contestás con opciones o en modo mixto, el último tiene que ser escribiendo, para no aprenderla adivinando. Mientras tanto está "en aprendizaje", y hay un tope de palabras en aprendizaje a la vez (por defecto 5): una nueva entra solo cuando alguna se aprende y deja lugar. Así, si un día no usás la app, no se acumulan nuevas. Además hay un máximo de nuevas por día (por defecto 3), que se puede poner en 0 para solo repasar.
- **Primero se presenta, después se pregunta.** La primera vez, la palabra llega con su significado, su pronunciación y una frase de ejemplo, también en la notificación. Recién después empieza a preguntarla. Con "Ya la sé" pasa directo a aprendida, sin ocupar lugar entre las que estás aprendiendo ni contar como nueva del día, y vuelve a los 3 días para confirmarlo.
- **Frases de ejemplo.** Cada palabra de la app tiene una frase corta con su traducción, que aparece al presentarla y después de contestar. Tocarla la lee en voz alta. En polaco ayuda a ver cómo cambia la palabra dentro de la frase: *kawa* pasa a *kawę* en *Rano piję kawę*.
- **Las dos direcciones.** Al principio te pregunta qué significa la palabra. Desde la caja 2 también te puede preguntar cómo se dice algo de tu idioma en el que aprendés.
- **Opciones o escribir.** En Ajustes se elige cómo contestar: siempre con cuatro opciones, siempre escribiendo, o mixto (las palabras nuevas con opciones y las que ya conocés un poco, escribiendo). Al escribir se perdonan los acentos y las letras especiales (por ejemplo, "dziekuje" por "dziękuję"), un error de tipeo en palabras de 4 a 7 letras y dos en las más largas. También vale cualquier sinónimo: si la respuesta es "tomar / beber", sirve cualquiera de las dos, y si dos palabras significan lo mismo, se acepta cualquiera.
- **Audio.** Después de contestar, la palabra se lee en voz alta con una voz del teléfono en ese idioma. En la pantalla Palabras, tocar una palabra también la lee. Si el teléfono no tiene bajada la voz del idioma, Android la leería con la voz por defecto y la pronunciación saldría mal; en ese caso la app lo avisa y lleva a los ajustes de texto a voz para instalarla.
- **Tu progreso.** Tocando los números del inicio se ven las palabras aprendidas, las que estás aprendiendo, las que tocan repasar y las difíciles, cada una con su significado. Arriba hay un resumen de los últimos 7 días: cuántas respuestas, qué porcentaje bien, cuántas palabras pasaron a aprendidas, cuántos días practicaste, la que más te costó y la que más mejoraste.
- **Las difíciles.** Se ordenan por errores, por las veces que se olvidaron después de saberlas y por los aciertos lentos; salen de la lista cuando se afirman. Con "Practicar las difíciles" se arma una tanda de hasta 10. Si hay alguna, el inicio lo avisa.
- **Resumen del domingo.** Los domingos, a la hora en que terminan las notificaciones, llega un resumen de la semana. Se apaga en Ajustes.
- **Categorías y niveles.** En Ajustes se eligen las categorías que entran en las preguntas. El nivel básico viene activado; el avanzado se suma cuando quieras.
- **Tus palabras.** Desde la pantalla Palabras podés agregar palabras que te cruzaste. El significado se completa solo con una traducción automática que podés corregir. Van primero en la fila de las nuevas y entran siempre, sin importar las categorías.
- **Mandar una palabra desde otra app (Android).** Seleccionás un texto en cualquier app, elegís "Okruchy" en el menú (el mismo donde está "Copiar" o "Traducir") y se abre la app con la traducción y un botón para agregarla. También funciona con Compartir. Necesita la app instalada con el APK; en Expo Go no aparece.

| Idioma que se aprende | Básico | Avanzado |
| --- | --- | --- |
| Polaco | 116 palabras: saludos, preguntas, números, colores, días, comida, familia, lugares, verbos y adjetivos | 50: frases útiles, clima, ropa, cuerpo y casa |
| Inglés | 118 palabras, en las mismas categorías | 51, en las mismas categorías |
| Castellano | 118 palabras, en las mismas categorías | 51, en las mismas categorías |

Para hispanohablantes que aprenden polaco, los saludos, las preguntas y los números traen una pronunciación aproximada. Cada idioma tiene su propio progreso y sus propias palabras.

Todo se guarda en el teléfono. No hay cuentas ni servidor. La app usa internet para dos cosas: mandar a traducir el texto de las palabras que agregás (al servicio gratuito MyMemory) y preguntarle a GitHub cuál es la última versión, sin mandar ningún dato tuyo.

## Instalarla en Android

Desde el teléfono, bajá `okruchy.apk` de la [última versión](https://github.com/FelipePoliszuk/okruchy/releases/latest) y abrilo. Android te va a pedir permiso para instalar apps desde el navegador. No hace falta tener cuenta de GitHub.

Para actualizarla, bajá el APK nuevo de la misma página: se instala encima y mantiene tu progreso. Cuando hay una versión nueva, el inicio lo avisa con un botón para descargarla.

El APK está firmado con la clave de depuración: sirve para usarlo y probarlo, no para subirlo a Google Play.

### Cómo se publica una versión

Cada vez que se sube un cambio a `main`, el workflow "APK de Android" corre los tests, arma el APK y publica un release. El número de versión es 1 y la cantidad de commits, así cada APK tiene un número más alto que el anterior. También se puede lanzar a mano desde Actions con "Run workflow": en ese caso no publica nada y el APK queda en la ejecución, en **Artifacts**.

## Probarla con Expo Go

Para ver cambios al instante mientras se programa:

1. Instalá **Expo Go** desde Google Play o la App Store.
2. En la carpeta del proyecto:

   ```bash
   npm install
   npm start
   ```

3. Escaneá el código QR con Expo Go (en Android, desde la app; en iPhone, con la cámara). El teléfono y la computadora tienen que estar en la misma red wifi.
4. Aceptá el permiso de notificaciones. En **Ajustes > Probar** podés mandarte una notificación que llega en 5 segundos.

### Limitaciones de Expo Go

- No aparece "Okruchy" en el menú de texto seleccionado ni en Compartir: eso necesita el APK.
- En Android, Expo Go (SDK 58) no deja crear canales de notificación propios. La app lo detecta y usa el canal genérico, así que las notificaciones llegan igual.
- En Android, Expo Go 58 se cierra al tocar cualquier notificación, aunque sea de una app mínima ([expo/expo#53907](https://github.com/expo/expo/issues/53907)). Mientras se use Expo Go, no toques la notificación: abrí la app a mano. Al abrirse busca la última notificación de Okruchy que quedó en la barra, la saca y va directo a esa pregunta.

## Verla en la computadora

```bash
npm run web
```

Sirve para revisar las pantallas. En el navegador no hay notificaciones.

## Comandos

```bash
npm test                       # tests de repaso, corrección, horarios, frases y texto recibido
npm run typecheck              # chequeo de tipos
npx expo prebuild -p android   # genera la carpeta android/ para compilar a mano
```

## Estructura

- `App.tsx`: navegación entre pantallas y conexión con las notificaciones y con el texto que llega de otras apps.
- `src/data/`: el vocabulario. `concepts.ts` tiene cada palabra en los tres idiomas y `examples.ts` su frase de ejemplo; `words.ts` arma la lista para cada par de idiomas y define las categorías con su nivel.
- `src/i18n.ts`: los textos de la app en castellano, inglés y polaco.
- `src/lib/srs.ts`: repaso espaciado, orden de las preguntas y opciones.
- `src/lib/stats.ts`: registro de respuestas, palabras difíciles y resumen semanal.
- `src/lib/answer.ts`: corrección de las respuestas escritas.
- `src/lib/schedule.ts`: cálculo de los horarios al azar.
- `src/lib/notifications.ts`: permisos, programación y toques en las notificaciones.
- `src/lib/translate.ts`: traducción automática.
- `src/lib/update.ts`: aviso de versión nueva.
- `src/lib/storage.ts` y `src/lib/store.ts`: guardado local y estado de la app.
- `src/screens/`: bienvenida, inicio, palabra nueva, pregunta, progreso, palabras, ajustes y la que se abre al mandar una palabra desde otra app.
- `modules/text-intent/`: módulo nativo de Android que recibe el texto seleccionado o compartido.
- `.github/workflows/android.yml`: armado del APK y publicación de los releases.

## Próximos pasos

1. **Mandar una palabra desde el iPhone**, con el menú Compartir. Necesita una extensión de Compartir y una cuenta de desarrollador de Apple para instalarla.
2. **Grabaciones de hablantes nativos** en vez de la voz del teléfono, por ejemplo las de Lingua Libre, que tiene muchas palabras en polaco con licencia libre.
3. **Más idiomas.** Agregar uno es sumar una columna en `src/data/concepts.ts` y en `src/data/examples.ts`, sus textos en `src/i18n.ts` y una entrada en `LANGUAGES`.
